import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  CalendarCheck,
  Bot,
  FlaskConical,
  Database,
  MessageSquareText,
  BarChart3,
  Bell,
  ShieldCheck,
  User,
  LogOut,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Layout() {
  const { user, logout, unreadCount } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/resources', label: 'Resources', icon: Building2 },
    { to: '/bookings', label: 'My Bookings', icon: CalendarCheck },
    { divider: true, label: 'Artificial Intelligence' },
    { to: '/ai-agent', label: 'AI Resource Agent', icon: Bot, badge: 'Smart' },
    { to: '/ai-lab', label: 'AI Laboratory (I–IX)', icon: FlaskConical, badge: '9' },
    { to: '/knowledge-base', label: 'Knowledge Base', icon: Database },
    { to: '/chatbot', label: 'AI Chatbot', icon: MessageSquareText },
    { divider: true, label: 'Management' },
    ...(user?.role === 'admin' || user?.role === 'faculty'
      ? [{ to: '/analytics', label: 'Analytics', icon: BarChart3 }]
      : []),
    { to: '/notifications', label: 'Notifications', icon: Bell, count: unreadCount },
    ...(user?.role === 'admin'
      ? [{ to: '/admin', label: 'Admin Panel', icon: ShieldCheck }]
      : []),
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const roleColor =
    user?.role === 'admin'
      ? 'bg-violet-100 text-violet-700'
      : user?.role === 'faculty'
      ? 'bg-blue-100 text-blue-700'
      : 'bg-emerald-100 text-emerald-700';

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/80">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-100">
        <NavLink to="/dashboard" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-extrabold tracking-tight text-slate-900 leading-none">
              CampusConnect <span className="text-blue-600">AI</span>
            </p>
            <p className="text-[10px] font-medium text-slate-500 mt-0.5">Smart Resource Manager</p>
          </div>
        </NavLink>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 custom-scrollbar">
        {navItems.map((item, idx) =>
          item.divider ? (
            <p
              key={idx}
              className="px-3 pt-4 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400"
            >
              {item.label}
            </p>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <item.icon className={`w-4.5 h-4.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    {item.label}
                  </span>
                  {item.count > 0 && (
                    <span
                      className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                        isActive ? 'bg-white/25 text-white' : 'bg-rose-500 text-white'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                  {item.badge && (
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-violet-100 text-violet-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          )
        )}
      </nav>

      {/* User card */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/60">
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200/70">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 text-white flex items-center justify-center text-xs font-bold shrink-0">
            {user?.avatar_initials || user?.name?.[0] || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-900 truncate">{user?.name}</p>
            <span className={`inline-block mt-0.5 px-2 py-0.2 rounded-full text-[10px] font-semibold capitalize ${roleColor}`}>
              {user?.role}
            </span>
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{SidebarContent}</aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 max-w-[85vw] h-full z-10">{SidebarContent}</div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Local AI Engine Online • SQLite Connected • Modules I–IX Active</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <NavLink
              to="/chatbot"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200/80 hover:bg-violet-100 transition"
            >
              <Bot className="w-3.5 h-3.5" />
              Ask AI Assistant
            </NavLink>
            <NavLink
              to="/notifications"
              className="relative p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </NavLink>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
