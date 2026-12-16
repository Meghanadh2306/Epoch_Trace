import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { validateChatPayload, validateContactPayload } from '../src/utils/validators.js';
import { createMessageService } from '../src/services/message.service.js';
import { createGeminiService, ServiceError } from '../src/services/gemini.service.js';

describe('Backend Validators', () => {
  it('validates chat payload bounds and types', () => {
    assert.equal(validateChatPayload(null).valid, false);
    assert.equal(validateChatPayload([]).valid, false);
    assert.equal(validateChatPayload({ message: '   ' }).valid, false);
    assert.equal(validateChatPayload({ message: 123 }).valid, false);
    assert.equal(validateChatPayload({ message: 'a'.repeat(1001) }).valid, false);

    const ok = validateChatPayload({ message: '  Hello EpochTrace  ' });
    assert.equal(ok.valid, true);
    assert.equal(ok.value.message, 'Hello EpochTrace');
  });

  it('validates contact payload fields and normalizes email', () => {
    assert.equal(validateContactPayload({ fullName: 'A', emailAddress: 'bad', message: 'short' }).valid, false);
    assert.equal(validateContactPayload({ fullName: 'Jane Doe', emailAddress: 'not-an-email', message: 'Long enough project note' }).valid, false);
    assert.equal(validateContactPayload({ fullName: 'Jane Doe', emailAddress: 'jane@example.com', companyName: 42, message: 'Long enough project note' }).valid, false);

    const ok = validateContactPayload({
      fullName: '  Jane Doe ',
      emailAddress: '  JANE@Example.COM ',
      companyName: ' Acme AI ',
      serviceInterest: 'NLP Services',
      message: ' Need Telugu NER dataset annotation for 5000 docs. ',
    });
    assert.equal(ok.valid, true);
    assert.equal(ok.value.emailAddress, 'jane@example.com');
    assert.equal(ok.value.fullName, 'Jane Doe');
    assert.equal(ok.value.companyName, 'Acme AI');
  });
});

describe('MessageService Serialization & Atomic Writes', () => {
  it('serializes concurrent writes without losing records', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'et-msg-test-'));
    const filePath = path.join(tmpDir, 'messages.json');

    try {
      const service = createMessageService({ filePath, isVercel: false });
      const writes = Array.from({ length: 10 }, (_, idx) =>
        service.saveMessage({
          fullName: `User ${idx}`,
          emailAddress: `user${idx}@example.com`,
          companyName: 'Test Co',
          serviceInterest: 'NLP Services',
          message: `Concurrent message payload number ${idx}`,
        })
      );

      const results = await Promise.all(writes);
      assert.equal(results.length, 10);
      assert.equal(new Set(results.map((r) => r.id)).size, 10);
      assert.equal(results[0].storageMode, 'file');

      const stored = await service.listMessages();
      assert.equal(stored.length, 10);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('reports ephemeral mode when isVercel is true', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'et-msg-vercel-'));
    const filePath = path.join(tmpDir, 'messages.json');

    try {
      const service = createMessageService({ filePath, isVercel: true });
      const res = await service.saveMessage({
        fullName: 'Vercel Tester',
        emailAddress: 'tester@example.com',
        message: 'Testing ephemeral storage indicator.',
      });
      assert.equal(res.storageMode, 'ephemeral');
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('GeminiService Resilience & Error Mapping', () => {
  it('fails with 503 AI_UNCONFIGURED when apiKey/client is absent', async () => {
    const svc = createGeminiService({ apiKey: '' });
    await assert.rejects(() => svc.generateReply('Hello'), (err) => {
      assert.ok(err instanceof ServiceError);
      assert.equal(err.statusCode, 503);
      assert.equal(err.code, 'AI_UNCONFIGURED');
      return true;
    });
  });

  it('falls back once on retryable 503 and succeeds on second model', async () => {
    const calls = [];
    const mockClient = {
      models: {
        async generateContent({ model }) {
          calls.push(model);
          if (calls.length === 1) {
            const err = new Error('Model unavailable');
            err.status = 503;
            throw err;
          }
          return { text: 'We offer AI Data Annotation and NLP services.' };
        },
      },
    };

    const svc = createGeminiService({
      client: mockClient,
      primaryModel: 'gemini-2.5-flash',
      fallbackModels: ['gemini-2.5-flash-lite'],
      maxAttempts: 2,
    });

    const out = await svc.generateReply('What do you offer?');
    assert.deepEqual(calls, ['gemini-2.5-flash', 'gemini-2.5-flash-lite']);
    assert.equal(out.model, 'gemini-2.5-flash-lite');
    assert.match(out.reply, /AI Data Annotation/);
  });

  it('does not retry on 429 rate limit errors', async () => {
    let attempts = 0;
    const mockClient = {
      models: {
        async generateContent() {
          attempts += 1;
          const err = new Error('Quota exceeded');
          err.status = 429;
          throw err;
        },
      },
    };

    const svc = createGeminiService({ client: mockClient, maxAttempts: 2 });
    await assert.rejects(() => svc.generateReply('Hi'), (err) => {
      assert.equal(err.statusCode, 429);
      assert.equal(err.code, 'UPSTREAM_RATE_LIMITED');
      return true;
    });
    assert.equal(attempts, 1);
  });

  it('maps AbortError to 504 UPSTREAM_TIMEOUT', async () => {
    const mockClient = {
      models: {
        async generateContent() {
          const err = new Error('The operation was aborted');
          err.name = 'AbortError';
          throw err;
        },
      },
    };

    const svc = createGeminiService({ client: mockClient, maxAttempts: 1 });
    await assert.rejects(() => svc.generateReply('Hi'), (err) => {
      assert.equal(err.statusCode, 504);
      assert.equal(err.code, 'UPSTREAM_TIMEOUT');
      return true;
    });
  });
});
