import express from 'express';
import { store } from '../utils/store.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const message = String(req.body.message || '').trim();
    if (!message) return res.status(400).json({ error: 'Message is required' });

    const lower = message.toLowerCase();
    const bootstrap = await store.getPublicBootstrap();

    const pinMatch = message.match(/\b\d{6}\b/);
    let pinSummary = null;
    if (pinMatch) {
      pinSummary = await store.searchByPin(pinMatch[0]);
    }

    const ticketMatch = message.match(/ONIT-\d{4}-\d{4}/i);
    let ticketSummary = null;
    if (ticketMatch) {
      ticketSummary = await store.findBooking(ticketMatch[0]);
      if (ticketSummary && lower.includes('cancel')) {
        ticketSummary = await store.updateBooking(ticketSummary.ticketId, { status: 'Cancelled' });
      }
    }

    if (lower.includes('complaint:')) {
      const cmp = await store.addComplaint({
        ticketId: ticketMatch?.[0]?.toUpperCase() || 'GENERAL',
        raisedBy: 'Chatbot User',
        role: 'Customer',
        subject: message,
      });
      return res.json({
        reply: `Complaint ${cmp.id} registered. Support team will follow up at 9148236080 / services.onit@gmail.com.`,
        source: 'database',
      });
    }

    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    if (geminiKey) {
      const contextLines = [
        `ONIT Services: ${bootstrap.services.map((s) => s.name).join(', ')}.`,
        `Office: GC52, Aditya Gold Crest, Indirapuram, Ghaziabad - 201014. Support: 9148236080, 7204027477, services.onit@gmail.com.`,
        pinSummary
          ? `PIN ${pinSummary.pinCode}: ${pinSummary.count} technicians (${pinSummary.categories.join(', ') || 'none'}).`
          : '',
        ticketSummary
          ? `Ticket ${ticketSummary.ticketId}: ${ticketSummary.serviceCategory}, Status=${ticketSummary.status}, Tech=${ticketSummary.assignedTechName}, Date=${ticketSummary.preferredDate}.`
          : '',
        bootstrap.cms?.chatbotFaqs?.length
          ? `FAQs: ${bootstrap.cms.chatbotFaqs.map((f) => `${f.q} -> ${f.a}`).join(' | ')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n');

      for (const modelName of ['gemini-3.5-flash-lite', 'gemini-flash-latest']) {
        try {
          const resp = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${geminiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [
                  {
                    parts: [
                      {
                        text: `You are ONIT Services concise support assistant. Answer in 1-2 short factual sentences using only this live data:\n${contextLines}\n\nUser: ${message}`,
                      },
                    ],
                  },
                ],
              }),
            }
          );
          const json = await resp.json();
          const aiText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (aiText) {
            return res.json({ reply: aiText.trim(), source: 'gemini' });
          }
        } catch (err) {
          console.warn(`[Gemini:${modelName}] Fallback:`, err.message);
        }
      }
    }

    if (pinSummary) {
      return res.json({
        reply:
          pinSummary.count > 0
            ? `PIN ${pinSummary.pinCode}: ${pinSummary.count} ONIT technicians available. Services: ${pinSummary.categories.join(', ')}.`
            : `No technicians listed for PIN ${pinSummary.pinCode} yet.`,
        source: 'database',
      });
    }

    if (ticketMatch) {
      if (!ticketSummary) {
        return res.json({ reply: `Ticket ${ticketMatch[0].toUpperCase()} not found.`, source: 'database' });
      }
      return res.json({
        reply: `Ticket ${ticketSummary.ticketId} (${ticketSummary.serviceCategory}): ${ticketSummary.status}. Technician: ${ticketSummary.assignedTechName}.`,
        source: 'database',
      });
    }

    if (lower.includes('human') || lower.includes('support') || lower.includes('call')) {
      return res.json({
        reply: 'Human Support: 9148236080, 7204027477 | services.onit@gmail.com',
        source: 'database',
      });
    }

    if (lower.includes('service')) {
      return res.json({
        reply: `Available ONIT services: ${bootstrap.services.map((s) => s.name).join(', ')}.`,
        source: 'database',
      });
    }

    const faqHit = bootstrap.cms?.chatbotFaqs?.find((f) =>
      lower.includes(f.q.toLowerCase().slice(0, 12))
    );
    if (faqHit) {
      return res.json({ reply: faqHit.a, source: 'database' });
    }

    return res.json({
      reply: 'Ask about a 6-digit PIN (e.g. 201014), Ticket ID (ONIT-2026-1042), services, "Complaint: ...", or "Human support".',
      source: 'database',
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
