import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Clock,
  CalendarCheck,
  AlertCircle,
  TrendingUp,
  Bot,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatCard } from '../components/StatCard';

const PIE_COLORS = ['#2563eb', '#7c3aed', '#10b981', '#f59e0b', '#ef4444'];

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500 text-sm">
        Loading live dashboard from SQLite...
      </div>
    );
  }

  const stats = data?.stats || {};

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-blue-600 via-blue-700 to-violet-700 p-6 lg:p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/15 backdrop-blur-xs mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            {user?.role?.toUpperCase()} DASHBOARD
          </span>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="mt-1.5 text-sm text-blue-100 max-w-xl">
            Monitor live campus availability, manage reservations, and run explainable AI recommendations across all 9 FAI modules.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/ai-agent"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-blue-700 text-sm font-bold shadow-sm hover:bg-blue-50 transition"
          >
            <Bot className="w-4 h-4" />
            Ask AI Agent
          </Link>
          <Link
            to="/ai-lab"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 text-white border border-white/25 text-sm font-semibold hover:bg-white/25 transition"
          >
            Open AI Lab (I–IX)
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Total Resources" value={stats.totalResources} icon={Building2} color="blue" />
        <StatCard title="Available" value={stats.availableResources} icon={CheckCircle2} color="emerald" />
        <StatCard title="Occupied" value={stats.occupiedResources} icon={Clock} color="amber" />
        <StatCard title="Total Bookings" value={stats.totalBookings} icon={CalendarCheck} color="purple" />
        <StatCard title="Pending Requests" value={stats.pendingBookings} icon={AlertCircle} color="rose" />
        <StatCard title="Avg Utilization" value={`${stats.avgUtilization}%`} icon={TrendingUp} color="blue" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Resource Utilization by Category (%)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.utilizationByCategory || []} margin={{ top: 5, right: 15, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="category" tick={{ fontSize: 10 }} angle={-15} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="avg_utilization" fill="#2563eb" radius={[6, 6, 0, 0]} name="Utilization %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Bookings by Status</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.bookingsByStatus || []}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {(data?.bookingsByStatus || []).map((entry, idx) => (
                    <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-xs mt-1">
            {(data?.bookingsByStatus || []).map((s, idx) => (
              <span key={s.status} className="flex items-center gap-1.5 capitalize text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[idx % PIE_COLORS.length] }} />
                {s.status} ({s.count})
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Booking Trend & AI Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Booking Trends Over Dates</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.bookingTrends || []}>
                <defs>
                  <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Area type="monotone" dataKey="bookings" stroke="#7c3aed" strokeWidth={2.5} fill="url(#trendGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-600" />
              AI Suggested Spaces
            </h3>
            <Link to="/ai-agent" className="text-xs font-semibold text-blue-600 hover:underline">
              Full Agent
            </Link>
          </div>
          <p className="text-xs text-slate-500 mb-3">Low-utilization available resources ideal for immediate booking:</p>
          <div className="space-y-2.5 flex-1">
            {(data?.recommendedResources || []).map((r) => (
              <div key={r.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-blue-300 transition">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-900">{r.name}</p>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-700">
                    {r.utilization_score}% used
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  {r.category} • {r.building_name} • Cap {r.capacity}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Reservations & Recent Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Upcoming Reservations</h3>
            <Link to="/bookings" className="text-xs font-semibold text-blue-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-2.5">
            {(data?.upcomingBookings || []).length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No upcoming reservations found.</p>
            ) : (
              data.upcomingBookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div>
                    <p className="text-xs font-bold text-slate-900">{b.resource_name}</p>
                    <p className="text-[11px] text-slate-500">
                      {b.booking_date} • {b.start_time}–{b.end_time} • {b.purpose}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                      b.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Recent Activities & Alerts</h3>
            <Link to="/notifications" className="text-xs font-semibold text-blue-600 hover:underline">
              All Alerts
            </Link>
          </div>
          <div className="space-y-2.5">
            {(data?.recentNotifications || []).map((n) => (
              <div key={n.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <p className="text-xs font-bold text-slate-900">{n.title}</p>
                <p className="text-[11px] text-slate-600 mt-0.5">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
