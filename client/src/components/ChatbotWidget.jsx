import React, { useState } from 'react';
import { MessageSquare, X, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const { sendChatMessage, setBookingModalCategory } = useApp();

  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'ONIT AI Assistant ready. Ask about PIN availability (e.g. 201014), Ticket ID (e.g. ONIT-2026-1042), services, or complaints.',
    },
  ]);

  const askBot = async (text) => {
    setSending(true);
    try {
      const lower = text.toLowerCase();
      if (lower.startsWith('book ac')) {
        setBookingModalCategory('AC Services');
      }
      const res = await sendChatMessage(text);
      setMessages((prev) => [...prev, { sender: 'bot', text: res.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: err.message || 'Unable to reach assistant.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const userMsg = input.trim();
    setMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setInput('');
    await askBot(userMsg);
  };

  const quickActions = [
    'Check PIN 201014',
    'Status ONIT-2026-1042',
    'Services list',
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
            {sending && (
              <div className="p-2 rounded-lg bg-white border border-zinc-200 text-zinc-500 w-fit">
                Typing...
              </div>
            )}
          </div>

          <div className="px-3 py-2 border-t border-zinc-100 flex flex-wrap gap-1.5 bg-white">
            {quickActions.map((qa) => (
              <button
                key={qa}
                type="button"
                disabled={sending}
                onClick={async () => {
                  setMessages((prev) => [...prev, { sender: 'user', text: qa }]);
                  await askBot(qa);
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
              disabled={sending}
              className="p-2 rounded-lg bg-cyan-600 text-white hover:bg-cyan-700 disabled:opacity-50"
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
