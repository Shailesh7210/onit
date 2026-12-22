import { whatsappManager } from './whatsappClient.js';
import { store } from './store.js';

export async function notifyBookingEvent(eventName, booking) {
  const summary = `[NOTIFY:${eventName}] ${booking.ticketId} (${booking.serviceCategory}) -> ${booking.status}`;
  console.log(summary);

  let whatsappEnabled = true;
  try {
    const pub = await store.getPublicBootstrap();
    if (pub?.cms?.notificationSettings?.whatsapp === false) {
      whatsappEnabled = false;
    }
  } catch {
    // default true
  }

  if (!whatsappEnabled || !booking.mobile) return;

  const message =
    `ONIT Services Update:\n` +
    `Ticket: ${booking.ticketId}\n` +
    `Service: ${booking.serviceCategory} (${booking.serviceRequired})\n` +
    `Status: ${booking.status}\n` +
    `Technician: ${booking.assignedTechName}\n` +
    `Schedule: ${booking.preferredDate} ${booking.preferredTime}`;

  // 1. Send via linked whatsapp-web.js session if ready
  if (whatsappManager.status === 'ready') {
    try {
      await whatsappManager.sendMessage(booking.mobile, message);
      return;
    } catch (err) {
      console.warn('[WhatsApp Web] Send failed:', err.message);
    }
  }

  // 2. Fallback to Cloud WhatsApp API if configured in .env
  const waUrl = process.env.WHATSAPP_API_URL?.trim();
  const waToken = process.env.WHATSAPP_API_TOKEN?.trim();
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();

  if (waUrl && waToken && waPhoneId) {
    try {
      await fetch(`${waUrl}/${waPhoneId}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${waToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: booking.mobile.startsWith('91') ? booking.mobile : `91${booking.mobile}`,
          type: 'text',
          text: { body: message },
        }),
      });
    } catch (err) {
      console.warn('[WhatsApp API] Hook error:', err.message);
    }
  }
}
