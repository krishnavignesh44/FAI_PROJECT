import React, { useState } from 'react';
import { Bot, Sparkles, CheckCircle2, ArrowRight, Cpu, ShieldCheck, CalendarPlus } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function AIAgentPage() {
  const { refreshUnread } = useAuth();
  const [form, setForm] = useState({
    purpose: 'AI Workshop & Project Briefing',
    participants: 60,
    preferredBuilding: 'Engineering Block',
    bookingDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '12:00',
    needsComputers: false,
    needsProjector: 'auto', // auto lets Bayesian estimator decide!
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [bookStatus, setBookStatus] = useState('');

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    setBookStatus('');
    try {
      const payload = {
        ...form,
        participants: Number(form.participants),
        needsProjector:
          form.needsProjector === 'auto' ? undefined : form.needsProjector === 'yes',
      };
      const data = await api.recommend(payload);
      setResult(data);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const quickBook = async (resource) => {
    try {
      const res = await api.createBooking({
        resource_id: resource.id,
        booking_date: form.bookingDate,
        start_time: form.startTime,
        end_time: form.endTime,
        purpose: form.purpose,
        participants: Number(form.participants),
        ai_recommended: 1,
      });
      setBookStatus(res.message);
      await refreshUnread();
    } catch (err) {
      setBookStatus(`Error: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
          <Bot className="w-7 h-7 text-blue-600" />
          AI Intelligent Resource Agent
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Enter your requirements and watch the unified agent combine Bayesian Inference, Forward Chaining, BFS, A* Search, CSP Backtracking, and Decision Tree Learning in real time.
        </p>
      </div>

      {/* Input Form */}
      <form onSubmit={handleAnalyze} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Booking Purpose / Event</label>
            <input
              type="text"
              required
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Participants</label>
            <input
              type="number"
              min="1"
              required
              value={form.participants}
              onChange={(e) => setForm({ ...form, participants: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Building</label>
            <select
              value={form.preferredBuilding}
              onChange={(e) => setForm({ ...form, preferredBuilding: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            >
              <option>Engineering Block</option>
              <option>Innovation Center</option>
              <option>Central Library</option>
              <option>Science Block</option>
              <option>Sports Complex</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
            <input
              type="date"
              value={form.bookingDate}
              onChange={(e) => setForm({ ...form, bookingDate: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time</label>
            <input
              type="time"
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">End Time</label>
            <input
              type="time"
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-5">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.needsComputers}
                onChange={(e) => setForm({ ...form, needsComputers: e.target.checked })}
                className="w-4 h-4 rounded accent-blue-600"
              />
              Computers / Lab PCs Required
            </label>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <span>Projector:</span>
              <select
                value={form.needsProjector}
                onChange={(e) => setForm({ ...form, needsProjector: e.target.value })}
                className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs"
              >
                <option value="auto">Uncertain (Let Bayes Estimate)</option>
                <option value="yes">Required</option>
                <option value="no">Not Needed</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-bold shadow-md hover:opacity-95 disabled:opacity-60 transition"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Agent Thinking...' : 'Run AI Recommendation Agent'}
          </button>
        </div>
      </form>

      {/* Result */}
      {result && (
        <div className="space-y-6 animate-fade-in">
          {bookStatus && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              {bookStatus}
            </div>
          )}

          {result.recommendation && (
            <div className="bg-gradient-to-br from-blue-600 to-violet-700 rounded-3xl p-6 text-white shadow-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-white/20">
                  OPTIMAL AI RECOMMENDATION • {result.recommendation.suitabilityScore}% MATCH
                </span>
                <h2 className="text-2xl font-extrabold">
                  {result.recommendation.resource.name} ({result.recommendation.resource.resource_code})
                </h2>
                <p className="text-sm text-blue-100 max-w-2xl">{result.recommendation.reason}</p>
                <div className="flex flex-wrap gap-3 text-xs pt-1 text-blue-50">
                  <span>Building: <strong>{result.recommendation.resource.building_name}</strong></span>
                  <span>• Category: <strong>{result.recommendation.resource.category}</strong></span>
                  <span>• Capacity: <strong>{result.recommendation.resource.capacity}</strong></span>
                  <span>• Slot: <strong>{result.recommendation.bookingSuggestion}</strong></span>
                </div>
              </div>
              <button
                onClick={() => quickBook(result.recommendation.resource)}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-blue-700 text-sm font-bold shadow hover:bg-blue-50 transition"
              >
                <CalendarPlus className="w-4 h-4" />
                One-Click Reserve
              </button>
            </div>
          )}

          {/* Reasoning Pipeline Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-violet-600">Module VIII • Bayesian</p>
              <p className="text-sm font-bold text-slate-900 mt-1">Projector Probability</p>
              <p className="text-2xl font-extrabold text-violet-600 mt-1">
                {result.reasoningPipeline.module8_bayesian.projectorPosteriorPercent}%
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {result.reasoningPipeline.module8_bayesian.recommendation}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600">Module V • Forward Chaining</p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                Inferred: {result.reasoningPipeline.module5_inference.inferredCategory}
              </p>
              <ul className="mt-2 space-y-1 text-xs text-slate-600">
                {result.reasoningPipeline.module5_inference.rulesTriggered.slice(0, 3).map((r) => (
                  <li key={r.ruleId}>• <strong>{r.ruleId}:</strong> {r.conclusion}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Module III & II • Search</p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                A* Goal: {result.reasoningPipeline.module3_astar.goalNode}
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Best Cost: g={result.reasoningPipeline.module3_astar.bestCost?.g}, h={result.reasoningPipeline.module3_astar.bestCost?.h}, f={result.reasoningPipeline.module3_astar.bestCost?.f}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                BFS explored {result.reasoningPipeline.module2_bfs.exploredNodes} nodes ({result.reasoningPipeline.module2_bfs.matchesFound} matches).
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs md:col-span-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Module IV • CSP Conflict Check
              </p>
              <p className="text-xs text-slate-700 mt-1 font-medium">
                {result.reasoningPipeline.module4_csp.explanation}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {result.reasoningPipeline.module4_csp.attempts.map((a) => (
                  <span
                    key={a.attempt}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                      a.decision === 'ASSIGNED'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {a.resourceCode}: {a.decision}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-600 flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5" /> Module IX • Decision Tree
              </p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                Predicted: {result.reasoningPipeline.module9_dtree.predictedCategory}
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Confidence: {result.reasoningPipeline.module9_dtree.confidence}% • Model Train Accuracy: {result.reasoningPipeline.module9_dtree.trainingAccuracy}%
              </p>
            </div>
          </div>

          {/* Alternatives */}
          {result.alternatives?.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Alternative Compatible Resources</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {result.alternatives.map((alt) => (
                  <div key={alt.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{alt.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {alt.building_name} • Cap {alt.capacity} • f={alt.f}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                      {alt.suitabilityScore}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
