import React, { useState } from 'react';
import { MessageSquare, X, Send, Headphones } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPANY_INFO } from '../data/mockData';

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const {
    services,
    technicians,
    bookings,
    updateBookingStatus,
    addComplaint,
    setBookingModalCategory,
  } = useApp();

  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'ONIT Assistant ready. Ask about services, PIN availability (e.g. 201014), booking status (e.g. ONIT-2026-1042), cancellation, or complaints.',
    },
  ]);

  const replyFor = (raw) => {
    const text = raw.trim();
    const lower = text.toLowerCase();

    const pinMatch = text.match(/\b\d{6}\b/);
    if (pinMatch) {
      const pin = pinMatch[0];
      const matches = technicians.filter((t) => t.pinCodes.includes(pin));
      if (matches.length === 0) {
        return `No active technicians listed for PIN ${pin} yet. Available sample PINs: 201014, 201010, 201012, 201301, 110092.`;
      }
      const cats = [...new Set(matches.flatMap((m) => m.skills))].join(', ');
      return `PIN ${pin}: ${matches.length} ONIT technicians available. Services: ${cats}.`;
    }

    const ticketMatch = text.match(/ONIT-\d{4}-\d{4}/i);
    if (ticketMatch) {
      const tid = ticketMatch[0].toUpperCase();
      const b = bookings.find((item) => item.ticketId === tid);
      if (!b) return `Ticket ${tid} not found.`;
      if (lower.includes('cancel')) {
        updateBookingStatus(tid, { status: 'Cancelled' });
        return `Ticket ${tid} has been cancelled.`;
      }
      return `Ticket ${tid} (${b.serviceCategory}): Status is ${b.status}. Technician: ${b.assignedTechName}. Scheduled: ${b.preferredDate} ${b.preferredTime}.`;
    }

    if (lower.includes('book')) {
      const matched = services.find((s) => lower.includes(s.name.toLowerCase().split(' ')[0]));
      if (matched) {
        setBookingModalCategory(matched.name);
        return `Opening ${matched.name} booking form.`;
      }
      return `Available services: ${services.map((s) => s.name).join(', ')}. Name a service to open its booking form.`;
    }

    if (lower.includes('complaint')) {
      const cmp = addComplaint({
        ticketId: 'GENERAL',
        raisedBy: 'Chat User',
        role: 'Customer',
        subject: text,
      });
      return `Complaint ${cmp.id} registered. Support team will contact you at ${COMPANY_INFO.phones[0]}.`;
    }

    if (lower.includes('human') || lower.includes('support') || lower.includes('call')) {
      return `Human Support: ${COMPANY_INFO.phones.join(' / ')} | ${COMPANY_INFO.email}`;
    }

    if (lower.includes('service')) {
      return `ONIT Services: ${services.map((s) => s.name).join(', ')}.`;
    }

    return 'Try: "Check 201014", "Status ONIT-2026-1042", "Book AC", "Complaint: ...", or "Human support".';
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = input.trim();
    const botReply = replyFor(userMsg);
    setMessages((prev) => [
      ...prev,
      { sender: 'user', text: userMsg },
      { sender: 'bot', text: botReply },
    ]);
    setInput('');
  };

  const quickActions = [
    'Check PIN 201014',
    'Status ONIT-2026-1042',
    'Book AC Services',
    'Human Support',
  ];

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open ? (
        <div className="w-80 sm:w-96 bg-white border border-zinc-200 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[500px]">
          <div className="bg-zinc-950 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span className="text-sm font-semibold">ONIT AI Assistant</span>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-zinc-800">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 space-y-2.5 overflow-y-auto flex-1 bg-zinc-50 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-2.5 rounded-lg max-w-[85%] leading-relaxed ${
                  m.sender === 'user'
                    ? 'ml-auto bg-zinc-950 text-white'
                    : 'bg-white border border-zinc-200 text-zinc-800'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="px-3 py-2 border-t border-zinc-100 flex flex-wrap gap-1.5 bg-white">
            {quickActions.map((qa) => (
              <button
                key={qa}
                type="button"
                onClick={() => {
                  const botReply = replyFor(qa);
                  setMessages((prev) => [
                    ...prev,
                    { sender: 'user', text: qa },
                    { sender: 'bot', text: botReply },
                  ]);
                }}
                className="text-[11px] px-2 py-1 rounded border border-cyan-600/30 bg-cyan-50 text-cyan-800 hover:bg-cyan-100"
              >
                {qa}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="p-2.5 border-t border-zinc-200 flex items-center gap-2 bg-white">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="PIN, Ticket ID, or query..."
              className="flex-1 px-3 py-1.5 rounded-lg border border-zinc-300 text-xs focus:outline-none focus:border-cyan-600"
            />
            <button
              type="submit"
              className="p-2 rounded-lg bg-cyan-600 text-white hover:bg-cyan-700"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-zinc-950 text-white shadow-lg border border-cyan-500/40 hover:bg-zinc-900 text-sm font-medium"
        >
          <MessageSquare className="w-4 h-4 text-cyan-400" />
          <span>AI Support</span>
        </button>
      )}
    </div>
  );
}
