import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Bot,
  CalendarCheck,
  ShieldCheck,
  Search,
  GitBranch,
  Brain,
  Database,
  Route,
  Percent,
  TreeDeciduous,
  Building2,
  Monitor,
  Presentation,
  BookOpen,
  Trophy,
  Projector,
  Users,
  Coffee,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

const modules = [
  { num: 'I', title: 'Intelligent Agent', desc: 'PEAS architecture, environment, sensors & actuators', icon: Bot },
  { num: 'II', title: 'Uninformed Search', desc: 'BFS level-by-level resource state exploration', icon: Search },
  { num: 'III', title: 'Informed Search', desc: 'A* heuristic search with g(n) + h(n) ranking', icon: Route },
  { num: 'IV', title: 'Optimal Decisions', desc: 'CSP with backtracking for conflict-free allocation', icon: ShieldCheck },
  { num: 'V', title: 'Inferences', desc: 'Forward chaining IF-THEN production rules engine', icon: GitBranch },
  { num: 'VI', title: 'Knowledge Base', desc: 'Structured facts, frames, relations & policies', icon: Database },
  { num: 'VII', title: 'State Space Planning', desc: 'Multi-step STRIPS-style workshop booking plans', icon: Brain },
  { num: 'VIII', title: 'Uncertainty in AI', desc: 'Bayesian probability under incomplete inputs', icon: Percent },
  { num: 'IX', title: 'Learning Agents', desc: 'ID3 Decision Tree trained on booking history', icon: TreeDeciduous },
];

const categories = [
  { name: 'Classrooms', icon: Building2, color: 'text-blue-600 bg-blue-50' },
  { name: 'Computer Labs', icon: Monitor, color: 'text-violet-600 bg-violet-50' },
  { name: 'Seminar Halls', icon: Presentation, color: 'text-indigo-600 bg-indigo-50' },
  { name: 'Library Spaces', icon: BookOpen, color: 'text-emerald-600 bg-emerald-50' },
  { name: 'Sports Facilities', icon: Trophy, color: 'text-amber-600 bg-amber-50' },
  { name: 'Projectors & Kits', icon: Projector, color: 'text-cyan-600 bg-cyan-50' },
  { name: 'Meeting Rooms', icon: Users, color: 'text-rose-600 bg-rose-50' },
  { name: 'Study Pods', icon: Coffee, color: 'text-slate-700 bg-slate-100' },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-base font-extrabold tracking-tight text-slate-900 leading-none">
                CampusConnect <span className="text-blue-600">AI</span>
              </p>
              <p className="text-[10px] font-medium text-slate-500">Smart Campus Resource Manager</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-blue-600 transition"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-white pt-16 pb-20 lg:pt-24 lg:pb-24">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.12),transparent_60%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 relative text-center">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200 mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Foundations of Artificial Intelligence • Modules I–IX Implemented Locally
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto leading-[1.1]">
            Intelligent Campus Resource Management Powered by{' '}
            <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
              Real AI Algorithms
            </span>
          </h1>
          <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Discover, reserve, and optimize classrooms, labs, seminar halls, and equipment with an
            explainable AI agent powered by BFS, A* Search, CSP Backtracking, Forward Chaining,
            Knowledge Bases, State Space Planning, Bayesian Reasoning, and Decision Tree Learning.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold shadow-lg shadow-blue-600/20 hover:shadow-xl hover:from-blue-700 hover:to-blue-800 transition"
            >
              Launch CampusConnect AI
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-slate-800 font-semibold border border-slate-300 hover:border-blue-400 hover:text-blue-700 transition"
            >
              Live Demo Sign In
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-6 text-sm text-slate-600">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> 100% Local AI (No Paid APIs)
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Real SQLite Database (11 Tables)
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Interactive AI Laboratory (I–IX)
            </span>
          </div>
        </div>
      </section>

      {/* How the AI Agent Works */}
      <section className="py-16 bg-slate-50/70 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900">How the AI Agent Works</h2>
            <p className="mt-3 text-slate-600">
              Every booking request flows through an explainable perception-to-action pipeline.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Perceive Input', desc: 'Reads user goals, participant count, date/time, facilities, and live SQLite state.' },
              { step: '02', title: 'Infer & Estimate', desc: 'Forward Chaining fires rules while Bayes estimates unstated needs like projectors.' },
              { step: '03', title: 'Search & Solve', desc: 'BFS explores options, A* ranks optimal matches, and CSP eliminates schedule conflicts.' },
              { step: '04', title: 'Plan & Learn', desc: 'Generates multi-step workshop plans and retrains an ID3 Decision Tree from feedback.' },
            ].map((s) => (
              <div key={s.step} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <span className="inline-block text-xs font-extrabold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                  STEP {s.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* All 9 FAI Modules */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900">All Nine FAI Modules Demonstrated</h2>
            <p className="mt-3 text-slate-600">
              Every module from I to IX is implemented as a standalone, testable JavaScript module with live demos.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {modules.map((m) => (
              <div
                key={m.num}
                className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-blue-300 hover:shadow-md transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-50 to-violet-50 border border-blue-100 flex items-center justify-center text-blue-600">
                    <m.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-violet-600">
                      Module {m.num}
                    </p>
                    <h3 className="text-sm font-bold text-slate-900">{m.title}</h3>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-600">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-slate-50/70 border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl font-extrabold text-slate-900">Campus Resource Categories</h2>
            <p className="mt-2 text-slate-600">
              Unified discovery, scheduling, and utilization analytics across your entire campus.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {categories.map((c) => (
              <div
                key={c.name}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 flex flex-col items-center text-center shadow-xs hover:shadow-md transition"
              >
                <div className={`p-3 rounded-xl ${c.color}`}>
                  <c.icon className="w-6 h-6" />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900">{c.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-slate-900 text-slate-400 text-sm">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-semibold text-white">CampusConnect AI – Smart Campus Resource Manager</p>
          <p>B.Tech Foundations of Artificial Intelligence (Modules I–IX) • Local SQLite + React + Node.js</p>
        </div>
      </footer>
    </div>
  );
}
