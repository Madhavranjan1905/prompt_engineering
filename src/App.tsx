import { useMemo, useState } from 'react';
import { Header, type View } from './components/Header';
import { Discover } from './components/Discover';
import { Hostels } from './components/Hostels';
import { PostInsight } from './components/PostInsight';
import { Vendors } from './components/Vendors';
import { AuthBar } from './components/AuthBar';
import { Zones } from './components/Zones';
import { useStore } from './useStore';

function App() {
  const store = useStore();
  const [view, setView] = useState<View>('discover');

  const pendingCount = useMemo(
    () => store.posts.filter((p) => p.campusId === store.campusId && p.pending).length,
    [store.posts, store.campusId]
  );

  const campus = store.campuses.find((c) => c.id === store.campusId) ?? store.campuses[0];

  return (
    <div className="min-h-screen">
      <Header
        campuses={store.campuses}
        campusId={store.campusId}
        onCampus={store.setCampusId}
        verified={store.verified}
        onVerified={store.setVerified}
        view={view}
        onView={setView}
        pendingCount={pendingCount}
      />

      <AuthBar store={store} />

      {store.error && (
        <div className="mx-auto mt-4 max-w-7xl px-4">
          <div className="rounded-2xl border border-rose2-500/40 bg-rose2-100 p-4 text-sm font-semibold text-rose2-500">
            Something went wrong: {store.error}
          </div>
        </div>
      )}

      <main>
        {store.loading ? (
          <div className="mx-auto max-w-7xl px-4 py-20 text-center text-sm font-semibold text-ink-400">
            Loading campus guide…
          </div>
        ) : (
          <>
            {view === 'discover' && <><Discover store={store} /><Zones store={store} /></>}
            {view === 'hostels' && <Hostels store={store} />}
            {view === 'post' && <PostInsight store={store} />}
            {view === 'vendors' && <Vendors store={store} />}
          </>
        )}
      </main>

      <footer className="mt-10 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center">
          <div>
            <p className="font-display font-extrabold">
              Uni<span className="text-brand-600">-Local</span>
            </p>
            <p className="text-xs text-ink-400">
              Student Guide Beyond Campus{campus ? ` · ${campus.name}, ${campus.city}` : ''} · live community data
            </p>
          </div>
          <button onClick={store.refresh} className="btn-ghost text-xs">
            Refresh data
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;
