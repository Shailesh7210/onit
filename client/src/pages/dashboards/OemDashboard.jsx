import React, { useState } from 'react';
import {
  Factory,
  Boxes,
  PlusCircle,
  ClipboardList,
  ShieldCheck,
  Wrench,
  Clock,
  Receipt,
  MapPin,
  BarChart2,
} from 'lucide-react';
import DashboardShell from '../../components/DashboardShell';
import { useApp } from '../../context/AppContext';
import { DEMO_ACCOUNTS } from '../../data/mockData';

const TABS = [
  { id: 'mis', label: 'MIS & TAT Monitoring', icon: BarChart2 },
  { id: 'create', label: 'Ticket Generation', icon: PlusCircle },
  { id: 'tickets', label: 'Ticket Allocation & Tracking', icon: ClipboardList },
  { id: 'warranty', label: 'Warranty / Non-Warranty', icon: ShieldCheck },
  { id: 'parts', label: 'Parts / Material Details', icon: Wrench },
  { id: 'products', label: 'Product Categories', icon: Boxes },
  { id: 'coverage', label: 'PIN Code Coverage', icon: MapPin },
  { id: 'invoices', label: 'Invoice & Payment Reports', icon: Receipt },
  { id: 'profile', label: 'Company Profile', icon: Factory },
];

