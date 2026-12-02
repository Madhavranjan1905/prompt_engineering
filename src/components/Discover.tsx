import { useMemo, useState } from 'react';
import {
  ArrowDownWideNarrow,
  ChevronDown,
  IndianRupee,
  MapPin,
  MessageSquare,
  PlayCircle,
  Send,
  Search,
  TrendingUp,
} from 'lucide-react';
import { CATEGORIES, mediaGradient, gradientOf, type Category, type Post } from '../data';
import { AuthorLine, CategoryTag, CATEGORY_STYLES, PeerBadge, TrustButtons } from './ui';
import type { Store } from '../useStore';

type SortKey = 'verified' | 'upvoted' | 'newest' | 'budget';

const SORTS: { id: SortKey; label: string }[] = [
  { id: 'verified', label: 'Most Verified' },
  { id: 'upvoted', label: 'Highest Upvoted' },
  { id: 'newest', label: 'Newest' },
  { id: 'budget', label: 'Budget Friendly' },
];

const timeAgo = (ts: number) => {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
};

export function Discover({ store }: { store: Store }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [sort, setSort] = useState<SortKey>('verified');
  const [sortOpen, setSortOpen] = useState(false);
  const [hideOutdated, setHideOutdated] = useState(false);
  const [active, setActive] = useState<Post | null>(null);

  const campusPosts = useMemo(
    () => store.posts.filter((p) => p.campusId === store.campusId),
    [store.posts, store.campusId]
  );

  const filtered = useMemo(() => {
    let list = campusPosts.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (hideOutdated && p.outdated >= 5) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.zone.toLowerCase().includes(q) ||
        p.notes.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
    // verified-student boost: posts by verified authors (and your own verified status) rank up
    const trust = (p: Post) => (p.peerVerified ? 2 : 0) + (p.verifiedAuthor ? (store.verified ? 2 : 1) : 0);
    list = [...list].sort((a, b) => {
      switch (sort) {
        case 'verified':
          return trust(b) - trust(a) || b.upvotes - a.upvotes;
        case 'upvoted':
          return b.upvotes - a.upvotes;
        case 'newest':
          return b.createdAt - a.createdAt;
        case 'budget': {
          const num = (p: Post) => Number(p.price.replace(/[^0-9]/g, '')) || 999999;
          return num(a) - num(b);
        }
      }
    });
    return list;
  }, [campusPosts, category, query, sort, hideOutdated, store.verified]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Hero strip */}
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-lav-500 p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-20 right-32 h-44 w-44 rounded-full bg-white/10" />
        <h1 className="max-w-xl text-2xl font-extrabold leading-tight sm:text-3xl">
          Real intel from students who actually live here.
        </h1>
        <p className="mt-2 max-w-lg text-sm text-white/85">
          Peer-verified PGs, ₹ thalis, study spots and safe-walk routes around your campus — posted by
          students, checked by students.
        </p>
        <div className="relative mt-5 max-w-xl">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try 'PG under 10k', 'late night food', 'study room'…"
            className="w-full rounded-2xl border-0 bg-white py-3.5 pl-11 pr-4 text-sm text-ink-900 shadow-lg placeholder:text-ink-400 focus:outline-none focus:ring-4 focus:ring-white/30"
          />
        </div>
      </div>

      {/* Filter pills + sort */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {(['All', ...CATEGORIES] as const).map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`pill border ${
                category === c
                  ? 'border-transparent bg-ink-900 text-white'
                  : 'border-slate-200 bg-white text-ink-500 hover:border-brand-300 hover:text-brand-700'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setHideOutdated((v) => !v)}
            className={`pill border ${
              hideOutdated
                ? 'border-transparent bg-rose2-500 text-white'
                : 'border-slate-200 bg-white text-ink-500 hover:border-rose2-500 hover:text-rose2-500'
            }`}
            title="Hide posts flagged outdated by 5+ students"
          >
            Filter outdated
          </button>
          <div className="relative">
            <button
              onClick={() => setSortOpen((o) => !o)}
              className="pill flex items-center gap-2 border border-slate-200 bg-white text-ink-800 hover:border-brand-300"
            >
              <ArrowDownWideNarrow size={15} />
              {SORTS.find((s) => s.id === sort)!.label}
              <ChevronDown size={14} className="text-ink-400" />
            </button>
            {sortOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setSortOpen(false)} />
                <div className="absolute right-0 z-50 mt-2 w-48 animate-popIn overflow-hidden rounded-xl border border-slate-200 bg-white shadow-pop">
                  {SORTS.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSort(s.id);
                        setSortOpen(false);
                      }}
                      className={`block w-full px-4 py-2.5 text-left text-sm font-semibold transition hover:bg-brand-50 ${
                        sort === s.id ? 'text-brand-700' : 'text-ink-500'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="card grid place-items-center p-14 text-center">
          <Search size={32} className="mb-3 text-ink-400" />
          <p className="font-bold">No insights match yet</p>
          <p className="mt-1 text-sm text-ink-400">
            Try another category, clear the search, or post the first insight for this zone.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <InsightCard key={post.id} post={post} onOpen={() => setActive(post)} />
          ))}
        </div>
      )}

      {active && (
        <DetailModal
          post={active}
          store={store}
          onClose={() => setActive(null)}
        />
      )}
    </div>
  );
}

