import React, { useEffect, useState } from 'react';
import { BarChart3, Sparkles, Star } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from 'recharts';
import { api } from '../services/api';
import { StatCard } from '../components/StatCard';

export function AnalyticsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.getAnalytics().then(setData).catch(console.error);
  }, []);

  if (!data) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading resource analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-blue-600" />
          Campus Resource Analytics
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Utilization patterns, peak booking hours, demand forecasts, and AI recommendation performance.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="AI-Recommended Bookings"
          value={data.aiStats?.aiRecommendedCount ?? 0}
          icon={Sparkles}
          color="purple"
        />
        <StatCard
          title="Manual Bookings"
          value={data.aiStats?.manualCount ?? 0}
          icon={BarChart3}
          color="blue"
        />
        <StatCard
          title="Avg Feedback Rating"
          value={`${data.aiStats?.avgFeedbackRating ?? 0} / 5`}
          icon={Star}
          color="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Peak Booking Hours</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.peakHours || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Resource Demand by Category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.demandByCategory || []} margin={{ bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="category" tick={{ fontSize: 10 }} angle={-15} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="bookings" fill="#7c3aed" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-emerald-700 mb-3">Most Utilized Resources</h3>
          <div className="space-y-2.5">
            {(data.mostUtilized || []).map((r) => (
              <div key={r.resource_code} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100">
                <span className="font-bold text-slate-900">{r.name}</span>
                <span className="font-bold text-emerald-700">{r.utilization_score}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-amber-700 mb-3">Least Utilized Resources</h3>
          <div className="space-y-2.5">
            {(data.leastUtilized || []).map((r) => (
              <div key={r.resource_code} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-amber-50/60 border border-amber-100">
                <span className="font-bold text-slate-900">{r.name}</span>
                <span className="font-bold text-amber-700">{r.utilization_score}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
