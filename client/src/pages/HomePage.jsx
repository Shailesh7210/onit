import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  Search,
  Star,
  Play,
  ExternalLink,
  Share2,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPANY_INFO } from '../data/mockData';
import ServiceIcon from '../components/ServiceIcon';

export default function HomePage() {
  const {
    services,
    technicians,
    reviews,
    vlogs,
    cms,
    setBookingModalCategory,
    setLegalModal,
    addLead,
  } = useApp();

  const [pinInput, setPinInput] = useState('201014');
  const [searchedPin, setSearchedPin] = useState('201014');
  const [vlogFilter, setVlogFilter] = useState('All');
  const [leadForm, setLeadForm] = useState({ name: '', phone: '', subject: '' });
  const [leadSent, setLeadSent] = useState(false);

  const siteUrl =
    import.meta.env.VITE_PUBLIC_SITE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173');
  const bookingUrl = `${siteUrl}/book`;

  const matchedTechs = technicians.filter((t) =>
    t.pinCodes.includes(searchedPin.trim())
  );
  const availableCats = [...new Set(matchedTechs.flatMap((t) => t.skills))];

  const approvedReviews = reviews.filter((r) => r.status === 'Approved');
  const vlogCategories = ['All', ...new Set(vlogs.map((v) => v.category))];
  const visibleVlogs =
    vlogFilter === 'All' ? vlogs : vlogs.filter((v) => v.category === vlogFilter);

  const handlePinSearch = (e) => {
    e.preventDefault();
    setSearchedPin(pinInput.trim());
  };

  const handleLeadSubmit = (e) => {
    e.preventDefault();
    if (!leadForm.name.trim() || !leadForm.phone.trim()) return;
    addLead(leadForm);
    setLeadForm({ name: '', phone: '', subject: '' });
    setLeadSent(true);
    setTimeout(() => setLeadSent(false), 4000);
  };

  return (
    <div id="top" className="bg-white text-zinc-950">
      {/* HERO + TOP QR CODE SECTION */}
      <section className="relative overflow-hidden bg-zinc-950 text-white border-b border-zinc-800">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#27272a_1px,transparent_1px),linear-gradient(to_bottom,#27272a_1px,transparent_1px)] bg-[size:44px_44px] opacity-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-cyan-600/20 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-zinc-900/90 border border-zinc-800 text-xs font-semibold text-cyan-400">
              <img
                src="/onit-logo.jpg"
                alt="ONIT"
                className="w-5 h-5 object-contain rounded-sm bg-white"
              />
              <span>ONIT Services</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.1]">
              {cms.heroHeading === 'Ab har kaam bahut asaan.' ? (
                <>
                  Ab har kaam <span className="text-cyan-400">bahut asaan.</span>
                </>
              ) : (
                cms.heroHeading
              )}
            </h1>

            {/* INTEGRATED PIN CODE SEARCH CONSOLE */}
            <div className="bg-white rounded-2xl p-2 shadow-xl max-w-xl">
              <form
                onSubmit={handlePinSearch}
                className="flex flex-col sm:flex-row gap-2"
              >
                <div className="relative flex-1">
                  <MapPin className="w-4 h-4 text-cyan-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Enter 6-digit PIN Code (e.g. 201014)"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white text-zinc-950 text-sm font-medium placeholder:text-zinc-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-zinc-950 hover:bg-cyan-600 text-white font-semibold text-sm transition-colors shrink-0"
                >
                  <Search className="w-4 h-4" />
                  Check PIN
                </button>
              </form>
            </div>

            {/* QUICK SERVICE TRIGGERS */}
            <div className="flex flex-wrap items-center gap-2">
              {['AC Services', 'RO Services', 'Electrician', 'Plumber', 'CCTV'].map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setBookingModalCategory(name)}
                  className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-cyan-500 text-xs font-medium text-zinc-200 hover:text-cyan-300 transition-colors"
                >
                  {name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm transition-colors"
              >
                Book Service
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-700 bg-zinc-900/60 text-zinc-200 hover:border-cyan-500 hover:text-white text-sm font-medium transition-colors"
              >
                Portal Login
              </Link>
            </div>
          </div>

          {/* QR CODE CARD */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="bg-white text-zinc-950 rounded-2xl overflow-hidden border border-zinc-200 shadow-[0_24px_60px_-15px_rgba(8,145,178,0.35)] max-w-sm w-full">
              <div className="h-1.5 bg-gradient-to-r from-cyan-500 to-teal-500" />
              <div className="p-6 flex flex-col items-center text-center gap-4">
                <div className="relative p-4 bg-zinc-50 rounded-2xl border border-zinc-200">
                  <span className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-cyan-600 rounded-tl" />
                  <span className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-cyan-600 rounded-tr" />
                  <span className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-cyan-600 rounded-bl" />
                  <span className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-cyan-600 rounded-br" />
                  <QRCodeSVG
                    value={bookingUrl}
                    size={156}
                    bgColor="#FAFAFA"
                    fgColor="#09090B"
                    level="M"
                  />
                </div>
                <div>
                  <h2 className="text-base font-bold text-zinc-950">{cms.qrTitle}</h2>
                  <p className="text-xs text-zinc-600 mt-1">{cms.qrSubtitle}</p>
                </div>
                <Link
                  to="/book"
                  className="w-full py-2.5 px-4 rounded-xl bg-zinc-950 text-white text-xs font-semibold hover:bg-cyan-600 transition-colors"
                >
                  Open Booking Page →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PIN CODE BASED SERVICE SEARCH RESULTS */}
      <section className="py-10 bg-zinc-50 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-zinc-950">
                PIN Code Service Availability — {searchedPin || '—'}
              </h2>
              <p className="text-xs text-zinc-600 mt-0.5">
                {matchedTechs.length} Technicians Listed •{' '}
                {availableCats.length > 0
                  ? availableCats.join(', ')
                  : 'No active services'}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['201014', '201010', '201012', '201301', '110092'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setPinInput(code);
                    setSearchedPin(code);
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-medium border ${
                    searchedPin === code
                      ? 'bg-zinc-950 text-white border-zinc-950'
                      : 'bg-white text-zinc-700 border-zinc-300 hover:border-cyan-600'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          {matchedTechs.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-xl p-6 text-center text-sm text-zinc-600">
              No technicians currently listed for PIN Code {searchedPin}.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {matchedTechs.map((tech) => (
                <div
                  key={tech.id}
                  className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-sm text-zinc-950">{tech.name}</h3>
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                          tech.availability === 'Available'
                            ? 'bg-teal-50 text-teal-700 border border-teal-200'
                            : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
                        }`}
                      >
                        {tech.availability}
                      </span>
                    </div>
                    <p className="text-xs text-cyan-700 font-medium mt-1">
                      {tech.skills.join(' • ')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-zinc-100 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-zinc-950">
                      <Star className="w-3.5 h-3.5 fill-cyan-600 text-cyan-600" />
                      {tech.rating}
                    </span>
                    <button
                      type="button"
                      onClick={() => setBookingModalCategory(tech.skills[0])}
                      className="text-cyan-700 font-semibold hover:underline"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ALL SERVICES SECTION */}
      <section id="services" className="py-12 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-zinc-950">All Services</h2>
            <Link
              to="/book"
              className="text-sm font-semibold text-cyan-700 hover:text-cyan-800"
            >
              Book Ticket →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {services.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setBookingModalCategory(cat.name)}
                className="group text-left bg-white border border-zinc-200 hover:border-cyan-600 rounded-xl p-4 transition-all flex flex-col justify-between gap-4"
              >
                <div className="w-11 h-11 rounded-lg bg-zinc-950 text-cyan-400 group-hover:bg-cyan-600 group-hover:text-white flex items-center justify-center transition-colors">
                  <ServiceIcon name={cat.icon} className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-zinc-950">{cat.name}</h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {cat.subServices.length} services
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CUSTOMER RATINGS & REVIEWS */}
      <section id="reviews" className="py-12 bg-zinc-50 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-zinc-950 mb-6">
            Customer Ratings & Reviews
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {approvedReviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-zinc-200 rounded-xl p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < rev.rating
                              ? 'fill-cyan-600 text-cyan-600'
                              : 'text-zinc-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-cyan-50 text-cyan-800">
                      {rev.category}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-800">{rev.feedback}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-zinc-100 text-xs text-zinc-500">
                  <span className="font-semibold text-zinc-900">{rev.customerName}</span>
                  <span>{rev.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ONIT VLOGS SECTION */}
      <section id="vlogs" className="py-12 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-2xl font-bold text-zinc-950">ONIT Vlogs</h2>
            <div className="flex flex-wrap gap-2">
              {vlogCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setVlogFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                    vlogFilter === cat
                      ? 'bg-zinc-950 text-white border-zinc-950'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-cyan-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {visibleVlogs.map((vlog) => (
              <div
                key={vlog.id}
                className="border border-zinc-200 rounded-xl overflow-hidden bg-white flex flex-col justify-between"
              >
                <a
                  href={vlog.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block relative h-36 bg-zinc-950 flex flex-col items-center justify-center group"
                >
                  <div className="w-11 h-11 rounded-full bg-cyan-600 text-white flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </div>
                  <span className="mt-2 text-[11px] font-medium text-cyan-400">
                    {vlog.thumbnailLabel}
                  </span>
                </a>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold text-teal-700">
                      {vlog.category}
                    </span>
                    <h3 className="font-semibold text-sm text-zinc-950 mt-0.5">
                      {vlog.title}
                    </h3>
                    <p className="text-xs text-zinc-600 mt-1">{vlog.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
                    <a
                      href={vlog.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
                    >
                      Watch on YouTube
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(vlog.youtubeUrl)}
                      title="Copy Link"
                      className="p-1.5 rounded hover:bg-zinc-100 text-zinc-500"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT ONIT */}
      <section id="about" className="py-12 bg-zinc-50 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-zinc-950">About ONIT</h2>
            <p className="text-sm text-zinc-700 leading-relaxed">{cms.aboutSummary}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="text-xs font-semibold text-cyan-700 hover:underline"
              >
                Terms & Conditions
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="text-xs font-semibold text-cyan-700 hover:underline"
              >
                Privacy Policy
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Customer Portal', role: 'customer' },
              { label: 'Client B2B Portal', role: 'client' },
              { label: 'OEM & Manufacturer', role: 'oem' },
              { label: 'Service Provider', role: 'provider' },
            ].map((portal) => (
              <Link
                key={portal.role}
                to={`/login?role=${portal.role}`}
                className="bg-white border border-zinc-200 hover:border-cyan-600 rounded-xl p-4 flex items-center justify-between transition-colors"
              >
                <span className="text-sm font-semibold text-zinc-950">{portal.label}</span>
                <ShieldCheck className="w-4 h-4 text-cyan-600" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT US */}
      <section id="contact" className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-zinc-950">Contact Us</h2>
            <div className="space-y-3 text-sm text-zinc-700">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-cyan-600 shrink-0 mt-1" />
                <span>{COMPANY_INFO.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-cyan-600 shrink-0" />
                <span>{COMPANY_INFO.phones.join(', ')}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-cyan-600 shrink-0" />
                <span>{COMPANY_INFO.email}</span>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleLeadSubmit}
            className="bg-zinc-50 border border-zinc-200 rounded-xl p-5 space-y-3"
          >
            <h3 className="font-semibold text-sm text-zinc-950">Business / Service Enquiry</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={leadForm.name}
                onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                placeholder="Name"
                className="px-3 py-2 rounded-lg border border-zinc-300 bg-white text-sm focus:outline-none focus:border-cyan-600"
                required
              />
              <input
                type="tel"
                value={leadForm.phone}
                onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                placeholder="Mobile Number"
                className="px-3 py-2 rounded-lg border border-zinc-300 bg-white text-sm focus:outline-none focus:border-cyan-600"
                required
              />
            </div>
            <input
              type="text"
              value={leadForm.subject}
              onChange={(e) => setLeadForm({ ...leadForm, subject: e.target.value })}
              placeholder="Requirement / Message"
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white text-sm focus:outline-none focus:border-cyan-600"
              required
            />
            <div className="flex items-center justify-between">
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800"
              >
                Submit Enquiry
              </button>
              {leadSent && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700">
                  <CheckCircle2 className="w-4 h-4" />
                  Submitted
                </span>
              )}
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
