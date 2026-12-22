import React, { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  LayoutDashboard,
  Users,
  Building2,
  Factory,
  Wrench,
  Grid,
  ClipboardList,
  MapPin,
  Star,
  Video,
  MessageSquare,
  CreditCard,
  BarChart,
  Bell,
  FileEdit,
  Shield,
  Trash2,
  QrCode,
  RefreshCw,
} from 'lucide-react';
import DashboardShell from '../../components/DashboardShell';
import { useApp } from '../../context/AppContext';
import { apiRequest } from '../../services/api';

const TABS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'bookings', label: 'Bookings / Tickets', icon: ClipboardList },
  { id: 'services', label: 'Services', icon: Grid },
  { id: 'pincodes', label: 'PIN Codes', icon: MapPin },
  { id: 'providers', label: 'Service Providers', icon: Wrench },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'clients', label: 'B2B Clients', icon: Building2 },
  { id: 'oems', label: 'OEMs', icon: Factory },
  { id: 'ratings', label: 'Ratings', icon: Star },
  { id: 'vlogs', label: 'Vlogs', icon: Video },
  { id: 'chatbot', label: 'Chatbot KB', icon: MessageSquare },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'reports', label: 'Reports & Leads', icon: BarChart },
  { id: 'whatsapp', label: 'WhatsApp QR', icon: QrCode },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'cms', label: 'Website CMS', icon: FileEdit },
  { id: 'rbac', label: 'RBAC Permissions', icon: Shield },
];

