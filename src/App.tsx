import { useMemo, useState } from 'react';
import { Header, type View } from './components/Header';
import { Discover } from './components/Discover';
import { Hostels } from './components/Hostels';
import { PostInsight } from './components/PostInsight';
import { Vendors } from './components/Vendors';
import { useStore } from './useStore';
import { CAMPUSES } from './data';

function App() {
  const store = useStore();
  const [view, setView] = useState<View>('discover');

  const pendingCount = useMemo(
    () => store.posts.filter((p) => p.campusId === store.campusId && p.pending).length,
    [store.posts, store.campusId]
  );

  const campus = CAMPUSES.find((c) => c.id === store.campusId)!;

  return (
    <div className="min-h-screen">
      <Header
        campusId={store.campusId}
        onCampus={store.setCampus}
        verified={store.verified}
        onVerified={store.setVerified}
        view={view}
        onView={setView}
        pendingCount={pendingCount}
      />

      <main>
        {view === 'discover' && <Discover store={store} />}
        {view === 'hostels' && <Hostels store={store} />}
        {view === 'post' && <PostInsight store={store} />}
        {view === 'vendors' && <Vendors />}
      </main>

      <footer className="mt-10 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center">
          <div>
            <p className="font-display font-extrabold">
              Uni<span className="text-brand-600">-Local</span>
            </p>
            <p className="text-xs text-ink-400">
              Student Guide Beyond Campus · {campus.name}, {campus.city} · demo data, saved in your browser
            </p>
          </div>
          <button onClick={store.resetDemo} className="btn-ghost text-xs">
            Reset demo data
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;
