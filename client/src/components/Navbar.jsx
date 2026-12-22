import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, QrCode, LogIn, LayoutDashboard, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { currentUser, logout, setBookingModalCategory } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const navLinks = [
    { label: 'Home', href: '/#top' },
    { label: 'Our Services', href: '/#services' },
    { label: 'About Us', href: '/#about' },
    { label: 'Customer Reviews', href: '/#reviews' },
    { label: 'ONIT Vlogs', href: '/#vlogs' },
    { label: 'Contact Us', href: '/#contact' },
  ];

  const handleSectionClick = (href) => {
    setOpen(false);
    const id = href.split('#')[1];
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const dashboardRoute = currentUser ? `/dashboard/${currentUser.role}` : '/login';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/onit-logo.jpg"
            alt="ONIT Services Logo"
            className="h-10 w-10 object-contain rounded"
          />
          <div className="leading-tight">
            <span className="text-lg font-bold tracking-tight text-zinc-950">ONIT</span>
            <span className="ml-1 text-sm font-semibold text-teal-600">Services</span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-zinc-700">
          {navLinks.map((item) => (
            <button
              key={item.label}
              onClick={() => handleSectionClick(item.href)}
              className="hover:text-cyan-600 transition-colors"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <button
            onClick={() => navigate('/book')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-cyan-600 text-cyan-700 hover:bg-cyan-50 text-sm font-medium transition-colors"
          >
            <QrCode className="w-4 h-4" />
            Scan QR to Book
          </button>

          {currentUser ? (
            <div className="flex items-center gap-2">
              <Link
                to={dashboardRoute}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 text-sm font-medium transition-colors"
              >
                <LayoutDashboard className="w-4 h-4 text-cyan-400" />
                Dashboard
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                title="Logout"
                className="p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 text-sm font-medium transition-colors"
            >
              <LogIn className="w-4 h-4 text-cyan-400" />
              Login / Register
            </Link>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          aria-label="Toggle Menu"
          className="lg:hidden p-2 rounded-lg border border-zinc-200 text-zinc-950"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-zinc-200 bg-white px-4 py-4 space-y-2">
          {navLinks.map((item) => (
            <button
              key={item.label}
              onClick={() => handleSectionClick(item.href)}
              className="block w-full text-left py-2 text-sm font-medium text-zinc-800 hover:text-cyan-600"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-zinc-100 flex flex-col gap-2">
            <button
              onClick={() => {
                setOpen(false);
                setBookingModalCategory(null);
                navigate('/book');
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-cyan-600 text-cyan-700 text-sm font-medium"
            >
              <QrCode className="w-4 h-4" />
              Scan QR to Book
            </button>
            {currentUser ? (
              <div className="flex gap-2">
                <Link
                  to={dashboardRoute}
                  onClick={() => setOpen(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-950 text-white text-sm font-medium"
                >
                  <LayoutDashboard className="w-4 h-4 text-cyan-400" />
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setOpen(false);
                    navigate('/');
                  }}
                  className="px-4 py-2.5 rounded-lg border border-zinc-200 text-sm font-medium text-zinc-700"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-950 text-white text-sm font-medium"
              >
                <LogIn className="w-4 h-4 text-cyan-400" />
                Login / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
