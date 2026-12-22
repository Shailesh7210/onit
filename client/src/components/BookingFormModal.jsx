import React, { useState, useEffect } from 'react';
import { CheckCircle2, X, Upload, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function ServiceBookingForm({ initialCategoryName = '', onClose }) {
  const { services, currentUser, createBooking, uploadFileToCloud } = useApp();

  const defaultCat =
    services.find((s) => s.name === initialCategoryName) || services[0];

  const [form, setForm] = useState({
    customerName: currentUser?.name || '',
    mobile: currentUser?.mobile || '',
    pinCode: currentUser?.addresses?.[0]?.pinCode || '201014',
    address: currentUser?.addresses?.[0]?.address || '',
    serviceCategory: defaultCat?.name || '',
    serviceRequired: defaultCat?.subServices?.[0] || '',
    applianceDetails: '',
    brandName: defaultCat?.brands?.[0] || '',
    problemDescription: '',
    preferredDate: new Date().toISOString().slice(0, 10),
    preferredTime: '10:00 AM',
    imageName: '',
    imageUrl: '',
  });
  const [uploadingImg, setUploadingImg] = useState(false);

  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState('');

  const selectedCategory =
    services.find((s) => s.name === form.serviceCategory) || services[0];

  useEffect(() => {
    const target =
      (initialCategoryName && services.find((s) => s.name === initialCategoryName)) ||
      (!form.serviceCategory && services[0]);
    if (target) {
      setForm((prev) => ({
        ...prev,
        serviceCategory: target.name,
        serviceRequired: target.subServices?.[0] || '',
        brandName: target.brands?.[0] || '',
        applianceDetails: '',
      }));
    }
  }, [initialCategoryName, services, form.serviceCategory]);

  const handleCategoryChange = (catName) => {
    const cat = services.find((s) => s.name === catName);
    setForm((prev) => ({
      ...prev,
      serviceCategory: catName,
      serviceRequired: cat?.subServices[0] || '',
      brandName: cat?.brands[0] || '',
      applianceDetails: '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.mobile.trim() || !form.pinCode.trim() || !form.address.trim()) {
      setError('Please fill all required contact and address fields.');
      return;
    }
    if (!/^\d{6}$/.test(form.pinCode.trim())) {
      setError('Enter a valid 6-digit PIN Code.');
      return;
    }
    setError('');
    const created = await createBooking({
      ...form,
      customerEmail: currentUser?.email || '',
    });
    setTicket(created);
  };

  if (ticket) {
    return (
      <div className="p-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-600">
            Booking Confirmed
          </p>
          <h3 className="text-xl font-bold text-zinc-950 mt-1">
            Ticket ID: {ticket.ticketId}
          </h3>
        </div>
        <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-4 text-left text-sm space-y-1.5">
          <div className="flex justify-between">
            <span className="text-zinc-500">Service:</span>
            <span className="font-medium text-zinc-950">{ticket.serviceCategory} — {ticket.serviceRequired}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">PIN Code:</span>
            <span className="font-medium text-zinc-950">{ticket.pinCode}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">Schedule:</span>
            <span className="font-medium text-zinc-950">{ticket.preferredDate} at {ticket.preferredTime}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">Technician:</span>
            <span className="font-medium text-teal-700">{ticket.assignedTechName} ({ticket.status})</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">Completion PIN:</span>
            <span className="font-mono font-semibold text-zinc-950">{ticket.completionCode}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 justify-center pt-2">
          <Link
            to={
              currentUser?.role === 'customer'
                ? `/dashboard/customer?tab=track&ticket=${ticket.ticketId}`
                : `/book?ticket=${ticket.ticketId}`
            }
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800"
          >
            {currentUser?.role === 'customer'
              ? 'Track in Customer Dashboard'
              : 'Track Ticket Status'}
            <ArrowRight className="w-4 h-4" />
          </Link>
          {!currentUser && (
            <Link
              to="/login?role=customer"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-zinc-300 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
            >
              Customer Login
            </Link>
          )}
          <button
            type="button"
            onClick={() => setTicket(null)}
            className="px-4 py-2.5 rounded-lg border border-zinc-300 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
          >
            Book Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Customer Name *
          </label>
          <input
            type="text"
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            placeholder="Full name"
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-cyan-600"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Mobile Number *
          </label>
          <input
            type="tel"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            placeholder="10-digit mobile number"
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-cyan-600"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            PIN Code *
          </label>
          <input
            type="text"
            maxLength={6}
            value={form.pinCode}
            onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
            placeholder="e.g. 201014"
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-cyan-600"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Service Category *
          </label>
          <select
            value={form.serviceCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm bg-white focus:outline-none focus:border-cyan-600"
          >
            {services.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Service Required *
          </label>
          <select
            value={form.serviceRequired}
            onChange={(e) => setForm({ ...form, serviceRequired: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm bg-white focus:outline-none focus:border-cyan-600"
          >
            {selectedCategory?.subServices.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        {selectedCategory?.requiresBrand && (
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Brand Name
            </label>
            <select
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm bg-white focus:outline-none focus:border-cyan-600"
            >
              {selectedCategory.brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        )}

        {selectedCategory?.requiresAppliance && (
          <div className={selectedCategory?.requiresBrand ? 'sm:col-span-2' : ''}>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Product / Appliance Details
            </label>
            <input
              type="text"
              value={form.applianceDetails}
              onChange={(e) => setForm({ ...form, applianceDetails: e.target.value })}
              placeholder={selectedCategory.applianceLabel || 'Model / specification'}
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-cyan-600"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Preferred Date *
          </label>
          <input
            type="date"
            value={form.preferredDate}
            onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-cyan-600"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Preferred Time *
          </label>
          <select
            value={form.preferredTime}
            onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm bg-white focus:outline-none focus:border-cyan-600"
          >
            <option>09:00 AM - 11:00 AM</option>
            <option>11:00 AM - 01:00 PM</option>
            <option>02:00 PM - 04:00 PM</option>
            <option>04:00 PM - 06:00 PM</option>
            <option>06:00 PM - 08:00 PM</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-zinc-700 mb-1">
          Complete Address *
        </label>
        <input
          type="text"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          placeholder="House/Flat No., Street, Locality, Landmark"
          className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-cyan-600"
          required
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-zinc-700 mb-1">
          Problem Description
        </label>
        <textarea
          rows={2}
          value={form.problemDescription}
          onChange={(e) => setForm({ ...form, problemDescription: e.target.value })}
          placeholder="Issue details"
          className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-cyan-600"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-zinc-700 mb-1">
          Upload Image (Optional)
        </label>
        <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-zinc-300 text-xs text-zinc-600 cursor-pointer hover:border-cyan-600">
          <Upload className="w-4 h-4 text-cyan-600" />
          <span>
            {uploadingImg
              ? 'Uploading...'
              : form.imageUrl
              ? `Uploaded: ${form.imageName}`
              : form.imageName || 'Choose photo'}
          </span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setUploadingImg(true);
              try {
                const res = await uploadFileToCloud(file, 'onit_bookings');
                setForm((prev) => ({
                  ...prev,
                  imageName: file.name,
                  imageUrl: res.url || '',
                }));
              } catch {
                setForm((prev) => ({ ...prev, imageName: file.name }));
              } finally {
                setUploadingImg(false);
              }
            }}
          />
        </label>
      </div>

      <button
        type="submit"
        className="w-full py-2.5 px-4 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-semibold text-sm transition-colors"
      >
        Book Service
      </button>
    </form>
  );
}

export default function BookingFormModal() {
  const { bookingModalCategory, setBookingModalCategory } = useApp();
  if (!bookingModalCategory) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full border border-zinc-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-5 py-4 bg-zinc-950 text-white flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-semibold text-base">Book Service — {bookingModalCategory}</h3>
          </div>
          <button
            onClick={() => setBookingModalCategory(null)}
            className="p-1 rounded hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">
          <ServiceBookingForm
            initialCategoryName={bookingModalCategory}
            onClose={() => setBookingModalCategory(null)}
          />
        </div>
      </div>
    </div>
  );
}
