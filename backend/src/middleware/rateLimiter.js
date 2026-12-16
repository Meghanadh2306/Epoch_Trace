// shortcut: in-memory per-instance rate limiter (<5000 keys, 60s window), upgrade to Upstash Redis or Vercel WAF for multi-instance prod
export const createRateLimiter = ({
  windowMs = 60000,
  maxRequests = 20,
  maxEntries = 5000,
} = {}) => {
  const hits = new Map();

  const pruneExpired = (now) => {
    for (const [key, timestamps] of hits.entries()) {
      const valid = timestamps.filter((t) => now - t < windowMs);
      if (valid.length === 0) {
        hits.delete(key);
      } else {
        hits.set(key, valid);
      }
    }
  };

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || req.socket?.remoteAddress || 'unknown';

    if (hits.size >= maxEntries && !hits.has(key)) {
      pruneExpired(now);
      if (hits.size >= maxEntries) {
        const oldestKey = hits.keys().next().value;
        hits.delete(oldestKey);
      }
    }

    const timestamps = (hits.get(key) || []).filter((t) => now - t < windowMs);

    if (timestamps.length >= maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((timestamps[0] + windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please wait before trying again.',
        },
      });
    }

    timestamps.push(now);
    hits.set(key, timestamps);
    return next();
  };
};
