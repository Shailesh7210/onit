import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail } from 'lucide-react';
import { COMPANY_INFO } from '../data/mockData';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { setLegalModal } = useApp();

  return (
    <footer className="bg-zinc-950 text-zinc-300 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <img
              src="/onit-logo.jpg"
              alt="ONIT Logo"
              className="h-10 w-10 object-contain rounded bg-white p-0.5"
            />
            <div>
              <p className="text-base font-bold text-white">ONIT Services</p>
              <p className="text-xs text-cyan-400">{COMPANY_INFO.tagline}</p>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
            Navigation
          </h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-cyan-400">Home</Link></li>
            <li><Link to="/book" className="hover:text-cyan-400">Book Service</Link></li>
            <li><Link to="/login" className="hover:text-cyan-400">Login / Register</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
            Portals & Legal
          </h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/login?role=customer" className="hover:text-cyan-400">Customer Login</Link></li>
            <li><Link to="/login?role=client" className="hover:text-cyan-400">Client (B2B) Login</Link></li>
            <li><Link to="/login?role=oem" className="hover:text-cyan-400">OEM & Manufacturer Login</Link></li>
            <li><Link to="/login?role=provider" className="hover:text-cyan-400">Service Provider Login</Link></li>
            <li>
              <button onClick={() => setLegalModal('terms')} className="hover:text-cyan-400">
                Terms & Conditions
              </button>
            </li>
            <li>
              <button onClick={() => setLegalModal('privacy')} className="hover:text-cyan-400">
                Privacy Policy
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
            Office Contact
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>{COMPANY_INFO.address}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>{COMPANY_INFO.phones.join(', ')}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
              <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-cyan-400">
                {COMPANY_INFO.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-zinc-800 py-4 px-4 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} ONIT Services. All rights reserved.
      </div>
    </footer>
  );
}
