import { GoogleGenAI } from '@google/genai';
import { SYSTEM_PROMPT } from '../config/systemPrompt.js';
import { logger } from '../utils/logger.js';

const DEFAULT_FALLBACK_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];

export class ServiceError extends Error {
  constructor(statusCode, code, message) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

const isRetryableUpstreamError = (err) => {
  const status = err?.status || err?.statusCode;
  if (status === 404 || status === 503 || status === 504) return true;
  if (err?.name === 'AbortError' || /timeout|ETIMEDOUT|ECONNRESET|404|not found/i.test(err?.message || '')) {
    return true;
  }
  return false;
};

export const createGeminiService = ({
  apiKey = '',
  primaryModel = 'gemini-2.5-flash',
  fallbackModels = DEFAULT_FALLBACK_MODELS,
  timeoutMs = 7500,
  maxAttempts = 2,
  client = null,
} = {}) => {
  const aiClient = client || (apiKey ? new GoogleGenAI({ apiKey }) : null);
  const candidateModels = [...new Set([primaryModel, ...fallbackModels].filter(Boolean))].slice(0, maxAttempts);

  return {
    async generateReply(userMessage) {
      if (!aiClient) {
        throw new ServiceError(
          503,
          'AI_UNCONFIGURED',
          'Assistant service is currently unconfigured. Please use the contact form or email info@epochtrace.in.'
        );
      }

      let lastError = null;

      for (let i = 0; i < candidateModels.length; i += 1) {
        const model = candidateModels[i];
        try {
          const response = await aiClient.models.generateContent({
            model,
            contents: userMessage,
            config: {
              systemInstruction: SYSTEM_PROMPT,
              maxOutputTokens: 400,
              httpOptions: { timeout: timeoutMs },
            },
          });

          const text = typeof response?.text === 'string' ? response.text.trim() : '';
          if (!text) {
            throw new ServiceError(502, 'EMPTY_RESPONSE', 'Assistant returned an empty response. Please rephrase your question.');
          }

          return { reply: text, model };
        } catch (err) {
          lastError = err;
          const status = err?.status || err?.statusCode;
          logger.warn('gemini_attempt_failed', { model, status: status || 'unknown' });

          if (err instanceof ServiceError) throw err;
          if (status === 429) {
            throw new ServiceError(429, 'UPSTREAM_RATE_LIMITED', 'Assistant is receiving high traffic. Please retry shortly.');
          }
          if (status === 400 || status === 401 || status === 403 || !isRetryableUpstreamError(err)) {
            break;
          }
        }
      }

      if (lastError?.name === 'AbortError' || /timeout|aborted/i.test(lastError?.message || '')) {
        throw new ServiceError(504, 'UPSTREAM_TIMEOUT', 'Assistant response timed out. Please try again.');
      }

      throw new ServiceError(502, 'UPSTREAM_ERROR', 'Unable to reach AI assistant right now. Please email info@epochtrace.in.');
    },
  };
};
