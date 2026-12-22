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

  if (whatsappManager.status === 'ready') {
    const message =
      `ONIT Services Update:\n` +
      `Ticket: ${booking.ticketId}\n` +
      `Service: ${booking.serviceCategory} (${booking.serviceRequired})\n` +
      `Status: ${booking.status}\n` +
      `Technician: ${booking.assignedTechName}\n` +
      `Schedule: ${booking.preferredDate} ${booking.preferredTime}`;

    try {
      await whatsappManager.sendMessage(booking.mobile, message);
    } catch (err) {
      console.warn('[WhatsApp Web] Send failed:', err.message);
    }
  }
}
