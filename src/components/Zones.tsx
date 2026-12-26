import { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Store } from '../useStore';

const field = 'w-full rounded-xl border border-slate-200 px-3 py-2 text-sm';

export function Zones({ store }: { store: Store }) {
  const [f, setF] = useState({ name: '', city: '', blurb: '', colleges: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const slug = `${f.name}-${f.city}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const id = `${slug}-${Date.now().toString(36)}`;
    const zone = await supabase.from('campuses').insert({ id, name: f.name.trim(), city: f.city.trim(), blurb: f.blurb.trim(), sort_order: 100 });
    let error = zone.error;
    const rows = f.colleges.split(/[\n,]/).map((n) => n.trim()).filter(Boolean).map((name) => ({ campus_id: id, name }));
    if (!error && rows.length) error = (await supabase.from('colleges').insert(rows)).error;
    setBusy(false);
    setMsg(error ? error.message : 'Zone sent for review.');
    if (!error) { setF({ name: '', city: '', blurb: '', colleges: '' }); store.refresh(); }
  };

  const review = async (id: string, ok: boolean) => {
    const status = ok ? 'approved' : 'rejected';
    const a = await supabase.from('colleges').update({ status }).eq('campus_id', id);
    const b = a.error ? a : await supabase.from('campuses').update({ status }).eq('id', id);
    setMsg(b.error ? b.error.message : `Zone ${status}.`);
    store.refresh();
  };

  return (
    <section className="mx-auto mt-10 max-w-7xl px-4">
      <h2 className="font-display text-xl font-extrabold">Add a campus zone</h2>
      {store.userEmail ? (
        <form onSubmit={submit} className="mt-3 grid max-w-xl gap-2">
          <input required aria-label="Zone name" placeholder="Zone name" value={f.name} onChange={set('name')} className={field} />
          <input required aria-label="City" placeholder="City" value={f.city} onChange={set('city')} className={field} />
          <input aria-label="Short description" placeholder="Short description" value={f.blurb} onChange={set('blurb')} className={field} />
          <textarea required aria-label="Nearby colleges" placeholder="Nearby colleges, one per line" value={f.colleges} onChange={set('colleges')} className={field} rows={3} />
          <button disabled={busy} className="btn-ghost justify-self-start">Send zone for review</button>
        </form>
      ) : <p className="mt-2 text-sm">Sign in above to add a zone.</p>}
      <p role="status" className="mt-2 text-sm">{msg}</p>
      {store.isAdmin && store.campuses.filter((c) => c.status === 'pending').map((c) => (
        <div key={c.id} className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          <span>{c.name}, {c.city}: {store.colleges.filter((x) => x.campusId === c.id).map((x) => x.name).join(', ')}</span>
          <button className="btn-ghost text-xs" onClick={() => review(c.id, true)}>Approve</button>
          <button className="btn-ghost text-xs" onClick={() => review(c.id, false)}>Reject</button>
        </div>
      ))}
    </section>
  );
}
