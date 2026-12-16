import { apiClient } from './apiClient.js';

/**
 * Assistant chat endpoint wrapper.
 */
export const chatApi = {
  sendMessage(message, signal) {
    if (!message || typeof message !== 'string' || !message.trim()) {
      return Promise.reject(new Error('Message cannot be empty.'));
    }
    return apiClient.post('/chat', { message: message.trim() }, { timeoutMs: 15000, signal });
  },
};
