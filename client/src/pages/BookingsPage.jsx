import React, { useEffect, useState, useCallback } from 'react';
import { CalendarCheck, Check, X, Ban, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function BookingsPage() {
  const { user, refreshUnread } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getBookings({ status: statusFilter });
      setBookings(data.bookings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const updateStatus = async (id, status) => {
    let rejection_reason = '';
    if (status === 'rejected') {
      rejection_reason = window.prompt('Enter rejection reason:', 'Schedule conflict or policy restriction') || '';
    }
    try {
      await api.updateBookingStatus(id, { status, rejection_reason });
      await refreshUnread();
      loadBookings();
    } catch (err) {
      alert(err.message);
    }
  };

  const badge = (st) => {
    const map = {
      approved: 'bg-emerald-100 text-emerald-700',
      pending: 'bg-amber-100 text-amber-700',
      rejected: 'bg-rose-100 text-rose-700',
      cancelled: 'bg-slate-200 text-slate-600',
    };
    return map[st] || 'bg-slate-100 text-slate-700';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {user?.role === 'admin' ? 'All Campus Bookings' : 'My Bookings & History'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track booking statuses, prevent conflicts, and manage reservations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'approved', 'rejected', 'cancelled'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition ${
                statusFilter === s
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Resource</th>
                {user?.role === 'admin' && <th className="px-5 py-3.5">Requested By</th>}
                <th className="px-5 py-3.5">Date & Time</th>
                <th className="px-5 py-3.5">Purpose</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    Loading bookings...
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    No bookings found for this filter.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{b.resource_name}</span>
                        {b.ai_recommended === 1 && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-violet-100 text-violet-700 text-[10px] font-bold">
                            <Sparkles className="w-2.5 h-2.5" /> AI
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{b.resource_code} • {b.building_name}</p>
                    </td>
                    {user?.role === 'admin' && (
                      <td className="px-5 py-4">
                        <p className="text-xs font-semibold text-slate-800">{b.user_name}</p>
                        <p className="text-[11px] text-slate-500 capitalize">{b.user_role}</p>
                      </td>
                    )}
                    <td className="px-5 py-4 text-xs">
                      <p className="font-semibold text-slate-800">{b.booking_date}</p>
                      <p className="text-slate-500">{b.start_time} – {b.end_time}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-700">
                      <p className="font-medium">{b.purpose}</p>
                      <p className="text-slate-400">{b.participants} participants</p>
                      {b.rejection_reason && (
                        <p className="text-rose-600 mt-0.5 text-[11px]">Reason: {b.rejection_reason}</p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${badge(b.status)}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right space-x-1.5 whitespace-nowrap">
                      {user?.role === 'admin' && b.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateStatus(b.id, 'approved')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => updateStatus(b.id, 'rejected')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </>
                      )}
                      {['pending', 'approved'].includes(b.status) && (
                        <button
                          onClick={() => updateStatus(b.id, 'cancelled')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 text-slate-600 text-xs font-semibold hover:bg-slate-100"
                        >
                          <Ban className="w-3.5 h-3.5" /> Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
