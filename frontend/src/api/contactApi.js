import { apiClient } from './apiClient.js';
import { ENV } from '../config/env.config.js';

/**
 * Unified contact submission pipeline:
 * 1. Validates, rate-limits, and persists through backend POST /api/contact first.
 * 2. If backend reports ephemeral serverless storage and VITE_WEB3FORMS_ACCESS_KEY is configured,
 *    also forwards the email notification via Web3Forms client-side.
 */
export const contactApi = {
  async submitInquiry(formData, signal) {
    const result = await apiClient.post('/contact', formData, { timeoutMs: 12000, signal });

    if (result?.data?.storageMode === 'ephemeral' && ENV.WEB3FORMS_ACCESS_KEY) {
      const web3Res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          access_key: ENV.WEB3FORMS_ACCESS_KEY,
        }),
        signal,
      });

      const web3Data = await web3Res.json().catch(() => ({}));
      if (!web3Res.ok || !web3Data.success) {
        throw new Error(web3Data.message || 'Email notification dispatch failed. Please email info@epochtrace.in.');
      }
    }

    return result;
  },
};
