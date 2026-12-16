import { Router } from 'express';
import { validateChatPayload, validateContactPayload } from '../utils/validators.js';

export const createApiRouter = ({
  env,
  geminiService,
  messageService,
  chatRateLimiter,
  contactRateLimiter,
}) => {
  const router = Router();

  router.get('/health', (req, res) => {
    res.status(200).json({
      success: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      environment: env.NODE_ENV,
    });
  });

  router.post('/chat', chatRateLimiter, async (req, res) => {
    const check = validateChatPayload(req.body);
    if (!check.valid) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_INPUT', message: check.error },
      });
    }

    const result = await geminiService.generateReply(check.value.message);
    return res.status(200).json({
      success: true,
      reply: result.reply,
      model: result.model,
    });
  });

  router.post('/contact', contactRateLimiter, async (req, res) => {
    const check = validateContactPayload(req.body);
    if (!check.valid) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: check.error },
      });
    }

    const saved = await messageService.saveMessage(check.value);
    return res.status(201).json({
      success: true,
      message: 'Inquiry saved successfully.',
      data: saved,
    });
  });

  return router;
};
