import React, { useState, useEffect } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import {
  User,
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  Star,
  LifeBuoy,
  Bell,
  Navigation,
  RotateCcw,
} from 'lucide-react';
import DashboardShell from '../../components/DashboardShell';
import { useApp } from '../../context/AppContext';

const TABS = [
  { id: 'bookings', label: 'My Bookings', icon: ClipboardList },
  { id: 'active', label: 'Active Orders', icon: Clock },
  { id: 'completed', label: 'Completed Orders', icon: CheckCircle2 },
  { id: 'cancelled', label: 'Cancelled Orders', icon: XCircle },
  { id: 'track', label: 'Track Service', icon: Navigation },
  { id: 'reviews', label: 'My Reviews', icon: Star },
  { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
  { id: 'support', label: 'Support', icon: LifeBuoy },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'My Profile', icon: User },
];

export default function CustomerDashboard() {
  const {
    loading,
    currentUser,
    bookings,
    reviews,
    complaints,
    notifications,
    services,
    setBookingModalCategory,
    createBooking,
    updateBookingStatus,
    payBookingWithRazorpay,
    updateProfile,
    addReview,
    addComplaint,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'bookings');
  const [profile, setProfile] = useState({ name: '', mobile: '', email: '' });
  const [profileSaved, setProfileSaved] = useState(false);
  const [newAddr, setNewAddr] = useState({ label: '', pinCode: '', address: '' });

  const [reviewForm, setReviewForm] = useState({
    bookingId: '',
    rating: 5,
    feedback: '',
    category: services[0]?.name || 'RO Services',
  });

  const [cmpForm, setCmpForm] = useState({ ticketId: '', subject: '' });
  const [trackId, setTrackId] = useState(searchParams.get('ticket') || '');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    const ticketParam = searchParams.get('ticket');
    if (tabParam && TABS.some((t) => t.id === tabParam)) {
      setActiveTab(tabParam);
    }
    if (ticketParam) {
      setTrackId(ticketParam);
    }
  }, [searchParams]);

  useEffect(() => {
    if (currentUser) {
      setProfile({
        name: currentUser.name || '',
        mobile: currentUser.mobile || '',
        email: currentUser.email || '',
      });
    }
  }, [currentUser]);

  if (!loading && (!currentUser || currentUser.role !== 'customer')) {
    return <Navigate to="/login?role=customer" replace />;
  }

  const addresses = currentUser?.addresses || [];
  const activeOrders = bookings.filter((b) =>
    ['Pending', 'Assigned', 'In Progress'].includes(b.status)
  );
  const completedOrders = bookings.filter((b) => b.status === 'Completed');
  const cancelledOrders = bookings.filter((b) => b.status === 'Cancelled');

  const handleRebook = async (b) => {
    await createBooking({
      customerName: b.customerName,
      customerEmail: currentUser?.email || '',
      mobile: b.mobile,
      pinCode: b.pinCode,
      address: b.address,
      serviceCategory: b.serviceCategory,
      serviceRequired: b.serviceRequired,
      applianceDetails: b.applianceDetails,
      brandName: b.brandName,
      problemDescription: `Re-book of ${b.ticketId}`,
      preferredDate: new Date().toISOString().slice(0, 10),
      preferredTime: '11:00 AM - 01:00 PM',
    });
    setActiveTab('active');
  };

  const renderBookingTable = (list) => (
    <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-zinc-950 text-white">
          <tr>
            <th className="p-3">Ticket ID</th>
            <th className="p-3">Service</th>
            <th className="p-3">Schedule</th>
            <th className="p-3">Technician</th>
            <th className="p-3">Status / Pay</th>
            <th className="p-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200">
          {list.length === 0 ? (
            <tr>
              <td colSpan={6} className="p-6 text-center text-zinc-500">
                No bookings yet.
              </td>
            </tr>
          ) : (
            list.map((b) => (
              <tr key={b.ticketId} className="hover:bg-zinc-50">
                <td className="p-3 font-mono font-semibold text-zinc-950">{b.ticketId}</td>
                <td className="p-3">
                  <div className="font-medium text-zinc-950">{b.serviceCategory}</div>
                  <div className="text-zinc-500">{b.serviceRequired}</div>
                </td>
                <td className="p-3 text-zinc-700">
                  {b.preferredDate} • {b.preferredTime}
                </td>
                <td className="p-3 text-zinc-700">{b.assignedTechName}</td>
                <td className="p-3 space-y-1">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200 font-medium">
                    {b.status}
                  </span>
                  <div className="text-[11px] text-zinc-500">
                    ₹{b.amount} • {b.paymentStatus}
                  </div>
                </td>
                <td className="p-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTrackId(b.ticketId);
                      setActiveTab('track');
                      setSearchParams({ tab: 'track', ticket: b.ticketId });
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-cyan-600 text-cyan-700 hover:bg-cyan-50 font-medium"
                  >
                    <Navigation className="w-3 h-3" />
                    Track
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRebook(b)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-950 text-white hover:bg-zinc-800"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Re-book
                  </button>
                  {b.paymentStatus === 'Pending' && b.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => payBookingWithRazorpay(b.ticketId, b.amount)}
                      className="px-2.5 py-1 rounded bg-cyan-600 text-white hover:bg-cyan-700 font-medium"
                    >
                      Pay ₹{b.amount}
                    </button>
                  )}
                  {['Pending', 'Assigned'].includes(b.status) && (
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(b.ticketId, { status: 'Cancelled' })}
                      className="px-2.5 py-1 rounded border border-red-300 text-red-600 hover:bg-red-50"
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  const trackedOrder =
    bookings.find((b) => b.ticketId === trackId) || activeOrders[0] || bookings[0];

  return (
    <DashboardShell
      portalTitle="Customer Dashboard"
      userName={currentUser?.name || ''}
      tabs={TABS}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-xl font-bold text-zinc-950">
          {TABS.find((t) => t.id === activeTab)?.label}
        </h1>
        <button
          type="button"
          onClick={() => setBookingModalCategory(services[0]?.name || 'Electrician')}
          className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold"
        >
          + New Service Booking
        </button>
      </div>

      {activeTab === 'bookings' && renderBookingTable(bookings)}
      {activeTab === 'active' && renderBookingTable(activeOrders)}
      {activeTab === 'completed' && renderBookingTable(completedOrders)}
      {activeTab === 'cancelled' && renderBookingTable(cancelledOrders)}

      {activeTab === 'track' && (
        <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-5">
          {bookings.length === 0 ? (
            <p className="text-xs text-zinc-500">No bookings to track.</p>
          ) : (
            <>
              <div className="flex gap-2 max-w-sm">
                <select
                  value={trackedOrder?.ticketId || ''}
                  onChange={(e) => setTrackId(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-zinc-300 text-xs bg-white"
                >
                  {bookings.map((b) => (
                    <option key={b.ticketId} value={b.ticketId}>
                      {b.ticketId} — {b.serviceCategory}
                    </option>
                  ))}
                </select>
              </div>

              {trackedOrder && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
                      <span className="text-zinc-500">Ticket ID</span>
                      <p className="font-bold text-zinc-950 mt-0.5">{trackedOrder.ticketId}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
                      <span className="text-zinc-500">Assigned Technician</span>
                      <p className="font-bold text-zinc-950 mt-0.5">
                        {trackedOrder.assignedTechName}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
                      <span className="text-zinc-500">Current Status</span>
                      <p className="font-bold text-cyan-700 mt-0.5">{trackedOrder.status}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 pt-2 text-center text-xs">
                    {['Pending', 'Assigned', 'In Progress', 'Completed'].map((step) => {
                      const steps = ['Pending', 'Assigned', 'In Progress', 'Completed'];
                      const reached =
                        steps.indexOf(trackedOrder.status) >= steps.indexOf(step);
                      return (
                        <div
                          key={step}
                          className={`p-2.5 rounded-lg border font-medium ${
                            reached
                              ? 'bg-zinc-950 text-white border-zinc-950'
                              : 'bg-zinc-50 text-zinc-400 border-zinc-200'
                          }`}
                        >
                          {step}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!reviewForm.feedback.trim() || completedOrders.length === 0) return;
              const selectedBk =
                completedOrders.find((b) => b.ticketId === reviewForm.bookingId) ||
                completedOrders[0];
              await addReview({
                bookingId: selectedBk.ticketId,
                customerName: currentUser.name,
                rating: Number(reviewForm.rating),
                feedback: reviewForm.feedback,
                category: selectedBk.serviceCategory,
              });
              setReviewForm({ ...reviewForm, feedback: '' });
            }}
            className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3"
          >
            <h2 className="font-semibold text-sm text-zinc-950">
              Submit Review (Completed Orders)
            </h2>
            {completedOrders.length === 0 ? (
              <p className="text-xs text-zinc-500">
                Complete a booking to submit a verified review.
              </p>
            ) : (
              <>
                <select
                  value={reviewForm.bookingId || completedOrders[0].ticketId}
                  onChange={(e) => setReviewForm({ ...reviewForm, bookingId: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-xs bg-white"
                >
                  {completedOrders.map((b) => (
                    <option key={b.ticketId} value={b.ticketId}>
                      {b.ticketId} — {b.serviceCategory}
                    </option>
                  ))}
                </select>
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-xs bg-white"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
                <textarea
                  rows={3}
                  value={reviewForm.feedback}
                  onChange={(e) => setReviewForm({ ...reviewForm, feedback: e.target.value })}
                  placeholder="Write your feedback"
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-xs"
                  required
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-zinc-950 text-white text-xs font-semibold"
                >
                  Submit Review
                </button>
              </>
            )}
          </form>

          <div className="space-y-3">
            {reviews.length === 0 ? (
              <div className="bg-white border border-zinc-200 rounded-xl p-4 text-xs text-zinc-500">
                No reviews submitted yet.
              </div>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="bg-white border border-zinc-200 rounded-xl p-4 text-xs space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span>{r.category} ({r.rating}★)</span>
                    <span className="text-cyan-700">{r.status}</span>
                  </div>
                  <p className="text-zinc-600">{r.feedback}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            {addresses.length === 0 ? (
              <div className="bg-white border border-zinc-200 rounded-xl p-4 text-xs text-zinc-500">
                No saved addresses yet.
              </div>
            ) : (
              addresses.map((a) => (
                <div key={a.id} className="bg-white border border-zinc-200 rounded-xl p-4 text-xs">
                  <div className="flex justify-between font-semibold text-zinc-950">
                    <span>{a.label}</span>
                    <span>PIN: {a.pinCode}</span>
                  </div>
                  <p className="text-zinc-600 mt-1">{a.address}</p>
                </div>
              ))
            )}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newAddr.label || !newAddr.pinCode || !newAddr.address) return;
              await updateProfile({
                addresses: [...addresses, { id: `ADDR-${Date.now()}`, ...newAddr }],
              });
              setNewAddr({ label: '', pinCode: '', address: '' });
            }}
            className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3"
          >
            <h2 className="font-semibold text-sm">Add Address</h2>
            <input
              type="text"
              placeholder="Label (Home / Office)"
              value={newAddr.label}
              onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-xs"
              required
            />
            <input
              type="text"
              maxLength={6}
              placeholder="PIN Code"
              value={newAddr.pinCode}
              onChange={(e) => setNewAddr({ ...newAddr, pinCode: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-xs"
              required
            />
            <input
              type="text"
              placeholder="Complete Address"
              value={newAddr.address}
              onChange={(e) => setNewAddr({ ...newAddr, address: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-xs"
              required
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-zinc-950 text-white text-xs font-semibold"
            >
              Save Address
            </button>
          </form>
        </div>
      )}

      {activeTab === 'support' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!cmpForm.subject) return;
              await addComplaint({
                ticketId: cmpForm.ticketId || 'GENERAL',
                raisedBy: currentUser.name,
                role: 'Customer',
                subject: cmpForm.subject,
              });
              setCmpForm({ ticketId: '', subject: '' });
            }}
            className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3"
          >
            <h2 className="font-semibold text-sm">Raise Complaint</h2>
            <input
              type="text"
              placeholder="Ticket ID (Optional)"
              value={cmpForm.ticketId}
              onChange={(e) => setCmpForm({ ...cmpForm, ticketId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-xs"
            />
            <textarea
              rows={3}
              placeholder="Issue description"
              value={cmpForm.subject}
              onChange={(e) => setCmpForm({ ...cmpForm, subject: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-xs"
              required
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-zinc-950 text-white text-xs font-semibold"
            >
              Submit Complaint
            </button>
          </form>

          <div className="space-y-3">
            {complaints.length === 0 ? (
              <div className="bg-white border border-zinc-200 rounded-xl p-4 text-xs text-zinc-500">
                No complaints logged.
              </div>
            ) : (
              complaints.map((c) => (
                <div key={c.id} className="bg-white border border-zinc-200 rounded-xl p-4 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span>{c.id} ({c.ticketId})</span>
                    <span className="text-cyan-700">{c.status}</span>
                  </div>
                  <p className="text-zinc-600 mt-1">{c.subject}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="bg-white border border-zinc-200 rounded-xl divide-y divide-zinc-100">
          {notifications.length === 0 ? (
            <div className="p-4 text-xs text-zinc-500">No notifications yet.</div>
          ) : (
            notifications.map((n) => (
              <div key={n.id} className="p-4 flex items-center justify-between text-xs">
                <span className="text-zinc-900 font-medium">{n.text}</span>
                <span className="text-zinc-500">{n.time}</span>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'profile' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await updateProfile(profile);
            setProfileSaved(true);
            setTimeout(() => setProfileSaved(false), 3000);
          }}
          className="bg-white border border-zinc-200 rounded-xl p-5 max-w-lg space-y-3 text-xs"
        >
          <div>
            <label className="font-semibold text-zinc-700 block mb-1">Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="font-semibold text-zinc-700 block mb-1">Mobile</label>
            <input
              type="text"
              value={profile.mobile}
              onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="font-semibold text-zinc-700 block mb-1">Email</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button type="submit" className="px-4 py-2 rounded-lg bg-zinc-950 text-white font-semibold">
              Save Profile
            </button>
            {profileSaved && <span className="text-teal-700 font-medium">Saved</span>}
          </div>
        </form>
      )}
    </DashboardShell>
  );
}
