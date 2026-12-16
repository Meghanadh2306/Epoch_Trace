import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { logger } from '../utils/logger.js';

export const createMessageService = ({ filePath, isVercel = false } = {}) => {
  let writeQueue = Promise.resolve();

  const ensureDirectoryAndFile = async () => {
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
    try {
      await fs.access(filePath);
    } catch {
      await fs.writeFile(filePath, '[]\n', 'utf8');
    }
  };

  const atomicWriteJson = async (records) => {
    const tempFile = `${filePath}.${randomUUID()}.tmp`;
    await fs.writeFile(tempFile, `${JSON.stringify(records, null, 2)}\n`, 'utf8');
    await fs.rename(tempFile, filePath);
  };

  return {
    saveMessage(payload) {
      const record = {
        id: randomUUID(),
        date: new Date().toISOString(),
        ...payload,
      };

      const task = writeQueue.then(async () => {
        await ensureDirectoryAndFile();
        let existing = [];
        try {
          const raw = await fs.readFile(filePath, 'utf8');
          const parsed = JSON.parse(raw || '[]');
          existing = Array.isArray(parsed) ? parsed : [];
        } catch {
          existing = [];
        }

        existing.push(record);
        await atomicWriteJson(existing);

        if (isVercel) {
          logger.warn('ephemeral_storage_write', {
            storageMode: 'ephemeral',
            note: 'Vercel /tmp storage is non-persistent; configure Supabase for durable lead storage.',
          });
        } else {
          logger.info('contact_inquiry_saved', { id: record.id, serviceInterest: record.serviceInterest });
        }

        return {
          id: record.id,
          date: record.date,
          storageMode: isVercel ? 'ephemeral' : 'file',
        };
      });

      // Keep queue alive even if one write fails
      writeQueue = task.catch(() => {});
      return task;
    },

    async listMessages() {
      try {
        await ensureDirectoryAndFile();
        const raw = await fs.readFile(filePath, 'utf8');
        const parsed = JSON.parse(raw || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch (err) {
        logger.error('message_store_read_failed', { reason: err.message });
        return [];
      }
    },
  };
};
