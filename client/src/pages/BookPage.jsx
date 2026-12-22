import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { ServiceBookingForm } from '../components/BookingFormModal';
import { apiRequest } from '../services/api';

export default function BookPage() {
  const [searchParams] = useSearchParams();
  const initialTicket = searchParams.get('ticket') || '';
  const [ticketQuery, setTicketQuery] = useState(initialTicket);
  const [tracked, setTracked] = useState(null);

  useEffect(() => {
    if (!initialTicket) return;
    setTicketQuery(initialTicket);
    apiRequest(`/bookings/track/${encodeURIComponent(initialTicket.trim())}`)
      .then((data) => setTracked(data.booking))
      .catch(() => setTracked('not_found'));
  }, [initialTicket]);

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!ticketQuery.trim()) return;
    try {
      const data = await apiRequest(`/bookings/track/${encodeURIComponent(ticketQuery.trim())}`);
      setTracked(data.booking);
    } catch {
      setTracked('not_found');
    }
  };

  return (
    <div className="bg-zinc-50 min-h-[80vh] py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-zinc-200 rounded-xl p-6">
          <h1 className="text-xl font-bold text-zinc-950 mb-4">Book Service</h1>
          <ServiceBookingForm />
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-sm text-zinc-950">Track Ticket</h2>
            <form onSubmit={handleTrack} className="flex gap-2">
              <input
                type="text"
                value={ticketQuery}
                onChange={(e) => setTicketQuery(e.target.value)}
                placeholder="ONIT-2026-1042"
                className="flex-1 px-3 py-2 rounded-lg border border-zinc-300 text-xs focus:outline-none focus:border-cyan-600"
              />
              <button
                type="submit"
                className="p-2 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {tracked === 'not_found' && (
              <p className="text-xs text-red-600">Ticket ID not found.</p>
            )}

            {tracked && tracked !== 'not_found' && (
              <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200 text-xs space-y-1">
                <p className="font-bold text-zinc-950">{tracked.ticketId}</p>
                <p className="text-zinc-700">{tracked.serviceCategory} — {tracked.serviceRequired}</p>
                <p className="text-cyan-700 font-semibold">Status: {tracked.status}</p>
                <p className="text-zinc-600">Technician: {tracked.assignedTechName}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
