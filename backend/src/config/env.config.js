import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const parseOriginList = (raw) => {
  if (!raw || typeof raw !== 'string') {
    return ['http://localhost:5173', 'http://localhost:4173'];
  }
  return raw
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
};

export const loadEnv = (overrides = {}) => ({
  NODE_ENV: overrides.NODE_ENV ?? process.env.NODE_ENV ?? 'development',
  PORT: parseInt(overrides.PORT ?? process.env.PORT ?? '3001', 10) || 3001,
  IS_VERCEL: Boolean(overrides.IS_VERCEL ?? process.env.VERCEL),
  GEMINI_API_KEY: overrides.GEMINI_API_KEY ?? process.env.GEMINI_API_KEY ?? '',
  GEMINI_MODEL: overrides.GEMINI_MODEL ?? process.env.GEMINI_MODEL ?? 'gemini-2.5-flash',
  CORS_ORIGINS: parseOriginList(overrides.CORS_ORIGINS ?? process.env.CORS_ORIGINS),
  RATE_LIMIT_WINDOW_MS: parseInt(overrides.RATE_LIMIT_WINDOW_MS ?? process.env.RATE_LIMIT_WINDOW_MS ?? '60000', 10) || 60000,
  RATE_LIMIT_CHAT_MAX: parseInt(overrides.RATE_LIMIT_CHAT_MAX ?? process.env.RATE_LIMIT_CHAT_MAX ?? '20', 10) || 20,
  RATE_LIMIT_CONTACT_MAX: parseInt(overrides.RATE_LIMIT_CONTACT_MAX ?? process.env.RATE_LIMIT_CONTACT_MAX ?? '10', 10) || 10,
  MESSAGES_FILE:
    overrides.MESSAGES_FILE ??
    process.env.MESSAGES_FILE ??
    (process.env.VERCEL ? '/tmp/messages.json' : path.resolve(__dirname, '../../messages.json')),
});

export const ENV = loadEnv();
