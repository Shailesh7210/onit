import express from 'express';
import { store } from '../utils/store.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.post('/reviews', optionalAuth, async (req, res) => {
  try {
    const review = await store.addReview({
      ...req.body,
      userId: req.user?.sub || '',
    });
    return res.status(201).json({ review });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch('/reviews/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const review = await store.updateReviewStatus(req.params.id, req.body.status);
    if (!review) return res.status(404).json({ error: 'Review not found' });
    return res.json({ review });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/complaints', optionalAuth, async (req, res) => {
  try {
    const complaint = await store.addComplaint({
      ...req.body,
      userId: req.user?.sub || '',
    });
    return res.status(201).json({ complaint });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch('/complaints/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const complaint = await store.updateComplaintStatus(req.params.id, req.body.status);
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });
    return res.json({ complaint });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch('/provider/profile', requireAuth, requireRole('provider'), async (req, res) => {
  try {
    const provider = await store.updateProviderByUser(req.user.sub, req.body);
    if (!provider) return res.status(404).json({ error: 'Provider profile not found' });
    return res.json({ provider });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/admin/services', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const service = await store.addService(req.body);
    return res.status(201).json({ service });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch('/admin/services/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const service = await store.updateService(req.params.id, req.body);
    if (!service) return res.status(404).json({ error: 'Service not found' });
    return res.json({ service });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete('/admin/services/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    await store.deleteService(req.params.id);
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/admin/pincodes', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const area = await store.addPinCode(req.body);
    return res.status(201).json({ pinCode: area });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch('/admin/pincodes/:pinCode', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const area = await store.togglePinCode(req.params.pinCode);
    if (!area) return res.status(404).json({ error: 'PIN code not found' });
    return res.json({ pinCode: area });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch('/admin/providers/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const provider = await store.updateProvider(req.params.id, req.body);
    if (!provider) return res.status(404).json({ error: 'Provider not found' });
    return res.json({ provider });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/admin/vlogs', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const vlog = await store.addVlog(req.body);
    return res.status(201).json({ vlog });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete('/admin/vlogs/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    await store.deleteVlog(req.params.id);
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch('/admin/cms', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const cms = await store.updateCms(req.body);
    return res.json({ cms });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/admin/users', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const users = await store.listUsers();
    return res.json({ users });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
