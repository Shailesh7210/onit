import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, Home } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function DashboardShell({
  portalTitle,
  userName,
  tabs,
  activeTab,
  setActiveTab,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden bg-zinc-950 text-white px-4 h-14 flex items-center justify-between border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <img
            src="/onit-logo.jpg"
            alt="ONIT"
            className="w-8 h-8 object-contain rounded bg-white p-0.5"
          />
          <span className="font-semibold text-sm">{portalTitle}</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded border border-zinc-700"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'block' : 'hidden'
        } lg:block w-full lg:w-64 bg-zinc-950 text-zinc-300 shrink-0 flex flex-col border-r border-zinc-800`}
      >
        <div className="hidden lg:flex items-center gap-2.5 px-5 h-16 border-b border-zinc-800">
          <img
            src="/onit-logo.jpg"
            alt="ONIT"
            className="w-9 h-9 object-contain rounded bg-white p-0.5"
          />
          <div className="leading-tight">
            <p className="text-sm font-bold text-white">{portalTitle}</p>
            <p className="text-[11px] text-cyan-400 truncate max-w-[150px]">{userName}</p>
          </div>
        </div>

        <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? 'bg-cyan-600 text-white'
                    : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                {Icon && <Icon className="w-4 h-4 shrink-0" />}
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-zinc-800 space-y-1.5">
          <Link
            to="/"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-zinc-300 hover:bg-zinc-900 hover:text-white"
          >
            <Home className="w-4 h-4" />
            Public Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-zinc-300 hover:bg-zinc-900 hover:text-white"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
