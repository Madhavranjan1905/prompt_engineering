import { useState } from 'react';
import { BadgeCheck, Building2, IndianRupee, Megaphone, Sparkles, Star, Tag, TrendingUp } from 'lucide-react';
import { mediaGradient, type Listing, type Post } from '../data';
import { CategoryTag, FeaturedBadge, PeerBadge, Stars } from './ui';

const PLANS = [
  {
    icon: <Star size={18} />,
    name: 'Featured Verified PG',
    price: '₹1,499 / month',
    desc: 'Top placement in the campus PG explorer with the Featured Verified badge, room-level spec sheet and priority in "Budget Friendly" sorting.',
    perks: ['Pinned above organic results', 'Verified room specs (Wi-Fi, vent, quiet scores)', 'Deposit & rent transparency badge'],
    accent: 'from-amber-400 to-orange-500',
  },
  {
    icon: <Tag size={18} />,
    name: 'Student-Exclusive Deal',
    price: '₹799 / month',
    desc: 'For cafes, bookstores, tiffin services and gyms: a Student Deal tag in the Discover feed, redeemable with any college ID.',
    perks: ['Deal card in Student Deals filter', 'College-ID redemption tracking note', 'Zone-targeted visibility'],
    accent: 'from-mint-500 to-teal-500',
  },
  {
    icon: <Megaphone size={18} />,
    name: 'Hyper-Local Spotlight',
    price: '₹1,999 / month',
    desc: 'A sponsored insight card with photo gallery, video walkthrough slot and a direct enquiry button, shown only to students in your campus zone.',
    perks: ['Campus-zone geo targeting', 'Video walkthrough slot', 'Q&A thread moderation by Uni-Local'],
    accent: 'from-brand-500 to-lav-500',
  },
];

export function Vendors() {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-ink-900 p-6 text-white sm:p-10">
        <div className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-brand-500/30 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 right-10 h-64 w-64 rounded-full bg-lav-500/30 blur-2xl" />
        <div className="relative max-w-2xl">
          <span className="chip bg-white/10 text-white ring-1 ring-white/20">
            <Building2 size={13} /> For Vendors & PGs
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
            Put your PG, cafe or bookstore in front of students who are deciding <em className="text-lav-300">this week</em>.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-white/75">
            Uni-Local reaches students at the exact moment they choose a room, a mess or a study cafe.
            Featured placements are labelled honestly and only shown to students in your campus zone —
            no wasted impressions 20 km away.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button className="btn-primary bg-lav-500 hover:bg-lav-400" onClick={() => setShowPreview((v) => !v)}>
              <Sparkles size={15} /> {showPreview ? 'Hide' : 'Preview'} a featured listing
            </button>
            <a href="#plans" className="btn-ghost border-white/25 bg-white/10 text-white hover:border-white hover:text-white">
              See placement options
            </a>
          </div>
        </div>
      </div>

      {/* Interactive preview of featured listing in search results */}
      {showPreview && (
        <div className="mt-6 animate-fadeUp rounded-3xl border border-brand-200 bg-brand-50/60 p-5 sm:p-7">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <TrendingUp size={18} className="text-brand-600" />
            How your listing appears in student search results
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            Live preview — this is the exact card students see in the Hostels & PGs explorer, pinned at the top.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <PreviewListing
              name="Your PG / Hostel here"
              zone="Your campus zone"
              occupancy="Single · Co-ed"
              rent={9999}
              wifi="Your real Mbps & uptime"
              vent={4}
            />
            <PreviewPost />
          </div>
        </div>
      )}

      {/* Placement options */}
      <h2 id="plans" className="mt-10 scroll-mt-32 text-2xl font-extrabold">
        Placement options
      </h2>
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <div key={plan.name} className="card flex flex-col overflow-hidden">
            <div className={`bg-gradient-to-br ${plan.accent} p-5 text-white`}>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/20">{plan.icon}</span>
              <h3 className="mt-3 text-lg font-extrabold">{plan.name}</h3>
              <p className="mt-0.5 text-sm font-bold text-white/90">{plan.price}</p>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <p className="text-sm leading-relaxed text-ink-700">{plan.desc}</p>
              <ul className="mt-4 space-y-2">
                {plan.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2 text-sm text-ink-800">
                    <BadgeCheck size={15} className="mt-0.5 shrink-0 text-mint-500" />
                    {perk}
                  </li>
                ))}
              </ul>
              <button className="btn-primary mt-auto w-full pt-2.5" style={{ marginTop: '1.5rem' }}>
                Get started
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Why it works */}
      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {[
          { stat: '₹0', label: 'to list organically — placements only amplify listings that already have real student reviews' },
          { stat: 'Zone-only', label: 'targeting: a Kothrud PG is never shown to Kota students, so budgets stay tight' },
          { stat: 'Honest label', label: 'every featured card carries the Featured Verified badge, keeping student trust intact' },
        ].map((s) => (
          <div key={s.stat} className="card p-5">
            <p className="font-display text-2xl font-extrabold text-brand-600">{s.stat}</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-500">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PreviewListing({ name, zone, occupancy, rent, wifi, vent }: {
  name: string;
  zone: string;
  occupancy: string;
  rent: number;
  wifi: string;
  vent: number;
}) {
  const l: Partial<Listing> = { gradient: 'amber' };
  return (
    <article className="card relative overflow-hidden">
      <span className="absolute right-3 top-3 z-10"><FeaturedBadge /></span>
      <div className={`relative h-24 bg-gradient-to-br ${mediaGradient('vendors-preview')} p-4`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,.35),transparent_55%)]" />
        <span className="chip relative bg-white/90 text-ink-800">{occupancy}</span>
      </div>
      <div className="p-4">
        <h3 className="leading-snug">{name}</h3>
        <p className="mt-1 text-xs font-semibold text-ink-400">{zone}</p>
        <div className="mt-3 flex items-center gap-2">
          <span className="flex items-center gap-0.5 rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-extrabold text-brand-700">
            <IndianRupee size={13} strokeWidth={2.6} />
            {rent.toLocaleString('en-IN')}/mo
          </span>
          <span className="text-xs font-semibold text-ink-400">pinned above organic results</span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold">
          <span className="text-ink-500">📶 {wifi}</span>
          <span className="flex items-center gap-1 text-ink-500">
            <Stars value={vent} /> vent
          </span>
        </div>
      </div>
    </article>
  );
}

function PreviewPost() {
  const post: Partial<Post> = {};
  return (
    <article className="card overflow-hidden">
      <div className={`relative h-24 bg-gradient-to-br ${mediaGradient('vendors-post')} p-4`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,.35),transparent_55%)]" />
        <div className="relative flex justify-between">
          <span className="chip bg-white/90 text-ink-800">Deal · sponsored</span>
          <CategoryTag category="Student Deals" />
        </div>
      </div>
      <div className="p-4">
        <h3 className="leading-snug">Your Student-Exclusive Deal here</h3>
        <p className="mt-1 text-xs font-semibold text-ink-400">e.g. "Flat 25% off on monthly mess plans with college ID"</p>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <PeerBadge peerVerified pending={false} />
          <span className="chip bg-mint-100 text-mint-600">Student ID redemption</span>
          {Object.keys(post).length === 0 && null}
        </div>
      </div>
    </article>
  );
}
