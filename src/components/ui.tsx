import { BadgeCheck, ShieldCheck, ThumbsDown, ThumbsUp, TriangleAlert } from 'lucide-react';
import type { Category } from '../data';

export const CATEGORY_STYLES: Record<Category, string> = {
  'PGs & Hostels': 'bg-brand-100 text-brand-700',
  'Budget Eats': 'bg-amber-100 text-amber-700',
  'Study & Hangout Spots': 'bg-lav-200 text-[#5b46a8]',
  'Safety & Commute': 'bg-rose2-100 text-rose2-500',
  'Student Deals': 'bg-mint-100 text-mint-600',
};

export function CategoryTag({ category }: { category: Category }) {
  return <span className={`chip ${CATEGORY_STYLES[category]}`}>{category}</span>;
}

export function PeerBadge({ peerVerified, pending }: { peerVerified: boolean; pending: boolean }) {
  if (pending) {
    return (
      <span className="chip bg-amber2-100 text-amber2-500">
        <TriangleAlert size={13} /> Pending Peer Verification
      </span>
    );
  }
  if (peerVerified) {
    return (
      <span className="chip bg-mint-100 text-mint-600">
        <BadgeCheck size={13} /> Peer Verified
      </span>
    );
  }
  return (
    <span className="chip bg-slate-100 text-ink-500">
      <ShieldCheck size={13} /> Unverified
    </span>
  );
}

export function FeaturedBadge() {
  return (
    <span className="chip bg-amber2-100 text-amber2-500 ring-1 ring-amber2-500/30">
      ★ Featured Verified
    </span>
  );
}

export function TrustButtons({
  helpful,
  outdated,
  onHelpful,
  onOutdated,
}: {
  helpful: number;
  outdated: number;
  onHelpful: () => void;
  onOutdated: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onHelpful}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold text-ink-500 transition hover:border-mint-500 hover:text-mint-600"
      >
        <ThumbsUp size={13} /> Still true ({helpful})
      </button>
      <button
        onClick={onOutdated}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold text-ink-500 transition hover:border-rose2-500 hover:text-rose2-500"
      >
        <ThumbsDown size={13} /> Outdated ({outdated})
      </button>
    </div>
  );
}

export function AuthorLine({ author, verifiedAuthor }: { author: string; verifiedAuthor: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-400">
      {author}
      {verifiedAuthor && (
        <span className="inline-flex items-center gap-0.5 text-brand-600" title="Student ID verified">
          <BadgeCheck size={13} /> verified student
        </span>
      )}
    </span>
  );
}

export function Stars({ value, className = '' }: { value: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} title={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`text-[11px] ${i <= value ? 'text-amber-500' : 'text-slate-200'}`}>
          ★
        </span>
      ))}
    </span>
  );
}
