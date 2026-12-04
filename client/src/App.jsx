import { ShieldCheck } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900">CampusPulse</h1>
            <p className="text-xs font-mono text-slate-500">PHASE 0 • READY</p>
          </div>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          React, Vite, and Tailwind CSS v3 scaffold initialized cleanly. Ready for Phase 1
          (Database Models &amp; Seed Data).
        </p>
      </div>
    </div>
  );
}
