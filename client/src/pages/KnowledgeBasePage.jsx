import React, { useEffect, useState, useCallback } from 'react';
import { Database, Search } from 'lucide-react';
import { api } from '../services/api';

export function KnowledgeBasePage() {
  const [search, setSearch] = useState('');
  const [entityType, setEntityType] = useState('all');
  const [data, setData] = useState(null);

  const load = useCallback(async () => {
    const res = await api.getKnowledgeBase({ search, entityType });
    setData(res);
  }, [search, entityType]);

  useEffect(() => {
    load();
  }, [load]);

  const badgeColor = (type) => {
    const map = {
      fact: 'bg-blue-100 text-blue-700',
      relation: 'bg-violet-100 text-violet-700',
      rule: 'bg-amber-100 text-amber-800',
      category: 'bg-emerald-100 text-emerald-700',
      policy: 'bg-rose-100 text-rose-700',
    };
    return map[type] || 'bg-slate-100 text-slate-700';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Database className="w-6 h-6 text-violet-600" />
          Campus Knowledge Base Explorer
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Module VI — Structured facts, building relations, categories, logical rules, and booking policies stored in SQLite.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search facts, rules, buildings, resources..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={entityType}
          onChange={(e) => setEntityType(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
        >
          <option value="all">All Types</option>
          <option value="fact">Facts</option>
          <option value="relation">Relations</option>
          <option value="rule">Rules</option>
          <option value="category">Categories</option>
          <option value="policy">Policies</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(data?.entries || []).map((k) => (
          <div key={k.id} className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs hover:shadow-md transition">
            <div className="flex items-center justify-between mb-2">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${badgeColor(k.entity_type)}`}>
                {k.entity_type}
              </span>
              <span className="text-[11px] font-semibold text-slate-400">Confidence: {(k.confidence * 100).toFixed(0)}%</span>
            </div>
            <p className="text-sm font-bold text-slate-900">
              {k.subject} <span className="text-violet-600 font-semibold mx-1">→ {k.predicate} →</span>{' '}
              <span className="text-blue-700">{k.object}</span>
            </p>
            {k.description && <p className="text-xs text-slate-500 mt-1.5">{k.description}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
