import React, { useState, useEffect } from 'react';
import {
  FlaskConical,
  Bot,
  Search,
  Route,
  ShieldCheck,
  GitBranch,
  Database,
  Brain,
  Percent,
  TreeDeciduous,
  Play,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { api } from '../services/api';

const MODULES = [
  { id: 1, num: 'I', title: 'Intelligent Agent', icon: Bot, subtitle: 'PEAS Architecture' },
  { id: 2, num: 'II', title: 'Uninformed Search', icon: Search, subtitle: 'BFS Algorithm' },
  { id: 3, num: 'III', title: 'Informed Search', icon: Route, subtitle: 'A* Search' },
  { id: 4, num: 'IV', title: 'Optimal Decisions', icon: ShieldCheck, subtitle: 'CSP Backtracking' },
  { id: 5, num: 'V', title: 'Inferences', icon: GitBranch, subtitle: 'Forward Chaining' },
  { id: 6, num: 'VI', title: 'Knowledge Base', icon: Database, subtitle: 'Facts & Frames' },
  { id: 7, num: 'VII', title: 'State Space Planning', icon: Brain, subtitle: 'STRIPS Plan' },
  { id: 8, num: 'VIII', title: 'Uncertainty in AI', icon: Percent, subtitle: 'Bayesian Prob.' },
  { id: 9, num: 'IX', title: 'Learning Agents', icon: TreeDeciduous, subtitle: 'Decision Tree' },
];

export function AILaboratoryPage() {
  const [active, setActive] = useState(1);
  const [output, setOutput] = useState({});
  const [loading, setLoading] = useState(false);

  // Module-specific interactive inputs
  const [bfsInput, setBfsInput] = useState({ targetCategory: 'Computer Laboratory', minCapacity: 25, requiredFacility: 'Projector' });
  const [astarInput, setAstarInput] = useState({ preferredBuilding: 'Engineering Block', targetCategory: 'Seminar Hall', participants: 80, requiredFacilities: ['Projector'] });
  const [cspInput, setCspInput] = useState({ category: 'Computer Laboratory', participants: 35, booking_date: new Date().toISOString().split('T')[0], start_time: '10:00', end_time: '12:00' });
  const [infInput, setInfInput] = useState({ participants: 120, needsComputers: false, needsProjector: true, purpose: 'workshop', selectedResourceUnavailable: true });
  const [planInput, setPlanInput] = useState({ requestText: 'I need a seminar hall for a workshop with 80 students, a projector, and a computer laboratory for the practical session.' });
  const [bayesInput, setBayesInput] = useState({ purpose: 'workshop', participants: 60, targetFacility: 'Projector' });
  const [dtInput, setDtInput] = useState({ purpose_type: 'practical', participants: 30, needs_computers: 'yes', needs_projector: 'yes' });
  const [newSample, setNewSample] = useState({ purpose_type: 'workshop', participants: 80, needs_computers: 'no', needs_projector: 'yes', recommended_category: 'Seminar Hall' });

  const runModule = async (modId) => {
    setLoading(true);
    try {
      let data;
      if (modId === 1) data = await api.getAgentInfo();
      else if (modId === 2) data = await api.runBFS(bfsInput);
      else if (modId === 3) data = await api.runAStar(astarInput);
      else if (modId === 4) data = await api.runCSP(cspInput);
      else if (modId === 5) data = await api.runInference(infInput);
      else if (modId === 6) data = await api.getKnowledgeBase();
      else if (modId === 7) data = await api.runPlanning(planInput);
      else if (modId === 8) data = await api.runBayesian(bayesInput);
      else if (modId === 9) data = await api.runDecisionTree(dtInput);
      setOutput((prev) => ({ ...prev, [modId]: data }));
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!output[active]) runModule(active);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const handleAddSample = async () => {
    setLoading(true);
    try {
      const data = await api.addLearningSample(newSample);
      setOutput((prev) => ({ ...prev, 9: data }));
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderTree = (node, level = 0) => {
    if (!node) return null;
    if (node.type === 'leaf') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
          → Predict: {node.label} ({node.confidence}%, n={node.samples})
        </span>
      );
    }
    return (
      <div className={`${level > 0 ? 'ml-5 border-l-2 border-blue-200 pl-3' : ''} space-y-2 mt-1.5`}>
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-xs font-bold">
          Split: {node.feature} (IG: {node.gain}, n={node.samples})
        </div>
        <div className="space-y-1.5">
          {Object.entries(node.branches || {}).map(([val, child]) => (
            <div key={val} className="text-xs">
              <span className="font-semibold text-violet-700 mr-2">if {val}:</span>
              {renderTree(child, level + 1)}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const currentData = output[active];
  const currentMeta = MODULES.find((m) => m.id === active);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
          <FlaskConical className="w-7 h-7 text-violet-600" />
          AI Laboratory — All Nine FAI Modules (I–IX)
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Interactive live demonstrations powered by real local JavaScript algorithms and your SQLite database — designed for academic evaluation & presentations.
        </p>
      </div>

      {/* 9-Module Selector Tabs */}
      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
        {MODULES.map((m) => (
          <button
            key={m.id}
            onClick={() => setActive(m.id)}
            className={`p-2.5 rounded-2xl border text-left transition ${
              active === m.id
                ? 'bg-gradient-to-br from-blue-600 to-violet-600 text-white border-transparent shadow-md'
                : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className={`text-[10px] font-extrabold ${active === m.id ? 'text-blue-100' : 'text-violet-600'}`}>
                MOD {m.num}
              </span>
              <m.icon className="w-3.5 h-3.5 opacity-80" />
            </div>
            <p className="text-[11px] font-bold leading-tight truncate">{m.subtitle}</p>
          </button>
        ))}
      </div>

      {/* Active Module Workspace */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-violet-600">
              Module {currentMeta.num}
            </p>
            <h2 className="text-lg font-extrabold text-slate-900">
              {currentMeta.title} — {currentMeta.subtitle}
            </h2>
          </div>
          <button
            onClick={() => runModule(active)}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-60 transition"
          >
            <Play className="w-3.5 h-3.5" />
            {loading ? 'Running...' : 'Run Live Demo'}
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* MODULE I */}
          {active === 1 && currentData && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                <strong>Goal:</strong> {currentData.goal}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { title: 'Performance Measures (P)', items: currentData.peas.performanceMeasure, color: 'bg-blue-50 border-blue-200 text-blue-900' },
                  { title: 'Environment (E)', items: currentData.peas.environment, color: 'bg-violet-50 border-violet-200 text-violet-900' },
                  { title: 'Actuators / Actions (A)', items: currentData.peas.actuators, color: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
                  { title: 'Sensors / Inputs (S)', items: currentData.peas.sensors, color: 'bg-amber-50 border-amber-200 text-amber-900' },
                ].map((box) => (
                  <div key={box.title} className={`p-4 rounded-2xl border ${box.color}`}>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider mb-2">{box.title}</h4>
                    <ul className="space-y-1 text-xs">
                      {box.items.map((it) => <li key={it}>• {it}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {Object.entries(currentData.liveMetrics || {}).slice(0, 4).map(([k, v]) => (
                  <div key={k} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                    <p className="text-lg font-extrabold text-slate-900">{v}</p>
                    <p className="text-[10px] font-semibold uppercase text-slate-500">{k.replace(/([A-Z])/g, ' $1')}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODULE II: BFS */}
          {active === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <select value={bfsInput.targetCategory} onChange={(e) => setBfsInput({ ...bfsInput, targetCategory: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-xs">
                  <option>Computer Laboratory</option>
                  <option>Seminar Hall</option>
                  <option>Classroom</option>
                  <option>Meeting Room</option>
                </select>
                <input type="number" value={bfsInput.minCapacity} onChange={(e) => setBfsInput({ ...bfsInput, minCapacity: Number(e.target.value) })} className="px-3 py-2 rounded-xl border bg-white text-xs" placeholder="Min capacity" />
                <select value={bfsInput.requiredFacility} onChange={(e) => setBfsInput({ ...bfsInput, requiredFacility: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-xs">
                  <option>Projector</option>
                  <option>Computers</option>
                  <option>Wi-Fi</option>
                  <option>None</option>
                </select>
              </div>
              {currentData && (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 font-medium">
                    {currentData.explanation}
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="font-bold text-slate-700">Optimal Search Path:</span>
                    {(currentData.searchPath || []).map((node, i) => (
                      <span key={i} className="px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-800 font-semibold">
                        {node}
                      </span>
                    ))}
                  </div>
                  <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-xl divide-y text-xs">
                    {(currentData.exploredStates || []).slice(0, 20).map((s) => (
                      <div key={s.step} className={`px-3 py-2 flex justify-between ${s.isGoal ? 'bg-emerald-50 font-bold text-emerald-800' : ''}`}>
                        <span>Step {s.step}: {s.label}</span>
                        <span className="text-slate-500">Depth {s.depth} {s.isGoal ? '★ GOAL' : ''}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODULE III: A* */}
          {active === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <select value={astarInput.preferredBuilding} onChange={(e) => setAstarInput({ ...astarInput, preferredBuilding: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-xs">
                  <option>Engineering Block</option>
                  <option>Innovation Center</option>
                  <option>Central Library</option>
                  <option>Science Block</option>
                </select>
                <select value={astarInput.targetCategory} onChange={(e) => setAstarInput({ ...astarInput, targetCategory: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-xs">
                  <option>Seminar Hall</option>
                  <option>Computer Laboratory</option>
                  <option>Classroom</option>
                  <option>Any</option>
                </select>
                <input type="number" value={astarInput.participants} onChange={(e) => setAstarInput({ ...astarInput, participants: Number(e.target.value) })} className="px-3 py-2 rounded-xl border bg-white text-xs" />
              </div>
              {currentData && (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
                    <p className="font-bold">{currentData.explanation}</p>
                    <p className="mt-1 opacity-80">f(n) = g(n) + h(n) | {currentData.pathCostFormula}</p>
                  </div>
                  <table className="w-full text-xs border border-slate-200 rounded-xl overflow-hidden">
                    <thead className="bg-slate-50 text-slate-500 uppercase">
                      <tr>
                        <th className="p-2.5 text-left">Resource</th>
                        <th className="p-2.5 text-left">Building</th>
                        <th className="p-2.5 text-right">g(n)</th>
                        <th className="p-2.5 text-right">h(n)</th>
                        <th className="p-2.5 text-right">f(n)</th>
                        <th className="p-2.5 text-right">Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {(currentData.topCandidates || []).map((c, idx) => (
                        <tr key={c.id} className={idx === 0 ? 'bg-emerald-50 font-bold' : ''}>
                          <td className="p-2.5">{c.name}</td>
                          <td className="p-2.5">{c.building_name}</td>
                          <td className="p-2.5 text-right">{c.g}</td>
                          <td className="p-2.5 text-right">{c.h}</td>
                          <td className="p-2.5 text-right">{c.f}</td>
                          <td className="p-2.5 text-right text-blue-700">{c.suitabilityScore}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* MODULE IV: CSP */}
          {active === 4 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <select value={cspInput.category} onChange={(e) => setCspInput({ ...cspInput, category: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-xs">
                  <option>Computer Laboratory</option>
                  <option>Seminar Hall</option>
                  <option>Classroom</option>
                  <option>Any</option>
                </select>
                <input type="number" value={cspInput.participants} onChange={(e) => setCspInput({ ...cspInput, participants: Number(e.target.value) })} className="px-3 py-2 rounded-xl border bg-white text-xs" />
                <input type="time" value={cspInput.start_time} onChange={(e) => setCspInput({ ...cspInput, start_time: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-xs" />
                <input type="time" value={cspInput.end_time} onChange={(e) => setCspInput({ ...cspInput, end_time: e.target.value })} className="px-3 py-2 rounded-xl border bg-white text-xs" />
              </div>
              {currentData && (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-semibold">
                    {currentData.explanation}
                  </div>
                  <div className="space-y-2">
                    {(currentData.attempts || []).slice(0, 5).map((a) => (
                      <div key={a.attempt} className="p-3 rounded-xl border border-slate-200 text-xs flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900">Attempt {a.attempt}: {a.resourceName} ({a.resourceCode})</p>
                          {a.violations.length > 0 && (
                            <p className="text-rose-600 mt-0.5">{a.violations.join('; ')}</p>
                          )}
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold ${a.decision === 'ASSIGNED' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                          {a.decision === 'ASSIGNED' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                          {a.decision}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODULE V: Forward Chaining */}
          {active === 5 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                <input type="number" value={infInput.participants} onChange={(e) => setInfInput({ ...infInput, participants: Number(e.target.value) })} className="px-3 py-2 rounded-xl border bg-white" placeholder="Participants" />
                <input value={infInput.purpose} onChange={(e) => setInfInput({ ...infInput, purpose: e.target.value })} className="px-3 py-2 rounded-xl border bg-white" placeholder="Purpose" />
                <label className="flex items-center gap-2 font-semibold">
                  <input type="checkbox" checked={infInput.needsComputers} onChange={(e) => setInfInput({ ...infInput, needsComputers: e.target.checked })} /> Computers
                </label>
                <label className="flex items-center gap-2 font-semibold">
                  <input type="checkbox" checked={infInput.selectedResourceUnavailable} onChange={(e) => setInfInput({ ...infInput, selectedResourceUnavailable: e.target.checked })} /> Selected Booked
                </label>
              </div>
              {currentData && (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-violet-50 border border-violet-200 text-xs text-violet-900 font-semibold">
                    {currentData.explanation}
                  </div>
                  <div className="space-y-2">
                    {(currentData.rulesTriggered || []).map((r) => (
                      <div key={r.ruleId} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                        <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-bold mr-2">{r.ruleId}</span>
                        <span className="font-bold text-slate-900">{r.name}</span>
                        <p className="text-slate-600 mt-1">{r.description}</p>
                        <p className="text-emerald-700 font-semibold mt-0.5">⇒ {r.conclusion}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODULE VI: KB */}
          {active === 6 && currentData && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600">
                Showing <strong>{currentData.totalEntries}</strong> structured Subject–Predicate–Object triples and live resource frames from SQLite.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-72 overflow-y-auto custom-scrollbar">
                {(currentData.frames || []).slice(0, 6).map((f) => (
                  <div key={f.frame} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono">
                    <p className="font-bold text-blue-700 mb-1">FRAME: {f.frame}</p>
                    <p>Name: {f.slots.Name}</p>
                    <p>Category: {f.slots.Category}</p>
                    <p>Capacity: {f.slots.Capacity}</p>
                    <p>Facilities: {f.slots.Facilities.join(', ')}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODULE VII: Planning */}
          {active === 7 && (
            <div className="space-y-4">
              <textarea
                rows={2}
                value={planInput.requestText}
                onChange={(e) => setPlanInput({ requestText: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-300 text-xs"
              />
              {currentData && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 font-semibold">
                    {currentData.explanation}
                  </div>
                  <div className="space-y-2">
                    {(currentData.actions || []).map((a) => (
                      <div key={a.step} className="p-3 rounded-xl border border-slate-200 text-xs">
                        <p className="font-bold text-slate-900">Step {a.step}: {a.action}</p>
                        <p className="text-slate-600 mt-0.5">{a.stateAfter}</p>
                      </div>
                    ))}
                  </div>
                  {(currentData.finalPlan || []).length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      {currentData.finalPlan.map((p) => (
                        <div key={p.phase} className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                          <p className="font-bold text-emerald-800">{p.phase}</p>
                          <p className="text-slate-900 font-semibold mt-1">{p.resource.name}</p>
                          <p className="text-slate-600">{p.recommendedSlot} • {p.note}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* MODULE VIII: Bayesian */}
          {active === 8 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                <select value={bayesInput.purpose} onChange={(e) => setBayesInput({ ...bayesInput, purpose: e.target.value })} className="px-3 py-2 rounded-xl border bg-white">
                  <option value="workshop">Workshop</option>
                  <option value="seminar">Seminar</option>
                  <option value="practical">Practical / Lab</option>
                  <option value="lecture">Lecture</option>
                  <option value="meeting">Meeting</option>
                  <option value="study">Study / Revision</option>
                </select>
                <input type="number" value={bayesInput.participants} onChange={(e) => setBayesInput({ ...bayesInput, participants: Number(e.target.value) })} className="px-3 py-2 rounded-xl border bg-white" />
                <select value={bayesInput.targetFacility} onChange={(e) => setBayesInput({ ...bayesInput, targetFacility: e.target.value })} className="px-3 py-2 rounded-xl border bg-white">
                  <option>Projector</option>
                  <option>Computers</option>
                  <option>Audio System</option>
                  <option>Video Conferencing</option>
                </select>
              </div>
              {currentData && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="p-3 rounded-xl bg-slate-50 border">
                      <p className="text-lg font-extrabold text-slate-900">{currentData.priorProbability}</p>
                      <p className="text-[10px] font-bold uppercase text-slate-500">Prior P(H)</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border">
                      <p className="text-lg font-extrabold text-slate-900">{currentData.conditionalProbability}</p>
                      <p className="text-[10px] font-bold uppercase text-slate-500">Likelihood P(E|H)</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border">
                      <p className="text-lg font-extrabold text-slate-900">{currentData.marginalEvidenceProbability}</p>
                      <p className="text-[10px] font-bold uppercase text-slate-500">Evidence P(E)</p>
                    </div>
                    <div className="p-3 rounded-xl bg-violet-50 border border-violet-200">
                      <p className="text-lg font-extrabold text-violet-700">{currentData.posteriorPercent}%</p>
                      <p className="text-[10px] font-bold uppercase text-violet-600">Posterior P(H|E)</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 italic">{currentData.disclaimer}</p>
                </div>
              )}
            </div>
          )}

          {/* MODULE IX: Decision Tree */}
          {active === 9 && currentData && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="p-3 rounded-xl bg-slate-50 border">
                  <p className="text-lg font-extrabold text-slate-900">{currentData.datasetSize}</p>
                  <p className="text-[10px] font-bold uppercase text-slate-500">Training Rows</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border">
                  <p className="text-lg font-extrabold text-slate-900">{currentData.rootEntropy}</p>
                  <p className="text-[10px] font-bold uppercase text-slate-500">Root Entropy</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <p className="text-lg font-extrabold text-emerald-700">{currentData.trainingAccuracy}%</p>
                  <p className="text-[10px] font-bold uppercase text-emerald-600">Train Accuracy</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                  <p className="text-sm font-extrabold text-blue-700">{currentData.prediction?.predictedCategory}</p>
                  <p className="text-[10px] font-bold uppercase text-blue-600">Predicted Category</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 overflow-x-auto">
                <p className="text-xs font-bold text-slate-700 mb-2">Live ID3 Decision Tree Structure:</p>
                {renderTree(currentData.tree)}
              </div>

              <div className="p-4 rounded-2xl bg-violet-50/60 border border-violet-200 space-y-2">
                <p className="text-xs font-bold text-violet-800">Add New Feedback Sample & Retrain Tree:</p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                  <select value={newSample.purpose_type} onChange={(e) => setNewSample({ ...newSample, purpose_type: e.target.value })} className="px-2.5 py-1.5 rounded-lg border bg-white">
                    <option value="workshop">workshop</option>
                    <option value="practical">practical</option>
                    <option value="lecture">lecture</option>
                    <option value="meeting">meeting</option>
                  </select>
                  <input type="number" value={newSample.participants} onChange={(e) => setNewSample({ ...newSample, participants: Number(e.target.value) })} className="px-2.5 py-1.5 rounded-lg border bg-white" />
                  <select value={newSample.needs_computers} onChange={(e) => setNewSample({ ...newSample, needs_computers: e.target.value })} className="px-2.5 py-1.5 rounded-lg border bg-white">
                    <option value="no">PCs: no</option>
                    <option value="yes">PCs: yes</option>
                  </select>
                  <select value={newSample.recommended_category} onChange={(e) => setNewSample({ ...newSample, recommended_category: e.target.value })} className="px-2.5 py-1.5 rounded-lg border bg-white">
                    <option>Seminar Hall</option>
                    <option>Computer Laboratory</option>
                    <option>Classroom</option>
                    <option>Meeting Room</option>
                  </select>
                  <button onClick={handleAddSample} className="px-3 py-1.5 rounded-lg bg-violet-600 text-white font-bold hover:bg-violet-700">
                    Add & Retrain
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
