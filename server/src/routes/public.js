import express from 'express';
import { store } from '../utils/store.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/bootstrap', async (req, res) => {
  try {
    const data = await store.getPublicBootstrap();
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/portal-data', requireAuth, async (req, res) => {
  try {
    const data = await store.getPortalData(req.user);
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/pincodes/search', async (req, res) => {
  try {
    const pin = String(req.query.pin || '').trim();
    if (!/^\d{6}$/.test(pin)) {
      return res.status(400).json({ error: 'Valid 6-digit PIN code is required' });
    }
    const result = await store.searchByPin(pin);
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/leads', async (req, res) => {
  try {
    const { name, phone, subject } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ error: 'Name and mobile number are required' });
    }
    const lead = await store.addLead({ name, phone, subject: subject || '' });
    return res.status(201).json({ lead });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
