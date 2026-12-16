import { ENV } from '../config/env.config.js';

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR', data = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

export const createApiClient = (basePath = ENV.API_BASE_PATH, fetchImpl = null) => ({
  async request(endpoint, options = {}) {
    const url = endpoint.startsWith('http') ? endpoint : `${basePath}${endpoint}`;
    const timeoutMs = options.timeoutMs ?? 12000;
    const controller = new AbortController();
    const externalSignal = options.signal;

    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        controller.abort();
      } else {
        externalSignal.addEventListener('abort', onExternalAbort, { once: true });
      }
    }

    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const doFetch = fetchImpl || globalThis.fetch;
      const response = await doFetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(options.headers || {}),
        },
        signal: controller.signal,
      });

      const contentType = response.headers?.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const data = isJson ? await response.json() : await response.text();

      if (!response.ok) {
        const message =
          isJson && data?.error?.message
            ? data.error.message
            : isJson && (data?.message || data?.reply)
              ? data.message || data.reply
              : `Request failed (HTTP ${response.status}).`;
        const code = isJson && data?.error?.code ? data.error.code : `HTTP_${response.status}`;
        throw new ApiError(message, { status: response.status, code, data });
      }

      return data;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      if (err?.name === 'AbortError') {
        throw new ApiError('Request timed out. Please check your connection and try again.', {
          status: 408,
          code: 'TIMEOUT',
        });
      }
      throw new ApiError(err?.message || 'Network error while contacting server.', {
        status: 0,
        code: 'NETWORK_ERROR',
      });
    } finally {
      clearTimeout(timeoutId);
      externalSignal?.removeEventListener('abort', onExternalAbort);
    }
  },

  get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  },

  post(endpoint, body, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
});

export const apiClient = createApiClient();