function InsightCard({ post, onOpen }: { post: Post; onOpen: () => void }) {
  const g = mediaGradient(post.id);
  return (
    <article
      onClick={onOpen}
      className="card group cursor-pointer overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-pop"
    >
      {/* media placeholder */}
      <div className={`relative h-40 bg-gradient-to-br ${g} p-4`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,.35),transparent_55%)]" />
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="chip bg-white/90 text-ink-800">
              {post.mediaType === 'Video' ? <PlayCircle size={13} /> : '🖼'}
              {post.mediaType === 'Video' ? 'Video' : 'Photo'}
            </span>
            {post.featured && (
              <span className="chip bg-amber2-500/95 text-white">★ Featured</span>
            )}
          </div>
          <p className="text-xs font-semibold text-white/95 drop-shadow">{post.mediaCaption}</p>
        </div>
      </div>

      <div className="p-4">
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <CategoryTag category={post.category} />
          <PeerBadge peerVerified={post.peerVerified} pending={post.pending} />
        </div>
        <h3 className="line-clamp-2 leading-snug group-hover:text-brand-700">{post.title}</h3>
        <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-ink-400">
          <MapPin size={13} /> {post.zone}
        </p>

        <div className="mt-3 flex items-center justify-between">
          <span className="flex items-center gap-0.5 rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-extrabold text-brand-700">
            <IndianRupee size={13} strokeWidth={2.6} />
            {post.price.replace('₹', '')}
          </span>
          <span className="flex items-center gap-1 text-xs font-bold text-ink-500">
            <TrendingUp size={13} className="text-mint-500" /> {post.upvotes}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
          <AuthorLine author={post.author} verifiedAuthor={post.verifiedAuthor} />
          <span className="text-[11px] font-semibold text-ink-400">{timeAgo(post.createdAt)}</span>
        </div>
      </div>
    </article>
  );
}

