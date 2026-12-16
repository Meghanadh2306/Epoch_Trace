import { logger } from '../utils/logger.js';

export const apiNotFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Endpoint '${req.method} ${req.originalUrl}' not found.`,
    },
  });
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Malformed JSON request payload.',
      },
    });
  }

  if (err.type === 'entity.too.large' || err.status === 413) {
    return res.status(413).json({
      success: false,
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload exceeds maximum permitted size.',
      },
    });
  }

  if (err.code === 'CORS_FORBIDDEN') {
    return res.status(403).json({
      success: false,
      error: {
        code: 'CORS_FORBIDDEN',
        message: 'Origin is not permitted by CORS policy.',
      },
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  logger.error('unhandled_api_error', {
    method: req.method,
    path: req.originalUrl,
    statusCode,
    code: err.code || 'INTERNAL_ERROR',
    reason: err.message,
  });

  return res.status(statusCode).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: statusCode >= 500 ? 'An unexpected server error occurred.' : err.message,
    },
  });
};
