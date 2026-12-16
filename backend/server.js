import path from 'path';
import { fileURLToPath } from 'url';
import { createApp } from './src/app.js';
import { ENV } from './src/config/env.config.js';
import { logger } from './src/utils/logger.js';

const app = createApp();

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (!ENV.IS_VERCEL && isMainModule) {
  const server = app.listen(ENV.PORT, () => {
    logger.info('server_started', { port: ENV.PORT, env: ENV.NODE_ENV });
  });

  const shutdown = (signal) => {
    logger.info('server_shutting_down', { signal });
    server.close(() => process.exit(0));
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

export default app;
