import { describe, it, expect, vi } from 'vitest';
import { createApiClient, ApiError } from '../src/api/apiClient.js';

describe('ApiClient', () => {
  it('parses JSON response on 200 OK', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ success: true, status: 'healthy' }),
    });

    const client = createApiClient('/api', mockFetch);
    const data = await client.get('/health');
    expect(data).toEqual({ success: true, status: 'healthy' });
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('maps canonical backend error envelope into ApiError', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      statusText: 'Too Many Requests',
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        success: false,
        error: { code: 'RATE_LIMITED', message: 'Slow down.' },
      }),
    });

    const client = createApiClient('/api', mockFetch);
    await expect(client.post('/chat', { message: 'hi' })).rejects.toMatchObject({
      name: 'ApiError',
      status: 429,
      code: 'RATE_LIMITED',
      message: 'Slow down.',
    });
  });

  it('maps AbortError to 408 TIMEOUT ApiError', async () => {
    const abortErr = new Error('Aborted');
    abortErr.name = 'AbortError';
    const mockFetch = vi.fn().mockRejectedValue(abortErr);

    const client = createApiClient('/api', mockFetch);
    try {
      await client.get('/health', { timeoutMs: 10 });
      expect.unreachable('Expected timeout error');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect(err.status).toBe(408);
      expect(err.code).toBe('TIMEOUT');
    }
  });
});
