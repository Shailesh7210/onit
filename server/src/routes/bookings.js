import express from 'express';
import { store } from '../utils/store.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { notifyBookingEvent } from '../utils/notifier.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const data = await store.getPortalData(req.user);
    return res.json({ bookings: data.bookings });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/track/:ticketId', async (req, res) => {
  try {
    const booking = await store.findBooking(req.params.ticketId);
    if (!booking) return res.status(404).json({ error: 'Ticket not found' });
    return res.json({ booking });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/', optionalAuth, async (req, res) => {
  try {
    const { customerName, mobile, pinCode, address, serviceCategory, serviceRequired } = req.body;
    if (!customerName || !mobile || !pinCode || !address || !serviceCategory || !serviceRequired) {
      return res.status(400).json({ error: 'Missing required booking fields' });
    }
    const booking = await store.createBooking({
      ...req.body,
      createdByUserId: req.user?.sub || req.body.createdByUserId || '',
    });
    await notifyBookingEvent('BOOKING_CREATED', booking);
    return res.status(201).json({ booking });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/bulk', optionalAuth, async (req, res) => {
  try {
    const { count = 1, ...payload } = req.body;
    const qty = Math.min(Math.max(Number(count) || 1, 1), 50);
    const created = [];
    for (let i = 0; i < qty; i++) {
      const bk = await store.createBooking({
        ...payload,
        createdByUserId: req.user?.sub || payload.createdByUserId || '',
      });
      await notifyBookingEvent('BOOKING_CREATED', bk);
      created.push(bk);
    }
    return res.status(201).json({ bookings: created });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch('/:ticketId', requireAuth, async (req, res) => {
  try {
    const existing = await store.findBooking(req.params.ticketId);
    if (!existing) return res.status(404).json({ error: 'Booking not found' });

    if (req.user.role === 'provider' && req.body.status === 'Completed') {
      const providedPin = String(req.body.completionPin || '').trim();
      if (!providedPin || providedPin !== String(existing.completionCode)) {
        return res.status(400).json({ error: 'Invalid 4-digit Completion PIN' });
      }
    }

    const { completionPin, ...updates } = req.body;
    const updated = await store.updateBooking(req.params.ticketId, updates);
    await notifyBookingEvent('BOOKING_UPDATED', updated);
    return res.json({ booking: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/:ticketId/reject', requireAuth, async (req, res) => {
  try {
    const techId = String(req.body.techId || '').trim();
    if (!techId) return res.status(400).json({ error: 'techId is required' });
    const updated = await store.rejectBooking(req.params.ticketId, techId);
    if (!updated) return res.status(404).json({ error: 'Booking not found' });
    return res.json({ booking: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
