import { useMemo, useState } from 'react';
import { BedDouble, Gauge, IndianRupee, ListPlus, MapPin, Search, Sun, Wind } from 'lucide-react';
import type { Listing } from '../types';
import { MediaPreview, FeaturedBadge, Stars } from './ui';
import type { Store } from '../useStore';

type Occ = 'All' | 'Single' | 'Double' | 'Triple';

export function Hostels({ store }: { store: Store }) {
  const [maxBudget, setMaxBudget] = useState(18000);
  const [occ, setOcc] = useState<Occ>('All');
  const [minSafety, setMinSafety] = useState(1);
  const [minWifi, setMinWifi] = useState(1);
  const [minVent, setMinVent] = useState(1);
  const [minQuiet, setMinQuiet] = useState(1);
  const [q, setQ] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const listings = useMemo(() => {
    return store.listings
      .filter((l) => l.campusId === store.campusId)
      .filter((l) => l.rent <= maxBudget)
      .filter((l) => occ === 'All' || l.occupancy === occ)
      .filter((l) => l.safety >= minSafety && l.wifiMbps >= minWifi && l.ventilation >= minVent && l.quiet >= minQuiet)
      .filter((l) =>
        !q.trim() ||
        l.name.toLowerCase().includes(q.toLowerCase()) ||
        l.zone.toLowerCase().includes(q.toLowerCase())
      )
      .sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false) || a.rent - b.rent);
  }, [store.listings, store.campusId, maxBudget, occ, minSafety, minWifi, minVent, minQuiet, q]);

  const reset = () => {
    setMaxBudget(18000);
    setOcc('All');
    setMinSafety(1);
    setMinWifi(1);
    setMinVent(1);
    setMinQuiet(1);
    setQ('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Hostels & PGs, room by room</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-500">
            The specs brochures skip: real Wi-Fi speed, ventilation & daylight, noise levels, curfew rules
            and actual deposit terms — all peer-verified by students living there.
          </p>
        </div>
        <button onClick={() => setShowAdd((v) => !v)} className="btn-primary shrink-0">
          <ListPlus size={16} /> {showAdd ? 'Close form' : 'List your PG / Hostel'}
        </button>
      </div>

      {showAdd && <AddListingForm store={store} onDone={() => setShowAdd(false)} />}

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* Filters */}
        <aside className="card h-fit p-5 lg:sticky lg:top-36">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-extrabold">
              <Gauge size={16} className="text-brand-600" /> Filters
            </h2>
            <button onClick={reset} className="text-xs font-bold text-brand-600 hover:underline">
              Reset
            </button>
          </div>

          <div className="relative mb-4">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name or area…"
              className="field pl-9"
            />
          </div>

          <div className="mb-5">
            <label className="label flex items-center justify-between">
              <span>Monthly budget</span>
              <span className="text-brand-700">₹{maxBudget.toLocaleString('en-IN')}</span>
            </label>
            <input
              type="range"
              min={6000}
              max={18000}
              step={500}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-full accent-brand-600"
            />
            <div className="flex justify-between text-[10px] font-semibold text-ink-400">
              <span>₹6,000</span>
              <span>₹18,000</span>
            </div>
          </div>

          <div className="mb-5">
            <span className="label">Occupancy</span>
            <div className="flex gap-1.5">
              {(['All', 'Single', 'Double', 'Triple'] as Occ[]).map((o) => (
                <button
                  key={o}
                  onClick={() => setOcc(o)}
                  className={`pill flex-1 border text-center text-xs ${
                    occ === o
                      ? 'border-transparent bg-ink-900 text-white'
                      : 'border-slate-200 text-ink-500 hover:border-brand-300'
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>

          <ScoreFilter label="Peer-Verified Safety" icon="🛡" value={minSafety} onChange={setMinSafety} />
          <ScoreFilter label="Wi-Fi reliability" icon="📶" value={minWifi} onChange={setMinWifi} />
          <ScoreFilter label="Ventilation & daylight" icon="🪟" value={minVent} onChange={setMinVent} />
          <ScoreFilter label="Quiet / study environment" icon="🤫" value={minQuiet} onChange={setMinQuiet} />

          <div className="mt-4 rounded-2xl bg-brand-50 p-4 text-xs leading-relaxed text-brand-700">
            Scores are averages from verified student residents, not owner claims. Low score in a filter?
            Slide it up to hide listings that do not clear the bar.
          </div>
        </aside>

        {/* Listings */}
        <div>
          <p className="mb-4 text-sm font-bold text-ink-500">
            {listings.length} {listings.length === 1 ? 'listing' : 'listings'} in this campus zone
          </p>
          {listings.length === 0 ? (
            <div className="card grid place-items-center p-14 text-center">
              <BedDouble size={32} className="mb-3 text-ink-400" />
              <p className="font-bold">No rooms match these specs</p>
              <p className="mt-1 text-sm text-ink-400">Relax a filter or two and try again.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {listings.map((l) => (
                <ListingCard key={l.id} l={l} canVerify={store.isAdmin} onVerify={store.approveListing} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ScoreFilter({
  label,
  icon,
  value,
  onChange,
}: {
  label: string;
  icon: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="mb-4">
      <label className="label flex items-center justify-between">
        <span>{icon} {label}</span>
        <span className="text-brand-700">{value}+ / 5</span>
      </label>
      <input
        type="range"
        min={1}
        max={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-brand-600"
      />
    </div>
  );
}

function AddListingForm({ store, onDone }: { store: Store; onDone: () => void }) {
  const [name, setName] = useState('');
  const [campusId, setCampusId] = useState(store.campusId);
  const [zone, setZone] = useState('');
  const [occupancy, setOccupancy] = useState<'Single' | 'Double' | 'Triple'>('Double');
  const [rent, setRent] = useState('9500');
  const [deposit, setDeposit] = useState('9500');
  const [gender, setGender] = useState('Co-ed');
  const [wifiMbps, setWifiMbps] = useState('10');
  const [wifiUptime, setWifiUptime] = useState('');
  const [ventilation, setVentilation] = useState(3);
  const [daylight, setDaylight] = useState(3);
  const [quiet, setQuiet] = useState(3);
  const [safety, setSafety] = useState(3);
  const [curfew, setCurfew] = useState('');
  const [food, setFood] = useState('');
  const [noiseNote, setNoiseNote] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const valid = name.trim().length > 2 && zone.trim() && Number(rent) > 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || saving) return;
    setSaving(true);
    const created = await store.addListing({
      name: name.trim(),
      campusId,
      zone: zone.trim(),
      occupancy,
      rent: Number(rent),
      deposit: Number(deposit) || 0,
      gender,
      wifiMbps: Number(wifiMbps) || 0,
      wifiUptime: wifiUptime.trim() || 'uptime not verified yet',
      ventilation,
      daylight,
      quiet,
      safety,
      curfew: curfew.trim() || 'Flexible',
      food: food.trim() || 'No food',
      noiseNote: noiseNote.trim() || 'No noise notes yet',
      imageUrl: imageUrl.trim() || undefined,
      tags: [],
    });
    setSaving(false);
    if (!created) return;
    setSaved(true);
  };

  if (saved) {
    return (
      <div className="card animate-popIn mb-6 p-6 text-center">
        <p className="font-extrabold text-mint-600">Listing added to {store.campuses.find((c) => c.id === campusId)?.name}.</p>
        <p className="mt-1 text-sm text-ink-500">
          Your listing is live in the explorer below. Fellow students can now rate its Wi-Fi, safety and
          quiet scores from their own stays.
        </p>
        <div className="mt-4 flex justify-center gap-3">
          <button className="btn-primary" onClick={onDone}>Browse listings</button>
          <button className="btn-ghost" onClick={() => { setSaved(false); setName(''); setZone(''); }}>Add another</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card mb-6 space-y-5 p-5 sm:p-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">PG / Hostel name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sharma Boys PG" className="field" />
        </div>
        <div>
          <label className="label">Campus zone</label>
          <select value={campusId} onChange={(e) => setCampusId(e.target.value)} className="field">
            {store.campuses.map((c) => (
              <option key={c.id} value={c.id}>{c.name} — {c.city}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Exact area / zone</label>
          <input value={zone} onChange={(e) => setZone(e.target.value)} placeholder="e.g. 5th Block, Bengaluru" className="field" />
        </div>
        <div>
          <label className="label">Gender policy</label>
          <select value={gender} onChange={(e) => setGender(e.target.value)} className="field">
            {['Boys', 'Girls', 'Co-ed', 'Co-ed (separate wings)'].map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label">Occupancy</label>
          <select value={occupancy} onChange={(e) => setOccupancy(e.target.value as 'Single' | 'Double' | 'Triple')} className="field">
            {['Single', 'Double', 'Triple'].map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Rent (₹/mo)</label>
          <input type="number" min={0} value={rent} onChange={(e) => setRent(e.target.value)} className="field" />
        </div>
        <div>
          <label className="label">Deposit (₹)</label>
          <input type="number" min={0} value={deposit} onChange={(e) => setDeposit(e.target.value)} className="field" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Wi-Fi speed (Mbps)</label>
          <input type="number" min={0} value={wifiMbps} onChange={(e) => setWifiMbps(e.target.value)} className="field" />
        </div>
        <div>
          <label className="label">Wi-Fi uptime note</label>
          <input value={wifiUptime} onChange={(e) => setWifiUptime(e.target.value)} placeholder="e.g. 95% uptime, stable for late-night calls" className="field" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <ScoreFilter label="Ventilation" icon="🪟" value={ventilation} onChange={setVentilation} />
        <ScoreFilter label="Natural daylight" icon="☀️" value={daylight} onChange={setDaylight} />
        <ScoreFilter label="Quiet / study environment" icon="🤫" value={quiet} onChange={setQuiet} />
        <ScoreFilter label="Safety (as experienced)" icon="🛡" value={safety} onChange={setSafety} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Curfew rule</label>
          <input value={curfew} onChange={(e) => setCurfew(e.target.value)} placeholder="e.g. 10 PM, flexible with notice" className="field" />
        </div>
        <div>
          <label className="label">Food / mess</label>
          <input value={food} onChange={(e) => setFood(e.target.value)} placeholder="e.g. Mess included, 3 meals" className="field" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Noise note</label>
          <input value={noiseNote} onChange={(e) => setNoiseNote(e.target.value)} placeholder="e.g. Quiet lane, temple bells at 6 AM" className="field" />
        </div>
        <div>
          <label className="label">Room photo URL (optional)</label>
          <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://…" className="field" />
        </div>
      </div>

      <div className="flex justify-end border-t border-slate-100 pt-5">
        <button type="submit" disabled={!valid || saving} className="btn-primary">
          <ListPlus size={15} /> {saving ? 'Adding…' : 'Add listing'}
        </button>
      </div>
    </form>
  );
}

function ListingCard({ l, canVerify, onVerify }: { l: Listing; canVerify: boolean; onVerify: (id: string) => void }) {
  return (
    <article className="card overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-pop">
      <MediaPreview
        id={l.id}
        mediaUrl={l.imageUrl}
        mediaType="Image"
        mediaCaption={`${l.occupancy} room · ${l.zone}`}
        featured={l.featured}
        className="h-28"
      />

      <div className="p-4">
        <h3 className="leading-snug">{l.name}</h3>
        <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-ink-400">
          <MapPin size={13} /> {l.zone}
        </p>

        <div className="mt-3 flex items-center gap-2">
          <span className="flex items-center gap-0.5 rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-extrabold text-brand-700">
            <IndianRupee size={13} strokeWidth={2.6} />
            {l.rent.toLocaleString('en-IN')}/mo
          </span>
          <span className="text-xs font-semibold text-ink-400">
            Deposit ₹{l.deposit.toLocaleString('en-IN')}
          </span>
        </div>

        <dl className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
          <div className="flex items-start justify-between gap-3">
            <dt className="flex items-center gap-1.5 font-bold text-ink-500"><Gauge size={13} /> Wi-Fi</dt>
            <dd className="text-right font-semibold text-ink-800">{l.wifiMbps} Mbps · {l.wifiUptime}</dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="flex items-center gap-1.5 font-bold text-ink-500"><Wind size={13} /> Air & light</dt>
            <dd className="text-right">
              <Stars value={l.ventilation} /> <span className="text-ink-400">vent</span> · <Stars value={l.daylight} /> <span className="text-ink-400">daylight</span>
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="flex items-center gap-1.5 font-bold text-ink-500"><Sun size={13} /> Quiet</dt>
            <dd className="text-right">
              <Stars value={l.quiet} /> <span className="font-semibold text-ink-800">{l.noiseNote}</span>
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="font-bold text-ink-500">🛡 Safety</dt>
            <dd className="text-right"><Stars value={l.safety} /> <span className="text-ink-400">peer-verified</span></dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="font-bold text-ink-500">⏰ Curfew</dt>
            <dd className="text-right font-semibold text-ink-800">{l.curfew}</dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="font-bold text-ink-500">🍲 Food</dt>
            <dd className="max-w-[60%] text-right font-semibold text-ink-800">{l.food}</dd>
          </div>
        </dl>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {l.tags.map((t) => (
            <span key={t} className="chip bg-lav-100 text-[#5b46a8]">{t}</span>
          ))}
        </div>
      </div>
      <div className="border-t border-slate-100 p-4">
        {l.status === 'approved' ? (
          <span className="chip bg-mint-100 text-mint-600">Verified listing</span>
        ) : canVerify ? (
          <button className="btn-primary w-full" onClick={() => onVerify(l.id)}>Verify this listing</button>
        ) : (
          <span className="chip bg-amber2-100 text-amber2-500">Pending admin verification</span>
        )}
      </div>
    </article>
  );
}
