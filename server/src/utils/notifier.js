export async function notifyBookingEvent(eventName, booking) {
  const summary = `[NOTIFY:${eventName}] ${booking.ticketId} (${booking.serviceCategory}) -> ${booking.status}`;
  console.log(summary);

  const waUrl = process.env.WHATSAPP_API_URL?.trim();
  const waToken = process.env.WHATSAPP_API_TOKEN?.trim();
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();

  if (waUrl && waToken && waPhoneId && booking.mobile) {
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
          text: {
            body: `ONIT Services: Ticket ${booking.ticketId} (${booking.serviceCategory}) is ${booking.status}. Technician: ${booking.assignedTechName}.`,
          },
        }),
      });
    } catch (err) {
      console.warn('[WhatsApp] Hook error:', err.message);
    }
  }
}
