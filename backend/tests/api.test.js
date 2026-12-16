import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.config.js';
import { createMessageService } from '../src/services/message.service.js';
import { createRateLimiter } from '../src/middleware/rateLimiter.js';
import { ServiceError } from '../src/services/gemini.service.js';

describe('HTTP API Integration', () => {
  let server;
  let baseUrl;
  let tmpDir;

  before(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'et-api-test-'));
    const env = loadEnv({
      NODE_ENV: 'test',
      CORS_ORIGINS: 'http://localhost:5173',
      MESSAGES_FILE: path.join(tmpDir, 'messages.json'),
    });

    const mockGeminiService = {
      async generateReply(msg) {
        if (msg === 'trigger_upstream_fail') {
          throw new ServiceError(502, 'UPSTREAM_ERROR', 'Upstream error');
        }
        return { reply: `Echo: ${msg}`, model: 'gemini-2.5-flash' };
      },
    };

    const messageService = createMessageService({ filePath: env.MESSAGES_FILE, isVercel: false });

    const app = createApp({
      env,
      geminiService: mockGeminiService,
      messageService,
      chatRateLimiter: createRateLimiter({ windowMs: 60000, maxRequests: 3 }),
      contactRateLimiter: createRateLimiter({ windowMs: 60000, maxRequests: 3 }),
    });

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (tmpDir) {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('GET /api/health returns 200 and security headers', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.status, 'healthy');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.equal(res.headers.get('x-powered-by'), null);
  });

  it('POST /api/chat validates input, returns assistant reply, and sanitizes errors', async () => {
    const bad = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: '' }),
    });
    const badBody = await bad.json();
    assert.equal(bad.status, 400);
    assert.equal(badBody.success, false);
    assert.equal(badBody.error.code, 'INVALID_INPUT');

    const ok = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Tell me about NLP' }),
    });
    const okBody = await ok.json();
    assert.equal(ok.status, 200);
    assert.equal(okBody.success, true);
    assert.equal(okBody.reply, 'Echo: Tell me about NLP');

    const fail = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'trigger_upstream_fail' }),
    });
    const failBody = await fail.json();
    assert.equal(fail.status, 502);
    assert.equal(failBody.error.code, 'UPSTREAM_ERROR');
  });

  it('POST /api/chat enforces rate limiting on 4th request', async () => {
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: '4th request' }),
    });
    const body = await res.json();
    assert.equal(res.status, 429);
    assert.equal(body.error.code, 'RATE_LIMITED');
    assert.ok(res.headers.get('retry-after'));
  });

  it('POST /api/contact validates fields and persists inquiry', async () => {
    const invalid = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: 'A', emailAddress: 'bad', message: 'short' }),
    });
    assert.equal(invalid.status, 400);

    const valid = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Priya Nair',
        emailAddress: 'priya@example.com',
        companyName: 'VisionTech',
        serviceInterest: 'Computer Vision',
        message: 'Looking for bounding box annotation across 10k dashcam frames.',
      }),
    });
    const validBody = await valid.json();
    assert.equal(valid.status, 201);
    assert.equal(validBody.success, true);
    assert.ok(validBody.data.id);
    assert.equal(validBody.data.storageMode, 'file');
  });

  it('handles malformed JSON (400), oversized body (413), unknown API route (404), and disallowed CORS origin (403)', async () => {
    const malformed = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    });
    assert.equal(malformed.status, 400);
    assert.equal((await malformed.json()).error.code, 'INVALID_JSON');

    const tooLarge = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'x'.repeat(20000) }),
    });
    assert.equal(tooLarge.status, 413);

    const notFound = await fetch(`${baseUrl}/api/nonexistent`);
    assert.equal(notFound.status, 404);
    assert.equal((await notFound.json()).error.code, 'NOT_FOUND');

    const badCors = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://evil.example.com' },
    });
    assert.equal(badCors.status, 403);
    assert.equal((await badCors.json()).error.code, 'CORS_FORBIDDEN');
  });
});
