import React, { useEffect, useState } from 'react';
import { ShieldCheck, Users, Database, Plus, Trash2 } from 'lucide-react';
import { api } from '../services/api';

export function AdminPage() {
  const [users, setUsers] = useState([]);
  const [kbEntries, setKbEntries] = useState([]);
  const [newKB, setNewKB] = useState({ entity_type: 'fact', subject: '', predicate: '', object: '', description: '' });

  const load = async () => {
    try {
      const [uData, kbData] = await Promise.all([api.getUsers(), api.getKnowledgeBase()]);
      setUsers(uData.users);
      setKbEntries(kbData.entries);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const changeRole = async (id, role) => {
    await api.updateUserRole(id, role);
    load();
  };

  const addKB = async (e) => {
    e.preventDefault();
    await api.addKBEntry(newKB);
    setNewKB({ entity_type: 'fact', subject: '', predicate: '', object: '', description: '' });
    load();
  };

  const removeKB = async (id) => {
    await api.deleteKBEntry(id);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-violet-600" />
          Administrator Control Panel
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage user roles, campus knowledge base facts, and system governance.
        </p>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">Registered Users ({users.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Department</th>
                <th className="px-5 py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3 font-semibold text-slate-900">{u.name}</td>
                  <td className="px-5 py-3 text-xs text-slate-600">{u.email}</td>
                  <td className="px-5 py-3 text-xs text-slate-600">{u.department}</td>
                  <td className="px-5 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => changeRole(u.id, e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-semibold capitalize"
                    >
                      <option value="student">student</option>
                      <option value="faculty">faculty</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Knowledge Base Editor */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-violet-600" />
          <h2 className="text-sm font-bold text-slate-900">Manage Campus Knowledge Base ({kbEntries.length} triples)</h2>
        </div>

        <form onSubmit={addKB} className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
          <select
            value={newKB.entity_type}
            onChange={(e) => setNewKB({ ...newKB, entity_type: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          >
            <option value="fact">fact</option>
            <option value="relation">relation</option>
            <option value="rule">rule</option>
            <option value="category">category</option>
            <option value="policy">policy</option>
          </select>
          <input
            required
            placeholder="Subject"
            value={newKB.subject}
            onChange={(e) => setNewKB({ ...newKB, subject: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            required
            placeholder="Predicate"
            value={newKB.predicate}
            onChange={(e) => setNewKB({ ...newKB, predicate: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            required
            placeholder="Object"
            value={newKB.object}
            onChange={(e) => setNewKB({ ...newKB, object: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700"
          >
            <Plus className="w-3.5 h-3.5" /> Add Triple
          </button>
        </form>

        <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
          {kbEntries.map((k) => (
            <div key={k.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <span className="px-2 py-0.5 rounded bg-violet-50 text-violet-700 font-bold uppercase text-[10px] mr-2">
                  {k.entity_type}
                </span>
                <span className="font-bold text-slate-900">{k.subject}</span>
                <span className="mx-1.5 text-slate-400">→ {k.predicate} →</span>
                <span className="text-blue-700 font-medium">{k.object}</span>
              </div>
              <button onClick={() => removeKB(k.id)} className="text-slate-400 hover:text-rose-600 shrink-0">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