export default function AdminDashboard() {
  const {
    loading,
    currentUser,
    services,
    pinCodes,
    technicians,
    bookings,
    updateBookingStatus,
    reviews,
    vlogs,
    cms,
    leads,
    complaints,
    users,
    adminAddService,
    adminUpdateService,
    adminUpdateComplaintStatus,
    adminDeleteService,
    adminAddPinCode,
    adminTogglePinCode,
    adminToggleProviderKyc,
    updateReviewStatus,
    adminAddVlog,
    adminDeleteVlog,
    adminUpdateCms,
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');
  const [newServiceName, setNewServiceName] = useState('');
  const [editingSvc, setEditingSvc] = useState(null);
  const [newMember, setNewMember] = useState({ name: '', email: '', access: '' });
  const [newPin, setNewPin] = useState({ pinCode: '', city: '', area: '' });
  const [newVlog, setNewVlog] = useState({
    title: '',
    category: 'Service Tips',
    description: '',
    youtubeUrl: '',
    thumbnailLabel: 'ONIT Video',
  });
  const [faqInput, setFaqInput] = useState({ q: '', a: '' });
  const [waState, setWaState] = useState({
    status: 'disconnected',
    qrCode: '',
    connectedNumber: '',
    pushname: '',
    lastError: '',
    serverlessUnsupported: false,
  });
  const [waTest, setWaTest] = useState({ mobile: '', message: 'ONIT WhatsApp test alert' });
  const [waFeedback, setWaFeedback] = useState('');

  const fetchWaStatus = useCallback(async () => {
    try {
      const data = await apiRequest('/whatsapp/status');
      setWaState(data);
    } catch {
      // ignore when unauthenticated or offline
    }
  }, []);

  useEffect(() => {
    if (currentUser?.role !== 'admin') return;
    if (activeTab !== 'whatsapp' && activeTab !== 'notifications') return;
    fetchWaStatus();
    const timer = setInterval(() => {
      fetchWaStatus();
    }, 2500);
    return () => clearInterval(timer);
  }, [activeTab, currentUser, fetchWaStatus]);

  if (!loading && (!currentUser || currentUser.role !== 'admin')) {
    return <Navigate to="/login?role=admin" replace />;
  }

  const faqs = cms.chatbotFaqs || [];
  const alertSettings = cms.notificationSettings || { whatsapp: true, email: true, sms: false };
  const teamMembers = cms.teamMembers || [];

  const totalRevenue = bookings.reduce((s, b) => s + (b.amount || 0), 0);
  const activeJobs = bookings.filter((b) =>
    ['Pending', 'Assigned', 'In Progress'].includes(b.status)
  ).length;

  const renderUserTable = (roleFilter, emptyLabel) => {
    const filtered = users.filter((u) => u.role === roleFilter);
    return (
      <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-950 text-white">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Mobile</th>
              <th className="p-3">Email</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-6 text-center text-zinc-500">
                  {emptyLabel}
                </td>
              </tr>
            ) : (
              filtered.map((u) => (
                <tr key={u._id}>
                  <td className="p-3 font-semibold">{u.name}</td>
                  <td className="p-3">{u.mobile || '—'}</td>
                  <td className="p-3">{u.email || '—'}</td>
                  <td className="p-3 text-teal-700 font-medium">
                    {u.isActive !== false ? 'Active' : 'Disabled'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <DashboardShell
      portalTitle="Super Admin"
      userName={currentUser?.name || 'ONIT Central Admin'}
      tabs={TABS}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    >
      <h1 className="text-xl font-bold text-zinc-950 mb-6">
        {TABS.find((t) => t.id === activeTab)?.label}
      </h1>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Bookings', value: bookings.length },
            { label: 'Revenue', value: `₹${totalRevenue}` },
            { label: 'Active Jobs', value: activeJobs },
            { label: 'Technicians', value: technicians.length },
          ].map((k) => (
            <div key={k.label} className="bg-white border border-zinc-200 rounded-xl p-4">
              <p className="text-xs text-zinc-500">{k.label}</p>
              <p className="text-2xl font-bold text-zinc-950 mt-1">{k.value}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'bookings' && (
        <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950 text-white">
              <tr>
                <th className="p-3">Ticket ID</th>
                <th className="p-3">Customer / Source</th>
                <th className="p-3">Service</th>
                <th className="p-3">Assign Technician</th>
                <th className="p-3">Status</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {bookings.map((b) => (
                <tr key={b.ticketId}>
                  <td className="p-3 font-mono font-semibold">{b.ticketId}</td>
                  <td className="p-3">
                    <div className="font-medium">{b.customerName}</div>
                    <div className="text-zinc-500">{b.source} • PIN {b.pinCode}</div>
                  </td>
                  <td className="p-3">
                    <div>{b.serviceCategory}</div>
                    {(b.imageUrl || b.beforeAfterImageUrl) && (
                      <div className="flex gap-2 mt-1">
                        {b.imageUrl && (
                          <a href={b.imageUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-700 underline">
                            Issue Photo
                          </a>
                        )}
                        {b.beforeAfterImageUrl && (
                          <a href={b.beforeAfterImageUrl} target="_blank" rel="noopener noreferrer" className="text-teal-700 underline">
                            After Photo
                          </a>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="p-3">
                    <select
                      value={b.assignedTechId}
                      onChange={(e) => {
                        const t = technicians.find((x) => x.id === e.target.value);
                        updateBookingStatus(b.ticketId, {
                          assignedTechId: t?.id || '',
                          assignedTechName: t?.name || 'Unassigned',
                          status: t ? 'Assigned' : 'Pending',
                        });
                      }}
                      className="px-2 py-1 rounded border border-zinc-300 bg-white"
                    >
                      <option value="">Unassigned</option>
                      {technicians.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3">
                    <select
                      value={b.status}
                      onChange={(e) => updateBookingStatus(b.ticketId, { status: e.target.value })}
                      className="px-2 py-1 rounded border border-zinc-300 bg-white font-semibold text-cyan-700"
                    >
                      {['Pending', 'Assigned', 'In Progress', 'Completed', 'Cancelled'].map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(b.ticketId, { status: 'Cancelled' })}
                      className="px-2.5 py-1 rounded border border-red-300 text-red-600"
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'services' && (
        <div className="space-y-4 text-xs">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newServiceName.trim()) return;
              await adminAddService(newServiceName.trim());
              setNewServiceName('');
            }}
            className="flex gap-2 max-w-md"
          >
            <input
              type="text"
              placeholder="New Service Category"
              value={newServiceName}
              onChange={(e) => setNewServiceName(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-zinc-300 bg-white"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-cyan-600 text-white font-semibold">
              Add Service
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {services.map((s) => (
              <div key={s.id} className="bg-white border border-zinc-200 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{s.name}</p>
                    <p className="text-zinc-500">Base: ₹{s.basePrice}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingSvc(
                          editingSvc?.id === s.id
                            ? null
                            : { id: s.id, basePrice: s.basePrice, subText: (s.subServices || []).join(', ') }
                        )
                      }
                      className="px-2 py-1 rounded border border-zinc-300 text-[11px] font-medium hover:bg-zinc-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => adminDeleteService(s.id)}
                      className="p-1.5 rounded hover:bg-red-50 text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {editingSvc?.id === s.id && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await adminUpdateService(s.id, {
                        basePrice: Number(editingSvc.basePrice || 0),
                        subServices: editingSvc.subText
                          .split(',')
                          .map((x) => x.trim())
                          .filter(Boolean),
                      });
                      setEditingSvc(null);
                    }}
                    className="pt-2 border-t border-zinc-100 space-y-2"
                  >
                    <input
                      type="number"
                      value={editingSvc.basePrice}
                      onChange={(e) => setEditingSvc({ ...editingSvc, basePrice: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded border border-zinc-300"
                      placeholder="Base Price"
                    />
                    <input
                      type="text"
                      value={editingSvc.subText}
                      onChange={(e) => setEditingSvc({ ...editingSvc, subText: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded border border-zinc-300"
                      placeholder="Comma-separated sub-services"
                    />
                    <button type="submit" className="px-3 py-1 rounded bg-zinc-950 text-white font-semibold">
                      Save
                    </button>
                  </form>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'pincodes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="space-y-2">
            {pinCodes.map((p) => (
              <div key={p.pinCode} className="bg-white border border-zinc-200 rounded-xl p-3 flex justify-between items-center">
                <div>
                  <span className="font-bold">{p.pinCode}</span> — {p.area}, {p.city}
                </div>
                <button
                  type="button"
                  onClick={() => adminTogglePinCode(p.pinCode)}
                  className={`px-2.5 py-1 rounded font-medium ${
                    p.active ? 'bg-teal-50 text-teal-700' : 'bg-zinc-100 text-zinc-500'
                  }`}
                >
                  {p.active ? 'Active' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!/^\d{6}$/.test(newPin.pinCode)) return;
              await adminAddPinCode(newPin);
              setNewPin({ pinCode: '', city: '', area: '' });
            }}
            className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3 h-fit"
          >
            <h2 className="font-semibold text-sm">Add PIN Code</h2>
            <input
              type="text"
              maxLength={6}
              placeholder="PIN Code"
              value={newPin.pinCode}
              onChange={(e) => setNewPin({ ...newPin, pinCode: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <input
              type="text"
              placeholder="City"
              value={newPin.city}
              onChange={(e) => setNewPin({ ...newPin, city: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <input
              type="text"
              placeholder="Area"
              value={newPin.area}
              onChange={(e) => setNewPin({ ...newPin, area: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-zinc-950 text-white font-semibold">
              Add Coverage
            </button>
          </form>
        </div>
      )}

      {activeTab === 'providers' && (
        <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950 text-white">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Name</th>
                <th className="p-3">Skills</th>
                <th className="p-3">PINs</th>
                <th className="p-3">KYC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {technicians.map((t) => (
                <tr key={t.id}>
                  <td className="p-3 font-mono">{t.id}</td>
                  <td className="p-3 font-semibold">{t.name}</td>
                  <td className="p-3">{t.skills?.join(', ') || '—'}</td>
                  <td className="p-3">{t.pinCodes?.join(', ') || '—'}</td>
                  <td className="p-3 space-y-1">
                    <button
                      type="button"
                      onClick={() =>
                        adminToggleProviderKyc(
                          t.id,
                          t.kycStatus === 'Verified' ? 'Pending' : 'Verified'
                        )
                      }
                      className={`px-2.5 py-1 rounded font-medium ${
                        t.kycStatus === 'Verified'
                          ? 'bg-teal-50 text-teal-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {t.kycStatus}
                    </button>
                    {t.kycDocumentUrl && (
                      <div>
                        <a
                          href={t.kycDocumentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-700 underline text-[11px]"
                        >
                          View KYC
                        </a>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'customers' && renderUserTable('customer', 'No registered customers.')}
      {activeTab === 'clients' && renderUserTable('client', 'No registered B2B clients.')}
      {activeTab === 'oems' && renderUserTable('oem', 'No registered OEMs.')}

      {activeTab === 'ratings' && (
        <div className="space-y-3 text-xs">
          {reviews.map((r) => (
            <div key={r.id} className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
              <div>
                <p className="font-semibold">
                  {r.customerName} — {r.rating}★ ({r.category}) • <span className="text-cyan-700">{r.status}</span>
                </p>
                <p className="text-zinc-600">{r.feedback}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => updateReviewStatus(r.id, 'Approved')}
                  className="px-3 py-1 rounded bg-teal-600 text-white font-semibold"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => updateReviewStatus(r.id, 'Rejected')}
                  className="px-3 py-1 rounded border border-red-300 text-red-600"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'vlogs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newVlog.title || !newVlog.youtubeUrl) return;
              await adminAddVlog(newVlog);
              setNewVlog({ ...newVlog, title: '', description: '', youtubeUrl: '' });
            }}
            className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3"
          >
            <h2 className="font-semibold text-sm">Add YouTube Vlog</h2>
            <input
              type="text"
              placeholder="Video Title"
              value={newVlog.title}
              onChange={(e) => setNewVlog({ ...newVlog, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <select
              value={newVlog.category}
              onChange={(e) => setNewVlog({ ...newVlog, category: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
            >
              <option value="Service Tips">Service Tips</option>
              <option value="Customer Awareness">Customer Awareness</option>
              <option value="Technician Stories">Technician Stories</option>
              <option value="ONIT Activities">ONIT Activities</option>
            </select>
            <input
              type="url"
              placeholder="YouTube URL (https://youtube.com/...)"
              value={newVlog.youtubeUrl}
              onChange={(e) => setNewVlog({ ...newVlog, youtubeUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <input
              type="text"
              placeholder="Short Description"
              value={newVlog.description}
              onChange={(e) => setNewVlog({ ...newVlog, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-cyan-600 text-white font-semibold">
              Publish Video
            </button>
          </form>

          <div className="space-y-2">
            {vlogs.map((v) => (
              <div key={v.id} className="bg-white border border-zinc-200 rounded-xl p-4 flex justify-between items-center">
                <div>
                  <p className="font-semibold">{v.title}</p>
                  <p className="text-zinc-500">{v.category}</p>
                </div>
                <button
                  type="button"
                  onClick={() => adminDeleteVlog(v.id)}
                  className="p-1.5 rounded text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'chatbot' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!faqInput.q || !faqInput.a) return;
              await adminUpdateCms({
                chatbotFaqs: [...faqs, { id: `FAQ-${Date.now()}`, ...faqInput }],
              });
              setFaqInput({ q: '', a: '' });
            }}
            className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3"
          >
            <h2 className="font-semibold text-sm">Add Chatbot Knowledge Entry</h2>
            <input
              type="text"
              placeholder="Question"
              value={faqInput.q}
              onChange={(e) => setFaqInput({ ...faqInput, q: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <textarea
              rows={2}
              placeholder="Answer"
              value={faqInput.a}
              onChange={(e) => setFaqInput({ ...faqInput, a: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-zinc-950 text-white font-semibold">
              Add Entry
            </button>
          </form>

          <div className="space-y-2">
            {faqs.map((f) => (
              <div key={f.id} className="bg-white border border-zinc-200 rounded-xl p-4">
                <p className="font-semibold">{f.q}</p>
                <p className="text-zinc-600 mt-1">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="bg-white border border-zinc-200 rounded-xl p-5 text-xs space-y-2">
          <p className="font-semibold text-sm">Payment Gateway: Razorpay</p>
          <p className="text-zinc-600">Total Collected: ₹{bookings.filter((b) => b.paymentStatus === 'Paid').reduce((s, b) => s + (b.amount || 0), 0)}</p>
          <p className="text-zinc-600">Total Billed: ₹{totalRevenue}</p>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-sm">Website Enquiry Leads</h2>
            {leads.length === 0 ? (
              <p className="text-zinc-500">No enquiries yet.</p>
            ) : (
              leads.map((l) => (
                <div key={l.id} className="p-3 rounded-lg bg-zinc-50 border border-zinc-200 flex justify-between">
                  <div>
                    <p className="font-semibold">{l.name} ({l.phone})</p>
                    <p className="text-zinc-600">{l.subject}</p>
                  </div>
                  <span className="text-zinc-500">{l.createdAt}</span>
                </div>
              ))
            )}
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-sm">Customer & B2B Complaints</h2>
            {complaints.length === 0 ? (
              <p className="text-zinc-500">No complaints logged.</p>
            ) : (
              complaints.map((c) => (
                <div key={c.id} className="p-3 rounded-lg bg-zinc-50 border border-zinc-200 flex justify-between items-center gap-3">
                  <div>
                    <p className="font-semibold">{c.id} • {c.raisedBy} ({c.ticketId})</p>
                    <p className="text-zinc-600">{c.subject}</p>
                  </div>
                  <select
                    value={c.status}
                    onChange={(e) => adminUpdateComplaintStatus(c.id, e.target.value)}
                    className="px-2 py-1 rounded border border-zinc-300 bg-white font-semibold text-cyan-700"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'whatsapp' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-zinc-950">WhatsApp Web Session (wwebjs)</h2>
              <span
                className={`px-2.5 py-1 rounded-full font-semibold ${
                  waState.status === 'ready'
                    ? 'bg-teal-50 text-teal-700 border border-teal-200'
                    : waState.status === 'qr_ready'
                    ? 'bg-cyan-50 text-cyan-700 border border-cyan-200'
                    : 'bg-zinc-100 text-zinc-700'
                }`}
              >
                {waState.status}
              </span>
            </div>

            {waState.lastError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700">
                {waState.lastError}
              </div>
            )}

            {waState.status === 'qr_ready' && waState.qrCode && (
              <div className="flex flex-col items-center gap-3 p-5 bg-zinc-50 border border-zinc-200 rounded-xl">
                <div className="p-3 bg-white rounded-xl border border-zinc-200">
                  <QRCodeSVG value={waState.qrCode} size={200} />
                </div>
                <p className="font-semibold text-zinc-900">
                  Open WhatsApp → Linked Devices → Link a Device
                </p>
              </div>
            )}

            {waState.status === 'ready' && (
              <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 space-y-1">
                <p className="font-bold text-teal-900">Connected: {waState.pushname}</p>
                <p className="text-teal-700">Number: +{waState.connectedNumber}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {waState.status !== 'ready' && (
                <button
                  type="button"
                  onClick={async () => {
                    const data = await apiRequest('/whatsapp/connect', { method: 'POST' });
                    setWaState(data);
                  }}
                  className="px-4 py-2 rounded-lg bg-zinc-950 text-white font-semibold hover:bg-cyan-600 transition-colors"
                >
                  {waState.status === 'initializing' ? 'Initializing...' : 'Connect & Generate QR'}
                </button>
              )}

              <button
                type="button"
                onClick={fetchWaStatus}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-300 text-zinc-700 hover:bg-zinc-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>

              {['qr_ready', 'authenticated', 'ready', 'initializing'].includes(waState.status) && (
                <button
                  type="button"
                  onClick={async () => {
                    const data = await apiRequest('/whatsapp/logout', { method: 'POST' });
                    setWaState(data);
                  }}
                  className="px-4 py-2 rounded-lg border border-red-300 text-red-600 font-semibold hover:bg-red-50"
                >
                  Disconnect
                </button>
              )}
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setWaFeedback('');
              try {
                await apiRequest('/whatsapp/test-send', {
                  method: 'POST',
                  body: JSON.stringify(waTest),
                });
                setWaFeedback('Test WhatsApp message sent.');
              } catch (err) {
                setWaFeedback(err.message);
              }
            }}
            className="bg-white border border-zinc-200 rounded-xl p-6 space-y-3 h-fit"
          >
            <h2 className="font-bold text-sm text-zinc-950">Send Test WhatsApp Message</h2>
            <input
              type="tel"
              placeholder="10-digit Mobile Number"
              value={waTest.mobile}
              onChange={(e) => setWaTest({ ...waTest, mobile: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <textarea
              rows={3}
              value={waTest.message}
              onChange={(e) => setWaTest({ ...waTest, message: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <button
              type="submit"
              disabled={waState.status !== 'ready'}
              className="px-4 py-2 rounded-lg bg-cyan-600 text-white font-semibold disabled:opacity-50"
            >
              Send Message
            </button>
            {waFeedback && <p className="text-cyan-700 font-medium">{waFeedback}</p>}
          </form>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="bg-white border border-zinc-200 rounded-xl p-5 max-w-md space-y-3 text-xs">
          {Object.entries(alertSettings).map(([channel, enabled]) => (
            <label key={channel} className="flex items-center justify-between p-3 rounded-lg border border-zinc-200">
              <span className="font-semibold uppercase">{channel} Alerts</span>
              <input
                type="checkbox"
                checked={enabled}
                onChange={() =>
                  adminUpdateCms({
                    notificationSettings: { ...alertSettings, [channel]: !enabled },
                  })
                }
              />
            </label>
          ))}
        </div>
      )}

      {activeTab === 'cms' && (
        <div className="bg-white border border-zinc-200 rounded-xl p-5 max-w-xl space-y-3 text-xs">
          <div>
            <label className="font-semibold block mb-1">Main Heading</label>
            <input
              type="text"
              value={cms.heroHeading}
              onChange={(e) => adminUpdateCms({ heroHeading: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">QR Section Heading</label>
            <input
              type="text"
              value={cms.qrTitle}
              onChange={(e) => adminUpdateCms({ qrTitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">About ONIT</label>
            <textarea
              rows={3}
              value={cms.aboutSummary}
              onChange={(e) => adminUpdateCms({ aboutSummary: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Office Address</label>
            <input
              type="text"
              value={cms.officeAddress || ''}
              onChange={(e) => adminUpdateCms({ officeAddress: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Office Phones</label>
              <input
                type="text"
                value={cms.officePhones || ''}
                onChange={(e) => adminUpdateCms({ officePhones: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Office Email</label>
              <input
                type="email"
                value={cms.officeEmail || ''}
                onChange={(e) => adminUpdateCms({ officeEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              />
            </div>
          </div>
          <div>
            <label className="font-semibold block mb-1">Terms & Conditions</label>
            <textarea
              rows={3}
              value={cms.termsText || ''}
              onChange={(e) => adminUpdateCms({ termsText: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Privacy Policy</label>
            <textarea
              rows={3}
              value={cms.privacyText || ''}
              onChange={(e) => adminUpdateCms({ privacyText: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
        </div>
      )}

      {activeTab === 'rbac' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newMember.name || !newMember.email || !newMember.access) return;
              await adminUpdateCms({
                teamMembers: [...teamMembers, { id: `TM-${Date.now()}`, ...newMember }],
              });
              setNewMember({ name: '', email: '', access: '' });
            }}
            className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3 h-fit"
          >
            <h2 className="font-semibold text-sm">Add Team Member</h2>
            <input
              type="text"
              placeholder="Member Name"
              value={newMember.name}
              onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={newMember.email}
              onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <input
              type="text"
              placeholder="Permissions (e.g. Bookings, Vlogs, Reviews)"
              value={newMember.access}
              onChange={(e) => setNewMember({ ...newMember, access: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-zinc-950 text-white font-semibold">
              Grant Access
            </button>
          </form>

          <div className="space-y-2">
            {teamMembers.map((m) => (
              <div key={m.id} className="bg-white border border-zinc-200 rounded-xl p-4 flex justify-between items-center">
                <div>
                  <p className="font-semibold">{m.name} ({m.email})</p>
                  <p className="text-zinc-500">Permissions: {m.access}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    adminUpdateCms({
                      teamMembers: teamMembers.filter((x) => x.id !== m.id),
                    })
                  }
                  className="text-red-600 font-semibold"
                >
                  Revoke
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
