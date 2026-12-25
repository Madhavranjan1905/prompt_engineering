import { useState } from 'react';
import { GraduationCap, MapPin } from 'lucide-react';
import type { Campus } from '../types';

export function Header({
  campuses,
  campusId,
  onCampus,
  verified,
  onVerified,
  view,
  onView,
  pendingCount,
}: {
  campuses: Campus[];
  campusId: string;
  onCampus: (c: string) => void;
  verified: boolean;
  onVerified: (v: boolean) => void;
  view: View;
  onView: (v: View) => void;
  pendingCount: number;
}) {
  const [open, setOpen] = useState(false);
  const campus = campuses.find((c) => c.id === campusId) ?? campuses[0];

  const tabs: { id: View; label: string }[] = [
    { id: 'discover', label: 'Discover' },
    { id: 'hostels', label: 'Hostels & PGs' },
    { id: 'post', label: 'Post Insight' },
    { id: 'vendors', label: 'For Vendors & PGs' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between gap-3">
          <button onClick={() => onView('discover')} className="flex items-center gap-2.5 text-left">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-lav-500 text-white shadow-lg shadow-brand-500/30">
              <GraduationCap size={22} />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-lg font-extrabold tracking-tight">
                Uni<span className="text-brand-600">-Local</span>
              </span>
              <span className="hidden text-[11px] font-semibold text-ink-400 sm:block">
                Student Guide Beyond Campus
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2">
            {campus && (
              <div className="relative">
                <button
                  onClick={() => setOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-left transition hover:border-brand-400"
                >
                  <MapPin size={16} className="text-brand-600" />
                  <span className="leading-tight">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-ink-400">
                      Campus zone
                    </span>
                    <span className="block text-sm font-bold">{campus.name}</span>
                  </span>
                  <span className="text-xs text-ink-400">▾</span>
                </button>
                {open && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                    <div className="absolute right-0 z-50 mt-2 w-72 animate-popIn overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-pop">
                      {campuses.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => {
                            onCampus(c.id);
                            setOpen(false);
                          }}
                          className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-brand-50 ${
                            c.id === campusId ? 'bg-brand-50/70' : ''
                          }`}
                        >
                          <MapPin size={16} className={c.id === campusId ? 'mt-0.5 text-brand-600' : 'mt-0.5 text-ink-400'} />
                          <span>
                            <span className="flex items-center gap-2 text-sm font-bold">
                              {c.name}
                              <span className="chip bg-slate-100 text-ink-500">{c.city}</span>
                            </span>
                            <span className="mt-0.5 block text-xs text-ink-400">{c.blurb}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            <button
              onClick={() => onVerified(!verified)}
              className={`hidden items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition sm:flex ${
                verified
                  ? 'bg-mint-100 text-mint-600 ring-1 ring-mint-500/40'
                  : 'bg-slate-100 text-ink-500 hover:bg-slate-200'
              }`}
              title="Simulated .edu / college-ID verification — boosts peer-trust weight of your posts and votes"
            >
              <GraduationCap size={16} />
              {verified ? 'Student ID Verified' : 'Not Verified'}
              <span
                className={`relative h-4 w-7 rounded-full transition ${verified ? 'bg-mint-500' : 'bg-slate-300'}`}
              >
                <span
                  className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-all ${
                    verified ? 'left-3.5' : 'left-0.5'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        <nav className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => onView(t.id)}
              className={`pill ${
                view === t.id
                  ? 'bg-ink-900 text-white shadow'
                  : 'text-ink-500 hover:bg-slate-100 hover:text-ink-900'
              }`}
            >
              {t.label}
              {t.id === 'discover' && pendingCount > 0 && (
                <span className="ml-1.5 rounded-full bg-amber2-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  {pendingCount} pending
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}

export type View = 'discover' | 'hostels' | 'post' | 'vendors';
