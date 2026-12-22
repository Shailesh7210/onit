import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  PlusSquare,
  MapPin,
  Layers,
  ClipboardList,
  Receipt,
  AlertCircle,
} from 'lucide-react';
import DashboardShell from '../../components/DashboardShell';
import { useApp } from '../../context/AppContext';

const TABS = [
  { id: 'overview', label: 'Business Dashboard', icon: BarChart3 },
  { id: 'bulk', label: 'Service / Bulk Booking', icon: PlusSquare },
  { id: 'tickets', label: 'Order & Ticket History', icon: ClipboardList },
  { id: 'sites', label: 'Customer / Sites', icon: Layers },
  { id: 'pincodes', label: 'PIN Code Availability', icon: MapPin },
  { id: 'invoices', label: 'Invoices & Payments', icon: Receipt },
  { id: 'complaints', label: 'Complaint Management', icon: AlertCircle },
  { id: 'profile', label: 'Company Profile', icon: Building2 },
];

export default function ClientDashboard() {
  const {
    loading,
    currentUser,
    services,
    technicians,
    bookings,
    createBooking,
    payBookingWithRazorpay,
    updateProfile,
    complaints,
    addComplaint,
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');
  const [newSite, setNewSite] = useState({ name: '', pinCode: '', address: '' });

  const sites = currentUser?.sites || [];

  const [bulkForm, setBulkForm] = useState({
    siteId: '',
    serviceCategory: services[0]?.name || 'AC Services',
    serviceRequired: services[0]?.subServices?.[0] || '',
    quantity: 1,
    preferredDate: new Date().toISOString().slice(0, 10),
    notes: '',
    customPin: '',
    customAddress: '',
  });
  const [bulkMsg, setBulkMsg] = useState('');
  const [pinCheck, setPinCheck] = useState('201301');
  const [cmpText, setCmpText] = useState('');
  const [companyForm, setCompanyForm] = useState({
    name: currentUser?.name || '',
    contactPerson: currentUser?.contactPerson || '',
    mobile: currentUser?.mobile || '',
    email: currentUser?.email || '',
    gstin: currentUser?.gstin || '',
  });
  const [profileSaved, setProfileSaved] = useState(false);

  if (!loading && (!currentUser || currentUser.role !== 'client')) {
    return <Navigate to="/login?role=client" replace />;
  }

  const handleBulkCreate = async (e) => {
    e.preventDefault();
    const site = sites.find((s) => s.id === (bulkForm.siteId || sites[0]?.id));
    const targetPin = site?.pinCode || bulkForm.customPin;
    const targetAddress = site ? `${site.name} — ${site.address}` : bulkForm.customAddress;
    if (!targetPin || !targetAddress) return;

    const catName = bulkForm.serviceCategory || services[0]?.name || 'AC Services';
    const subName =
      bulkForm.serviceRequired ||
      services.find((s) => s.name === catName)?.subServices?.[0] ||
      'Standard Service';

    for (let i = 0; i < Number(bulkForm.quantity || 1); i++) {
      await createBooking({
        customerName: currentUser.name,
        customerEmail: currentUser.email || '',
        mobile: currentUser.mobile || '0000000000',
        pinCode: targetPin,
        address: targetAddress,
        serviceCategory: catName,
        serviceRequired: subName,
        problemDescription: bulkForm.notes || `B2B Unit #${i + 1}`,
        preferredDate: bulkForm.preferredDate,
        preferredTime: '10:00 AM - 12:00 PM',
        source: 'Client B2B',
      });
    }
    setBulkMsg(`${bulkForm.quantity} ticket(s) created.`);
    setTimeout(() => setBulkMsg(''), 4000);
  };

  const pinTechs = technicians.filter((t) => t.pinCodes.includes(pinCheck));

  return (
    <DashboardShell
      portalTitle="Client B2B Portal"
      userName={currentUser?.name || ''}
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
            { label: 'Total Tickets', value: bookings.length },
            { label: 'Active Sites', value: sites.length },
            {
              label: 'In Progress',
              value: bookings.filter((b) => b.status === 'In Progress').length,
            },
            {
              label: 'Total Billed',
              value: `₹${bookings.reduce((sum, b) => sum + (b.amount || 0), 0)}`,
            },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-zinc-200 rounded-xl p-4">
              <p className="text-xs text-zinc-500">{stat.label}</p>
              <p className="text-2xl font-bold text-zinc-950 mt-1">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'bulk' && (
        <form
          onSubmit={handleBulkCreate}
          className="bg-white border border-zinc-200 rounded-xl p-5 max-w-2xl space-y-4 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sites.length > 0 ? (
              <div>
                <label className="font-semibold block mb-1">Site / Customer Location</label>
                <select
                  value={bulkForm.siteId || sites[0]?.id}
                  onChange={(e) => setBulkForm({ ...bulkForm, siteId: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                >
                  {sites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.pinCode})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <>
                <div>
                  <label className="font-semibold block mb-1">Site PIN Code</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={bulkForm.customPin}
                    onChange={(e) => setBulkForm({ ...bulkForm, customPin: e.target.value })}
                    placeholder="201014"
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Site Address</label>
                  <input
                    type="text"
                    value={bulkForm.customAddress}
                    onChange={(e) => setBulkForm({ ...bulkForm, customAddress: e.target.value })}
                    placeholder="Site address"
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                    required
                  />
                </div>
              </>
            )}

            <div>
              <label className="font-semibold block mb-1">Service Category</label>
              <select
                value={bulkForm.serviceCategory}
                onChange={(e) => {
                  const cat = services.find((c) => c.name === e.target.value);
                  setBulkForm({
                    ...bulkForm,
                    serviceCategory: e.target.value,
                    serviceRequired: cat?.subServices?.[0] || '',
                  });
                }}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold block mb-1">Service Required</label>
              <select
                value={bulkForm.serviceRequired}
                onChange={(e) => setBulkForm({ ...bulkForm, serviceRequired: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
              >
                {(services.find((s) => s.name === bulkForm.serviceCategory)?.subServices || []).map(
                  (sub) => (
                    <option key={sub} value={sub}>{sub}</option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className="font-semibold block mb-1">Ticket Quantity (Bulk)</label>
              <input
                type="number"
                min={1}
                max={20}
                value={bulkForm.quantity}
                onChange={(e) => setBulkForm({ ...bulkForm, quantity: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              />
            </div>

            <div>
              <label className="font-semibold block mb-1">Preferred Date</label>
              <input
                type="date"
                value={bulkForm.preferredDate}
                onChange={(e) => setBulkForm({ ...bulkForm, preferredDate: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1">Notes</label>
            <input
              type="text"
              value={bulkForm.notes}
              onChange={(e) => setBulkForm({ ...bulkForm, notes: e.target.value })}
              placeholder="Site contact / unit details"
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-cyan-600 text-white font-semibold hover:bg-cyan-700"
          >
            Generate Service Request(s)
          </button>
          {bulkMsg && <p className="text-teal-700 font-medium">{bulkMsg}</p>}
        </form>
      )}

      {activeTab === 'tickets' && (
        <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950 text-white">
              <tr>
                <th className="p-3">Ticket ID</th>
                <th className="p-3">Site / Address</th>
                <th className="p-3">Service</th>
                <th className="p-3">Technician</th>
                <th className="p-3">Job Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-zinc-500">
                    No tickets created yet.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.ticketId}>
                    <td className="p-3 font-mono font-semibold">{b.ticketId}</td>
                    <td className="p-3">{b.address}</td>
                    <td className="p-3">{b.serviceCategory} — {b.serviceRequired}</td>
                    <td className="p-3">{b.assignedTechName}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200">
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'sites' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            {sites.length === 0 ? (
              <div className="bg-white border border-zinc-200 rounded-xl p-4 text-xs text-zinc-500">
                No sites added yet.
              </div>
            ) : (
              sites.map((s) => (
                <div key={s.id} className="bg-white border border-zinc-200 rounded-xl p-4 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span>{s.name}</span>
                    <span>PIN: {s.pinCode}</span>
                  </div>
                  <p className="text-zinc-600 mt-1">{s.address}</p>
                </div>
              ))
            )}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newSite.name || !newSite.pinCode) return;
              await updateProfile({
                sites: [...sites, { id: `SITE-${Date.now()}`, ...newSite }],
              });
              setNewSite({ name: '', pinCode: '', address: '' });
            }}
            className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3 text-xs"
          >
            <h2 className="font-semibold text-sm">Add Customer / Site</h2>
            <input
              type="text"
              placeholder="Site Name"
              value={newSite.name}
              onChange={(e) => setNewSite({ ...newSite, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <input
              type="text"
              maxLength={6}
              placeholder="PIN Code"
              value={newSite.pinCode}
              onChange={(e) => setNewSite({ ...newSite, pinCode: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <input
              type="text"
              placeholder="Site Address"
              value={newSite.address}
              onChange={(e) => setNewSite({ ...newSite, address: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-zinc-950 text-white font-semibold">
              Add Site
            </button>
          </form>
        </div>
      )}

      {activeTab === 'pincodes' && (
        <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-4 text-xs">
          <div className="flex gap-2 max-w-xs">
            <input
              type="text"
              maxLength={6}
              value={pinCheck}
              onChange={(e) => setPinCheck(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-zinc-300"
              placeholder="PIN Code"
            />
          </div>
          <p className="font-semibold">
            {pinTechs.length} technicians available in PIN {pinCheck}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {pinTechs.map((t) => (
              <div key={t.id} className="p-3 rounded-lg border border-zinc-200">
                <p className="font-semibold">{t.name}</p>
                <p className="text-cyan-700">{t.skills.join(', ')}</p>
                <p className="text-zinc-500 mt-1">Status: {t.availability}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'invoices' && (
        <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950 text-white">
              <tr>
                <th className="p-3">Ticket ID</th>
                <th className="p-3">Service</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Payment Status</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-zinc-500">
                    No invoices yet.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.ticketId}>
                    <td className="p-3 font-mono font-semibold">{b.ticketId}</td>
                    <td className="p-3">{b.serviceCategory}</td>
                    <td className="p-3 font-semibold">₹{b.amount}</td>
                    <td className="p-3">{b.paymentStatus}</td>
                    <td className="p-3">
                      {b.paymentStatus !== 'Paid' ? (
                        <button
                          type="button"
                          onClick={() => payBookingWithRazorpay(b.ticketId, b.amount)}
                          className="px-3 py-1 rounded bg-cyan-600 text-white font-semibold hover:bg-cyan-700"
                        >
                          Pay via Razorpay
                        </button>
                      ) : (
                        <span className="text-teal-700 font-semibold">Paid</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'complaints' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!cmpText.trim()) return;
              await addComplaint({
                ticketId: bookings[0]?.ticketId || 'B2B',
                raisedBy: currentUser.name,
                role: 'Client B2B',
                subject: cmpText,
              });
              setCmpText('');
            }}
            className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3"
          >
            <h2 className="font-semibold text-sm">Log B2B Escalation</h2>
            <textarea
              rows={3}
              value={cmpText}
              onChange={(e) => setCmpText(e.target.value)}
              placeholder="Complaint details"
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-zinc-950 text-white font-semibold">
              Submit
            </button>
          </form>
          <div className="space-y-2">
            {complaints.length === 0 ? (
              <div className="bg-white border border-zinc-200 rounded-xl p-4 text-zinc-500">
                No complaints logged.
              </div>
            ) : (
              complaints.map((c) => (
                <div key={c.id} className="bg-white border border-zinc-200 rounded-xl p-4">
                  <div className="flex justify-between font-semibold">
                    <span>{c.id}</span>
                    <span className="text-cyan-700">{c.status}</span>
                  </div>
                  <p className="text-zinc-600 mt-1">{c.subject}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await updateProfile(companyForm);
            setProfileSaved(true);
            setTimeout(() => setProfileSaved(false), 3000);
          }}
          className="bg-white border border-zinc-200 rounded-xl p-5 max-w-lg space-y-3 text-xs"
        >
          <div>
            <label className="font-semibold block mb-1">Company Name</label>
            <input
              type="text"
              value={companyForm.name || currentUser?.name || ''}
              onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Contact Person</label>
            <input
              type="text"
              value={companyForm.contactPerson}
              onChange={(e) => setCompanyForm({ ...companyForm, contactPerson: e.target.value })}
              placeholder={currentUser?.contactPerson || 'Contact name'}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Mobile</label>
            <input
              type="text"
              value={companyForm.mobile || currentUser?.mobile || ''}
              onChange={(e) => setCompanyForm({ ...companyForm, mobile: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Email</label>
            <input
              type="email"
              value={companyForm.email || currentUser?.email || ''}
              onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">GSTIN</label>
            <input
              type="text"
              value={companyForm.gstin}
              onChange={(e) => setCompanyForm({ ...companyForm, gstin: e.target.value })}
              placeholder={currentUser?.gstin || 'GSTIN'}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <div className="flex items-center gap-3">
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
