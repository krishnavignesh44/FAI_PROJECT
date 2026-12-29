import React, { useEffect, useState, useCallback } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function NotificationsPage() {
  const { refreshUnread } = useAuth();
  const [notifications, setNotifications] = useState([]);

  const load = useCallback(async () => {
    const res = await api.getNotifications();
    setNotifications(res.notifications);
    refreshUnread();
  }, [refreshUnread]);

  useEffect(() => {
    load();
  }, [load]);

  const readOne = async (id) => {
    await api.markNotifRead(id);
    load();
  };

  const readAll = async () => {
    await api.markAllNotifsRead();
    load();
  };

  const typeStyle = (type) => {
    if (type === 'success') return 'border-l-emerald-500';
    if (type === 'warning') return 'border-l-amber-500';
    if (type === 'error') return 'border-l-rose-500';
    return 'border-l-blue-500';
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-blue-600" />
            Notifications
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Booking updates, conflict alerts, and AI suggestions.</p>
        </div>
        <button
          onClick={readAll}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <CheckCheck className="w-4 h-4" /> Mark All Read
        </button>
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
            No notifications yet.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.is_read && readOne(n.id)}
              className={`p-4 rounded-2xl bg-white border border-slate-200 border-l-4 ${typeStyle(n.type)} shadow-xs cursor-pointer transition ${
                n.is_read ? 'opacity-70' : 'ring-1 ring-blue-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">{n.title}</p>
                {!n.is_read && (
                  <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                    NEW
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1">{n.message}</p>
              <p className="text-[10px] text-slate-400 mt-2">{n.created_at}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