function DetailModal({ post, store, onClose }: { post: Post; store: Store; onClose: () => void }) {
  const [comment, setComment] = useState('');
  const [name, setName] = useState(store.verified ? 'You (ID verified)' : 'You');
  const g = mediaGradient(post.id);
  const fresh = store.posts.find((p) => p.id === post.id) ?? post;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-2xl animate-popIn flex-col overflow-hidden rounded-t-3xl bg-white shadow-pop sm:rounded-3xl"
      >
        <div className={`relative h-36 shrink-0 bg-gradient-to-br ${g} p-5`}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(255,255,255,.35),transparent_55%)]" />
          <button
            onClick={onClose}
            className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink-800 transition hover:bg-white"
          >
            ✕
          </button>
          <div className="relative flex h-full flex-col justify-end gap-2">
            <span className="chip w-fit bg-white/90 text-ink-800">
              {fresh.mediaType === 'Video' ? <PlayCircle size={13} /> : '🖼'} {fresh.mediaType} · {fresh.mediaCaption}
            </span>
          </div>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            <span className={`chip ${CATEGORY_STYLES[fresh.category]}`}>{fresh.category}</span>
            <PeerBadge peerVerified={fresh.peerVerified} pending={fresh.pending} />
            {fresh.featured && <span className="chip bg-amber2-100 text-amber2-500">★ Featured Verified</span>}
          </div>
          <h2 className="text-xl font-extrabold leading-snug sm:text-2xl">{fresh.title}</h2>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-ink-400">
            <span className="flex items-center gap-1"><MapPin size={13} /> {fresh.zone}</span>
            <AuthorLine author={fresh.author} verifiedAuthor={fresh.verifiedAuthor} />
            <span>{timeAgo(fresh.createdAt)}</span>
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-0.5 rounded-xl bg-brand-50 px-3 py-1.5 text-base font-extrabold text-brand-700">
              <IndianRupee size={15} strokeWidth={2.6} /> {fresh.price.replace('₹', '')}
            </span>
            <span className="chip bg-mint-100 text-mint-600"><TrendingUp size={13} /> {fresh.upvotes} upvotes</span>
            {fresh.tags.map((t) => (
              <span key={t} className="chip bg-lav-100 text-[#5b46a8]">{t}</span>
            ))}
          </div>

          {fresh.pending && (
            <button
              onClick={() => store.verifyPost(fresh.id)}
              className="btn-primary mt-4 w-full bg-mint-500 hover:bg-mint-600"
            >
              Verify as Fellow Student (unlock in Discover)
            </button>
          )}

          <div className="mt-5 space-y-4">
            <section>
              <h3 className="label">Student notes</h3>
              <p className="text-sm leading-relaxed text-ink-700">{fresh.notes}</p>
            </section>
            <div className="grid gap-4 sm:grid-cols-2">
              <section className="rounded-2xl bg-mint-100/60 p-4">
                <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-mint-600">Pros</h3>
                <ul className="space-y-1.5 text-sm text-ink-800">
                  {fresh.pros.map((pro) => (
                    <li key={pro} className="flex gap-2"><span className="text-mint-500">✓</span>{pro}</li>
                  ))}
                </ul>
              </section>
              <section className="rounded-2xl bg-rose2-100/60 p-4">
                <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-rose2-500">Watch outs</h3>
                <ul className="space-y-1.5 text-sm text-ink-800">
                  {fresh.cons.map((con) => (
                    <li key={con} className="flex gap-2"><span className="text-rose2-500">✕</span>{con}</li>
                  ))}
                </ul>
              </section>
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <TrustButtons
              helpful={fresh.helpful}
              outdated={fresh.outdated}
              onHelpful={() => store.markHelpful(fresh.id)}
              onOutdated={() => store.markOutdated(fresh.id)}
            />
            {fresh.outdated >= 5 && (
              <p className="mt-2 text-xs font-semibold text-rose2-500">
                Flagged by {fresh.outdated} students as outdated — consider the "Filter outdated" toggle.
              </p>
            )}
          </div>

          {/* Q&A thread */}
          <div className="mt-5 border-t border-slate-100 pt-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold">
              <MessageSquare size={15} className="text-brand-600" />
              Questions & replies ({fresh.comments.length})
            </h3>
            <div className="space-y-3">
              {fresh.comments.length === 0 && (
                <p className="text-sm text-ink-400">No questions yet — ask the first one below.</p>
              )}
              {fresh.comments.map((c) => (
                <div key={c.id} className="rounded-2xl bg-slate-50 p-3.5">
                  <p className="text-xs font-extrabold text-ink-700">{c.author}</p>
                  <p className="mt-0.5 text-sm text-ink-700">{c.text}</p>
                </div>
              ))}
            </div>
            <form
              className="mt-4 flex flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (!comment.trim()) return;
                store.addComment(fresh.id, name.trim() || 'You', comment.trim());
                setComment('');
              }}
            >
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="field sm:w-44"
                placeholder="Your name"
              />
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="field flex-1"
                placeholder="Ask a question or add a reply…"
              />
              <button type="submit" className="btn-primary">
                <Send size={15} /> Reply
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
