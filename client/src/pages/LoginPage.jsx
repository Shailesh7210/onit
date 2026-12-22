import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  User,
  Building2,
  Factory,
  Wrench,
  ShieldAlert,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const PORTALS = [
  {
    id: 'customer',
    title: 'Customer Login',
    short: 'Customer',
    subtitle: 'Home & personal services',
    icon: User,
  },
  {
    id: 'client',
    title: 'Client Login',
    short: 'Client B2B',
    subtitle: 'Corporate, dealers & B2B',
    icon: Building2,
  },
  {
    id: 'oem',
    title: 'OEMs & Manufacturers',
    short: 'OEM',
    subtitle: 'Installation & warranty support',
    icon: Factory,
  },
  {
    id: 'provider',
    title: 'Service Providers',
    short: 'Provider',
    subtitle: 'Technicians & partners',
    icon: Wrench,
  },
  {
    id: 'admin',
    title: 'Super Admin',
    short: 'Admin',
    subtitle: 'Central platform control',
    icon: ShieldAlert,
  },
];

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') || 'customer';
  const [selectedRole, setSelectedRole] = useState(
    PORTALS.some((p) => p.id === initialRole) ? initialRole : 'customer'
  );
  const [mode, setMode] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { loginWithCredentials, registerAccount, loginAs } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    const r = searchParams.get('role');
    if (r && PORTALS.some((p) => p.id === r)) {
      setSelectedRole(r);
    }
  }, [searchParams]);

  const activePortal = PORTALS.find((p) => p.id === selectedRole) || PORTALS[0];
  const ActiveIcon = activePortal.icon;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'register' && selectedRole !== 'admin') {
        await registerAccount({ role: selectedRole, name, identifier, password });
      } else {
        await loginWithCredentials({ role: selectedRole, identifier, password });
      }
      navigate(`/dashboard/${selectedRole}`);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setError('');
    await loginAs(role);
    navigate(`/dashboard/${role}`);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-zinc-100 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-5xl bg-white rounded-2xl border border-zinc-200 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANEL: PORTAL SELECTOR */}
        <div className="lg:col-span-5 bg-zinc-950 text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <img
                src="/onit-logo.jpg"
                alt="ONIT"
                className="w-9 h-9 object-contain rounded bg-white p-0.5"
              />
              <div>
                <p className="text-sm font-bold tracking-tight">ONIT Portals</p>
                <p className="text-[11px] text-cyan-400">Select account type</p>
              </div>
            </div>

            {/* Mobile horizontal pills */}
            <div className="flex lg:hidden flex-wrap gap-2">
              {PORTALS.map((portal) => {
                const Icon = portal.icon;
                const active = selectedRole === portal.id;
                return (
                  <button
                    key={portal.id}
                    type="button"
                    onClick={() => {
                      setSelectedRole(portal.id);
                      setError('');
                      if (portal.id === 'admin') setMode('login');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-cyan-600 text-white border-cyan-600'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {portal.short}
                  </button>
                );
              })}
            </div>

            {/* Desktop vertical portal list */}
            <div className="hidden lg:flex flex-col gap-2">
              {PORTALS.map((portal) => {
                const Icon = portal.icon;
                const active = selectedRole === portal.id;
                return (
                  <button
                    key={portal.id}
                    type="button"
                    onClick={() => {
                      setSelectedRole(portal.id);
                      setError('');
                      if (portal.id === 'admin') setMode('login');
                    }}
                    className={`w-full text-left px-3.5 py-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      active
                        ? 'bg-zinc-900 border-cyan-500/70 text-white shadow-sm'
                        : 'bg-transparent border-zinc-800/80 text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-cyan-600 text-white'
                            : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold leading-tight">{portal.title}</p>
                        <p className="text-[11px] text-zinc-400 mt-0.5">{portal.subtitle}</p>
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-cyan-400' : 'text-zinc-600'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800 flex items-center justify-between text-xs">
            <Link to="/book" className="text-cyan-400 hover:text-cyan-300 font-medium">
              Book service without login →
            </Link>
          </div>
        </div>

        {/* RIGHT PANEL: LOGIN / REGISTER FORM */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-zinc-950 text-cyan-400 flex items-center justify-center">
                  <ActiveIcon className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-zinc-950">{activePortal.title}</h1>
                  <p className="text-xs text-zinc-500">{activePortal.subtitle}</p>
                </div>
              </div>

              {selectedRole !== 'admin' && (
                <div className="inline-flex rounded-xl bg-zinc-100 p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                    className={`px-3.5 py-1.5 rounded-lg transition-colors ${
                      mode === 'login'
                        ? 'bg-zinc-950 text-white shadow-sm'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError('');
                    }}
                    className={`px-3.5 py-1.5 rounded-lg transition-colors ${
                      mode === 'register'
                        ? 'bg-zinc-950 text-white shadow-sm'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    Register
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && selectedRole !== 'admin' && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    {selectedRole === 'customer' || selectedRole === 'provider'
                      ? 'Full Name'
                      : 'Company Name'}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={
                        selectedRole === 'customer' || selectedRole === 'provider'
                          ? 'Enter full name'
                          : 'Enter company name'
                      }
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/10"
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Mobile Number or Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="9811045210 or email@domain.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/10"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    aria-label="Toggle Password"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-700 disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>
                  {submitting
                    ? 'Please wait...'
                    : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-zinc-200" />
              <span className="mx-3 text-[11px] font-medium text-zinc-400 uppercase">or</span>
              <div className="flex-grow border-t border-zinc-200" />
            </div>

            <button
              type="button"
              onClick={() => handleDemoLogin(selectedRole)}
              className="w-full py-2.5 px-4 rounded-xl border border-zinc-300 hover:border-zinc-950 hover:bg-zinc-50 text-xs font-semibold text-zinc-900 transition-colors"
            >
              Demo Login — {activePortal.title}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
