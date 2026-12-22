import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { whatsappManager } from '../utils/whatsappClient.js';

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get('/status', (req, res) => {
  return res.json(whatsappManager.getStatus());
});

router.post('/connect', async (req, res) => {
  const status = await whatsappManager.connect();
  return res.json(status);
});

router.post('/logout', async (req, res) => {
  const status = await whatsappManager.logout();
  return res.json(status);
});

router.post('/test-send', async (req, res) => {
  try {
    const { mobile, message } = req.body;
    if (!mobile || !message) {
      return res.status(400).json({ error: 'Mobile number and message are required' });
    }
    const result = await whatsappManager.sendMessage(mobile, message);
    if (!result.sent) {
      return res.status(400).json({ error: result.reason });
    }
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
