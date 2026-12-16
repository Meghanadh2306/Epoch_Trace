/**
 * Frontend environment configuration.
 */
export const ENV = {
  IS_PROD: import.meta.env.PROD,
  IS_DEV: import.meta.env.DEV,
  // Relative /api path works across Vite dev proxy, Vite preview proxy, and Vercel rewrites
  API_BASE_PATH: '/api',
  WEB3FORMS_ACCESS_KEY: import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '',
};
