const REDACTED_KEYS = new Set([
  'fullname',
  'emailaddress',
  'email',
  'message',
  'apikey',
  'api_key',
  'authorization',
  'cookie',
  'token',
  'access_key',
]);

const sanitizeMeta = (value) => {
  if (typeof value === 'string') {
    return value.replace(/([?&](?:key|apiKey|token)=)[^&\s]+/gi, '$1[REDACTED]');
  }
  if (!value || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeMeta);
  }
  const clean = {};
  for (const [k, v] of Object.entries(value)) {
    clean[k] = REDACTED_KEYS.has(k.toLowerCase()) ? '[REDACTED]' : sanitizeMeta(v);
  }
  return clean;
};

const emit = (level, msg, meta) => {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    msg: sanitizeMeta(msg),
    ...(meta !== undefined ? { meta: sanitizeMeta(meta) } : {}),
  };
  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }
};

export const logger = {
  info: (msg, meta) => emit('info', msg, meta),
  warn: (msg, meta) => emit('warn', msg, meta),
  error: (msg, meta) => emit('error', msg, meta),
};
