import express from 'express';
import cors from 'cors';
import { ENV } from './config/env.config.js';
import { securityHeaders } from './middleware/securityHeaders.js';
import { requestLogger } from './middleware/requestLogger.js';
import { createRateLimiter } from './middleware/rateLimiter.js';
import { apiNotFoundHandler, errorHandler } from './middleware/errorHandler.js';
import { createGeminiService } from './services/gemini.service.js';
import { createMessageService } from './services/message.service.js';
import { createApiRouter } from './routes/index.js';

export const createApp = ({
  env = ENV,
  geminiService = createGeminiService({
    apiKey: env.GEMINI_API_KEY,
    primaryModel: env.GEMINI_MODEL,
  }),
  messageService = createMessageService({
    filePath: env.MESSAGES_FILE,
    isVercel: env.IS_VERCEL,
  }),
  chatRateLimiter = createRateLimiter({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    maxRequests: env.RATE_LIMIT_CHAT_MAX,
  }),
  contactRateLimiter = createRateLimiter({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    maxRequests: env.RATE_LIMIT_CONTACT_MAX,
  }),
} = {}) => {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const allowedOrigins = new Set(env.CORS_ORIGINS);

  app.use(
    cors({
      origin: (origin, callback) => {
        // Permit same-origin and non-browser API clients (no Origin header)
        if (!origin) return callback(null, true);
        if (allowedOrigins.has('*') || allowedOrigins.has(origin)) {
          return callback(null, true);
        }
        if (env.IS_VERCEL && /^https:\/\/[a-z0-9-]+-[a-z0-9-]+\.vercel\.app$/i.test(origin)) {
          return callback(null, true);
        }
        const err = new Error('Origin not allowed by CORS');
        err.code = 'CORS_FORBIDDEN';
        return callback(err);
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
    })
  );

  app.use(securityHeaders);
  app.use(express.json({ limit: '16kb' }));
  app.use(requestLogger);

  app.use(
    '/api',
    createApiRouter({
      env,
      geminiService,
      messageService,
      chatRateLimiter,
      contactRateLimiter,
    })
  );

  app.get('/', (req, res) => {
    res.status(200).json({
      success: true,
      service: 'EpochTrace API Gateway',
      status: 'online',
    });
  });

  app.use('/api', apiNotFoundHandler);
  app.use(errorHandler);

  return app;
};
