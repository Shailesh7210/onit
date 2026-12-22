import express from 'express';
import crypto from 'crypto';
import { store } from '../utils/store.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/config', (req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
  const hasSecret = Boolean(process.env.RAZORPAY_KEY_SECRET?.trim());
  const configured = Boolean(keyId && hasSecret);
  res.json({
    configured,
    mode: configured
      ? keyId.startsWith('rzp_test_')
        ? 'razorpay-test'
        : 'razorpay-live'
      : 'test-env-pending',
    keyId: configured ? keyId : '',
  });
});

router.post('/create-order', requireAuth, async (req, res) => {
  try {
    const { ticketId, amount } = req.body;
    const booking = await store.findBooking(ticketId);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const payableInr = Number(amount || booking.amount || 299);
    const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';

    if (keyId && keySecret) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(payableInr * 100),
          currency: 'INR',
          receipt: booking.ticketId,
        }),
      });
      const order = await rzpRes.json();
      if (!rzpRes.ok) {
        return res.status(400).json({ error: order.error?.description || 'Razorpay order failed' });
      }
      await store.updateBooking(booking.ticketId, { razorpayOrderId: order.id });
      return res.json({
        mode: keyId.startsWith('rzp_test_') ? 'razorpay-test' : 'razorpay-live',
        keyId,
        order,
      });
    }

    const testOrder = {
      id: `order_test_${Date.now()}`,
      amount: Math.round(payableInr * 100),
      currency: 'INR',
      receipt: booking.ticketId,
    };
    await store.updateBooking(booking.ticketId, { razorpayOrderId: testOrder.id });
    return res.json({ mode: 'test-env-pending', keyId: '', order: testOrder });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/verify', requireAuth, async (req, res) => {
  try {
    const { ticketId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';

    if (keySecret && razorpay_order_id && razorpay_payment_id && razorpay_signature) {
      const expected = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');
      if (expected !== razorpay_signature) {
        return res.status(400).json({ error: 'Invalid Razorpay signature' });
      }
    }

    const updated = await store.updateBooking(ticketId, {
      paymentStatus: 'Paid',
      razorpayPaymentId: razorpay_payment_id || `pay_test_${Date.now()}`,
    });
    if (!updated) return res.status(404).json({ error: 'Booking not found' });
    return res.json({ ok: true, booking: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
