import React, { useEffect, useState, useCallback } from 'react';
import {
  Search,
  Filter,
  Building2,
  Users,
  Clock,
  CalendarPlus,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/Modal';

export function ResourcesPage() {
  const { user, refreshUnread } = useAuth();
  const [resources, setResources] = useState([]);
  const [meta, setMeta] = useState({ buildings: [], facilities: [], categories: [] });
  const [filters, setFilters] = useState({ search: '', category: 'All', building: 'All', minCapacity: '', status: 'All' });
  const [loading, setLoading] = useState(true);

  // Booking modal state
  const [selectedResource, setSelectedResource] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    booking_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    start_time: '10:00',
    end_time: '12:00',
    participants: 20,
    purpose: '',
  });
  const [bookingMsg, setBookingMsg] = useState(null);
  const [alternatives, setAlternatives] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Add resource modal (Admin)
  const [showAdd, setShowAdd] = useState(false);
  const [newRes, setNewRes] = useState({
    resource_code: '',
    name: '',
    category: 'Classroom',
    building_id: 1,
    floor_number: 1,
    capacity: 40,
    equipment: '',
    operating_start: '08:00',
    operating_end: '20:00',
    description: '',
    facilities: ['Wi-Fi', 'Projector'],
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [metaData, resData] = await Promise.all([
        api.getResourceMeta(),
        api.getResources(filters),
      ]);
      setMeta(metaData);
      setResources(resData.resources);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openBookModal = (r) => {
    setSelectedResource(r);
    setBookingMsg(null);
    setAlternatives([]);
    setBookingForm((f) => ({ ...f, participants: Math.min(20, r.capacity) }));
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setBookingMsg(null);
    setAlternatives([]);
    try {
      const res = await api.createBooking({
        resource_id: selectedResource.id,
        ...bookingForm,
        participants: Number(bookingForm.participants),
      });
      setBookingMsg({ type: 'success', text: res.message });
      await refreshUnread();
    } catch (err) {
      setBookingMsg({ type: 'error', text: err.message });
      if (err.data?.alternatives) setAlternatives(err.data.alternatives);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddResource = async (e) => {
    e.preventDefault();
    try {
      await api.createResource({ ...newRes, building_id: Number(newRes.building_id), capacity: Number(newRes.capacity) });
      setShowAdd(false);
      setNewRes({
        resource_code: '',
        name: '',
        category: 'Classroom',
        building_id: meta.buildings[0]?.id || 1,
        floor_number: 1,
        capacity: 40,
        equipment: '',
        operating_start: '08:00',
        operating_end: '20:00',
        description: '',
        facilities: ['Wi-Fi', 'Projector'],
      });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteResource = async (id) => {
    if (!window.confirm('Delete this resource permanently?')) return;
    try {
      await api.deleteResource(id);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const statusBadge = (st) => {
    if (st === 'available') return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    if (st === 'occupied') return 'bg-amber-100 text-amber-700 border-amber-200';
    return 'bg-rose-100 text-rose-700 border-rose-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Campus Resources</h1>
          <p className="text-sm text-slate-500 mt-0.5">Search, filter, and book classrooms, labs, seminar halls, and equipment.</p>
        </div>
        {user?.role === 'admin' && (
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            Add Resource
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            placeholder="Search by name, code, equipment..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="All">All Categories</option>
          {meta.categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={filters.building}
          onChange={(e) => setFilters({ ...filters, building: e.target.value })}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="All">All Buildings</option>
          {meta.buildings.map((b) => (
            <option key={b.id} value={b.name}>{b.name}</option>
          ))}
        </select>
        <input
          type="number"
          min="1"
          value={filters.minCapacity}
          onChange={(e) => setFilters({ ...filters, minCapacity: e.target.value })}
          placeholder="Min Capacity"
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      {/* Resource Grid */}
      {loading ? (
        <div className="text-center py-12 text-sm text-slate-500">Loading campus resources...</div>
      ) : resources.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 text-sm text-slate-500">
          No resources matched your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {resources.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition flex flex-col"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                    {r.resource_code}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-slate-900">{r.name}</h3>
                  <p className="text-xs text-slate-500">{r.category}</p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize border ${statusBadge(r.availability_status)}`}>
                  {r.availability_status}
                </span>
              </div>

              <p className="mt-3 text-xs text-slate-600 line-clamp-2 flex-1">{r.description}</p>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>{r.building_name} • Floor {r.floor_number}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>Capacity: <strong className="text-slate-900">{r.capacity}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Hours: {r.operating_start} – {r.operating_end}</span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {(r.facilities || []).slice(0, 4).map((f) => (
                  <span key={f} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium">
                    {f}
                  </span>
                ))}
                {(r.facilities || []).length > 4 && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px] font-medium">
                    +{r.facilities.length - 4}
                  </span>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2">
                <button
                  onClick={() => openBookModal(r)}
                  disabled={r.availability_status === 'maintenance'}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 transition"
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  Book Now
                </button>
                {user?.role === 'admin' && (
                  <button
                    onClick={() => handleDeleteResource(r.id)}
                    className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition"
                    title="Delete Resource"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Modal with CSP Conflict Detection */}
      <Modal
        open={Boolean(selectedResource)}
        onClose={() => setSelectedResource(null)}
        title={`Book ${selectedResource?.name || ''}`}
        subtitle={`${selectedResource?.resource_code} • ${selectedResource?.building_name} • Max Capacity: ${selectedResource?.capacity}`}
      >
        {bookingMsg && (
          <div
            className={`mb-4 p-3 rounded-xl text-xs flex items-start gap-2 border ${
              bookingMsg.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {bookingMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{bookingMsg.text}</span>
          </div>
        )}

        {alternatives.length > 0 && (
          <div className="mb-4 p-3 rounded-xl bg-violet-50 border border-violet-200">
            <p className="text-xs font-bold text-violet-800 mb-2">AI Conflict-Free Alternatives:</p>
            <div className="space-y-1.5">
              {alternatives.map((alt) => (
                <button
                  key={alt.id}
                  type="button"
                  onClick={() => openBookModal(alt)}
                  className="w-full text-left px-3 py-2 rounded-lg bg-white border border-violet-200 text-xs hover:bg-violet-100 transition flex justify-between"
                >
                  <span className="font-semibold text-slate-900">{alt.name}</span>
                  <span className="text-violet-700">Cap {alt.capacity} → Switch</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleBook} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                required
                value={bookingForm.booking_date}
                onChange={(e) => setBookingForm({ ...bookingForm, booking_date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time</label>
              <input
                type="time"
                required
                value={bookingForm.start_time}
                onChange={(e) => setBookingForm({ ...bookingForm, start_time: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">End Time</label>
              <input
                type="time"
                required
                value={bookingForm.end_time}
                onChange={(e) => setBookingForm({ ...bookingForm, end_time: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Participants</label>
            <input
              type="number"
              min="1"
              required
              value={bookingForm.participants}
              onChange={(e) => setBookingForm({ ...bookingForm, participants: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Booking Purpose</label>
            <input
              type="text"
              required
              placeholder="e.g., AI Workshop, Project Review, Practical Session"
              value={bookingForm.purpose}
              onChange={(e) => setBookingForm({ ...bookingForm, purpose: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSelectedResource(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? 'Checking CSP...' : 'Submit Booking'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Admin Add Resource Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add New Campus Resource">
        <form onSubmit={handleAddResource} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              placeholder="Code (e.g. LAB-305)"
              value={newRes.resource_code}
              onChange={(e) => setNewRes({ ...newRes, resource_code: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              required
              placeholder="Resource Name"
              value={newRes.name}
              onChange={(e) => setNewRes({ ...newRes, name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select
              value={newRes.category}
              onChange={(e) => setNewRes({ ...newRes, category: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            >
              {meta.categories.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select
              value={newRes.building_id}
              onChange={(e) => setNewRes({ ...newRes, building_id: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            >
              {meta.buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input
              type="number"
              placeholder="Capacity"
              value={newRes.capacity}
              onChange={(e) => setNewRes({ ...newRes, capacity: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="time"
              value={newRes.operating_start}
              onChange={(e) => setNewRes({ ...newRes, operating_start: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="time"
              value={newRes.operating_end}
              onChange={(e) => setNewRes({ ...newRes, operating_end: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Description"
            value={newRes.description}
            onChange={(e) => setNewRes({ ...newRes, description: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-xl border text-sm">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold">Create Resource</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