export default function OemDashboard() {
  const { currentUser, services, pinCodes, bookings, createBooking } = useApp();
  const oem = currentUser?.role === 'oem' ? currentUser : DEMO_ACCOUNTS.oem;

  const [activeTab, setActiveTab] = useState('mis');
  const [productCats, setProductCats] = useState(
    oem.categories || ['RO Services', 'Kitchen Appliances']
  );
  const [newCat, setNewCat] = useState('');

  const [partsLog, setPartsLog] = useState([
    { id: 'PRT-1', ticketId: 'ONIT-2026-1028', partName: 'RO Sediment + Carbon Kit', qty: 1, cost: 650 },
  ]);
  const [partForm, setPartForm] = useState({ ticketId: 'ONIT-2026-1028', partName: '', qty: 1, cost: '' });

  const [oemForm, setOemForm] = useState({
    customerName: '',
    mobile: '',
    pinCode: '201014',
    address: '',
    serviceCategory: 'RO Services',
    serviceRequired: 'RO Installation',
    warrantyType: 'Warranty',
    bulkCount: 1,
  });
  const [createdNote, setCreatedNote] = useState('');

  const oemBookings = bookings.filter(
    (b) => b.source === 'OEM' || productCats.includes(b.serviceCategory)
  );

  const handleOemTicket = async (e) => {
    e.preventDefault();
    for (let i = 0; i < Number(oemForm.bulkCount || 1); i++) {
      await createBooking({
        customerName: oemForm.customerName,
        mobile: oemForm.mobile,
        pinCode: oemForm.pinCode,
        address: oemForm.address,
        serviceCategory: oemForm.serviceCategory,
        serviceRequired: oemForm.serviceRequired,
        warrantyType: oemForm.warrantyType,
        preferredDate: new Date().toISOString().slice(0, 10),
        preferredTime: '02:00 PM - 04:00 PM',
        source: 'OEM',
      });
    }
    setCreatedNote(`${oemForm.bulkCount} OEM ticket(s) created.`);
    setOemForm({ ...oemForm, customerName: '', mobile: '', address: '' });
    setTimeout(() => setCreatedNote(''), 4000);
  };

  return (
    <DashboardShell
      portalTitle="OEM / Manufacturer"
      userName={oem.name}
      tabs={TABS}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    >
      <h1 className="text-xl font-bold text-zinc-950 mb-6">
        {TABS.find((t) => t.id === activeTab)?.label}
      </h1>

      {activeTab === 'mis' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total OEM Tickets', value: oemBookings.length },
              {
                label: 'Warranty Calls',
                value: oemBookings.filter((b) => b.warrantyType === 'Warranty').length,
              },
              { label: 'Avg Resolution TAT', value: '18 hrs' },
              {
                label: 'SLA Compliance',
                value: '96%',
              },
            ].map((k) => (
              <div key={k.label} className="bg-white border border-zinc-200 rounded-xl p-4">
                <p className="text-xs text-zinc-500">{k.label}</p>
                <p className="text-2xl font-bold text-zinc-950 mt-1">{k.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-5 text-xs">
            <h2 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-600" />
              TAT Monitoring Queue
            </h2>
            <div className="space-y-2">
              {oemBookings.map((b) => (
                <div
                  key={b.ticketId}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-zinc-50 border border-zinc-200"
                >
                  <span className="font-mono font-semibold">{b.ticketId}</span>
                  <span>{b.serviceCategory} ({b.warrantyType})</span>
                  <span>Technician: {b.assignedTechName}</span>
                  <span className="text-cyan-700 font-semibold">Target TAT: {b.tatHours || 24}h</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'create' && (
        <form
          onSubmit={handleOemTicket}
          className="bg-white border border-zinc-200 rounded-xl p-5 max-w-2xl space-y-3 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="End Customer / Dealer Name"
              value={oemForm.customerName}
              onChange={(e) => setOemForm({ ...oemForm, customerName: e.target.value })}
              className="px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <input
              type="tel"
              placeholder="Customer Mobile"
              value={oemForm.mobile}
              onChange={(e) => setOemForm({ ...oemForm, mobile: e.target.value })}
              className="px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <input
              type="text"
              maxLength={6}
              placeholder="PIN Code"
              value={oemForm.pinCode}
              onChange={(e) => setOemForm({ ...oemForm, pinCode: e.target.value })}
              className="px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <select
              value={oemForm.serviceCategory}
              onChange={(e) => setOemForm({ ...oemForm, serviceCategory: e.target.value })}
              className="px-3 py-2 rounded-lg border border-zinc-300 bg-white"
            >
              {services.map((s) => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
            <select
              value={oemForm.warrantyType}
              onChange={(e) => setOemForm({ ...oemForm, warrantyType: e.target.value })}
              className="px-3 py-2 rounded-lg border border-zinc-300 bg-white"
            >
              <option value="Warranty">Warranty Call</option>
              <option value="Non-Warranty">Non-Warranty Call</option>
            </select>
            <input
              type="number"
              min={1}
              max={50}
              value={oemForm.bulkCount}
              onChange={(e) => setOemForm({ ...oemForm, bulkCount: e.target.value })}
              placeholder="Bulk Ticket Count"
              className="px-3 py-2 rounded-lg border border-zinc-300"
            />
          </div>
          <input
            type="text"
            placeholder="Installation / Service Address"
            value={oemForm.address}
            onChange={(e) => setOemForm({ ...oemForm, address: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-zinc-300"
            required
          />
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-cyan-600 text-white font-semibold">
            Create Ticket(s)
          </button>
          {createdNote && <p className="text-teal-700 font-medium">{createdNote}</p>}
        </form>
      )}

      {(activeTab === 'tickets' || activeTab === 'warranty') && (
        <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950 text-white">
              <tr>
                <th className="p-3">Ticket ID</th>
                <th className="p-3">Category</th>
                <th className="p-3">Call Type</th>
                <th className="p-3">PIN</th>
                <th className="p-3">Technician</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {oemBookings.map((b) => (
                <tr key={b.ticketId}>
                  <td className="p-3 font-mono font-semibold">{b.ticketId}</td>
                  <td className="p-3">{b.serviceCategory}</td>
                  <td className="p-3 font-medium">{b.warrantyType}</td>
                  <td className="p-3">{b.pinCode}</td>
                  <td className="p-3">{b.assignedTechName}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200">
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'parts' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!partForm.partName) return;
              setPartsLog([...partsLog, { id: `PRT-${Date.now()}`, ...partForm }]);
              setPartForm({ ...partForm, partName: '', cost: '' });
            }}
            className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3"
          >
            <h2 className="font-semibold text-sm">Log Spare Parts / Material</h2>
            <input
              type="text"
              placeholder="Ticket ID"
              value={partForm.ticketId}
              onChange={(e) => setPartForm({ ...partForm, ticketId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <input
              type="text"
              placeholder="Part / Material Name"
              value={partForm.partName}
              onChange={(e) => setPartForm({ ...partForm, partName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Qty"
                value={partForm.qty}
                onChange={(e) => setPartForm({ ...partForm, qty: e.target.value })}
                className="px-3 py-2 rounded-lg border border-zinc-300"
              />
              <input
                type="number"
                placeholder="Cost (₹)"
                value={partForm.cost}
                onChange={(e) => setPartForm({ ...partForm, cost: e.target.value })}
                className="px-3 py-2 rounded-lg border border-zinc-300"
              />
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg bg-zinc-950 text-white font-semibold">
              Add Part Entry
            </button>
          </form>

          <div className="space-y-2">
            {partsLog.map((p) => (
              <div key={p.id} className="bg-white border border-zinc-200 rounded-xl p-4 flex justify-between">
                <div>
                  <p className="font-semibold">{p.partName}</p>
                  <p className="text-zinc-500">Ticket: {p.ticketId} • Qty: {p.qty}</p>
                </div>
                <span className="font-bold">₹{p.cost || 0}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="bg-white border border-zinc-200 rounded-xl p-5 max-w-lg space-y-4 text-xs">
          <div className="flex flex-wrap gap-2">
            {productCats.map((c) => (
              <span key={c} className="px-3 py-1.5 rounded-lg bg-zinc-950 text-white font-medium">
                {c}
              </span>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCat.trim()) return;
              setProductCats([...productCats, newCat.trim()]);
              setNewCat('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              placeholder="Add Product Category"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-zinc-300"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-cyan-600 text-white font-semibold">
              Add
            </button>
          </form>
        </div>
      )}

      {activeTab === 'coverage' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {pinCodes.map((p) => (
            <div key={p.pinCode} className="bg-white border border-zinc-200 rounded-xl p-4">
              <p className="font-bold text-sm">{p.pinCode}</p>
              <p className="text-zinc-600">{p.area}, {p.city}</p>
              <span className="inline-block mt-2 px-2 py-0.5 rounded bg-teal-50 text-teal-700 font-medium">
                {p.active ? 'Covered' : 'Inactive'}
              </span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'invoices' && (
        <div className="bg-white border border-zinc-200 rounded-xl p-5 text-xs space-y-3">
          <p className="font-semibold text-sm">Monthly OEM Settlement Summary</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200">
              <span className="text-zinc-500">Warranty Calls Billed</span>
              <p className="font-bold text-lg">₹24,500</p>
            </div>
            <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200">
              <span className="text-zinc-500">Spare Parts Reimbursement</span>
              <p className="font-bold text-lg">₹6,850</p>
            </div>
            <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200">
              <span className="text-zinc-500">Pending Payment</span>
              <p className="font-bold text-lg text-cyan-700">₹8,200</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="bg-white border border-zinc-200 rounded-xl p-5 max-w-lg space-y-2 text-xs">
          <p><span className="font-semibold">Manufacturer:</span> {oem.name}</p>
          <p><span className="font-semibold">Contact:</span> {oem.contactPerson || 'Prashant Kulkarni'}</p>
          <p><span className="font-semibold">Email:</span> {oem.email}</p>
          <p><span className="font-semibold">Mobile:</span> {oem.mobile}</p>
        </div>
      )}
    </DashboardShell>
  );
}
