import { useState } from 'react';
import { CheckCircle2, ImagePlus, Send, Video } from 'lucide-react';
import { CATEGORIES, GRADIENTS, SPOT_TAGS, type Category } from '../data';
import type { Post } from '../types';
import { CategoryTag, CATEGORY_STYLES } from './ui';
import type { Store } from '../useStore';

const PRESET_THUMBS = [
  { key: 'sky', label: 'Campus daylight' },
  { key: 'lav', label: 'Room tour' },
  { key: 'mint', label: 'Cafe corner' },
  { key: 'amber', label: 'Street food' },
  { key: 'rose', label: 'Evening walk' },
  { key: 'teal', label: 'Study desk' },
];

export function PostInsight({ store }: { store: Store }) {
  const [category, setCategory] = useState<Category>('Budget Eats');
  const [campusId, setCampusId] = useState(store.campusId);
  const [zone, setZone] = useState('');
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [mediaType, setMediaType] = useState<'Image' | 'Video'>('Image');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaCaption, setMediaCaption] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [pros, setPros] = useState('');
  const [cons, setCons] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<Post | null>(null);

  const toggleTag = (t: string) =>
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const valid = title.trim().length > 5 && zone.trim() && price.trim() && notes.trim().length > 10;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || submitting) return;
    setSubmitting(true);
    const created = await store.addPost({
      title: title.trim(),
      category,
      campusId,
      zone: zone.trim(),
      price: price.trim().startsWith('₹') ? price.trim() : `₹${price.trim()}`,
      mediaType,
      mediaCaption: mediaCaption.trim() || (mediaType === 'Video' ? 'Video preview' : 'Photo preview'),
      mediaUrl: mediaUrl.trim() || undefined,
      author: store.verified ? 'You (ID verified)' : 'You',
      verifiedAuthor: store.verified,
      peerVerified: false,
      pending: true,
      upvotes: 0,
      helpful: 0,
      outdated: 0,
      notes: notes.trim(),
      pros: pros.split('\n').map((s) => s.trim()).filter(Boolean),
      cons: cons.split('\n').map((s) => s.trim()).filter(Boolean),
      tags,
    });
    setSubmitting(false);
    if (!created) return;
    setSubmitted(created);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="card animate-popIn p-8 text-center">
          <CheckCircle2 size={48} className="mx-auto text-mint-500" />
          <h2 className="mt-4 text-2xl font-extrabold">Insight posted!</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
            "{submitted.title}" is now live with a <strong>Pending Peer Verification</strong> badge. It
            stays marked as pending until an admin verifies it.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {store.isAdmin && submitted.pending && (
              <button
                className="btn-primary"
                onClick={() => {
                  store.verifyPost(submitted.id);
                  setSubmitted({ ...submitted, pending: false, peerVerified: true, upvotes: submitted.upvotes + 1 });
                }}
              >
                Verify this post
              </button>
            )}
            <button
              className="btn-ghost"
              onClick={() => {
                setSubmitted(null);
                setTitle('');
                setZone('');
                setPrice('');
                setNotes('');
                setPros('');
                setCons('');
                setTags([]);
              }}
            >
              Post another insight
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Post a campus insight</h1>
      <p className="mt-1 text-sm text-ink-500">
        Share a PG review, ₹ thali, study spot or safe-walk route. New posts go live instantly with a
        <strong> Pending Peer Verification</strong> badge until a fellow student confirms them.
      </p>

      <form onSubmit={submit} className="card mt-6 space-y-5 p-5 sm:p-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Category</label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`chip border transition ${
                    category === c
                      ? CATEGORY_STYLES[c] + ' border-transparent ring-2 ring-brand-400/50'
                      : 'border-slate-200 bg-white text-ink-400 hover:border-brand-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Campus</label>
            <select value={campusId} onChange={(e) => setCampusId(e.target.value)} className="field">
              {store.campuses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.city}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Ravi Tiffin Center — ₹55 unlimited dal-chawal near Gate 2"
            className="field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Exact area / zone</label>
            <input value={zone} onChange={(e) => setZone(e.target.value)} placeholder="e.g. GTB Nagar, Delhi" className="field" />
          </div>
          <div>
            <label className="label">Price or deal (₹)</label>
            <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. ₹55/plate or ₹8,500/mo" className="field" />
          </div>
        </div>

        <div>
          <label className="label">Spot tags</label>
          <div className="flex flex-wrap gap-1.5">
            {SPOT_TAGS.map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => toggleTag(t)}
                className={`chip border transition ${
                  tags.includes(t)
                    ? 'border-transparent bg-lav-300 text-ink-800'
                    : 'border-slate-200 bg-white text-ink-400 hover:border-brand-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Media type</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMediaType('Image')}
                className={`btn-ghost flex-1 ${mediaType === 'Image' ? 'border-brand-500 bg-brand-50 text-brand-700' : ''}`}
              >
                <ImagePlus size={15} /> Photo
              </button>
              <button
                type="button"
                onClick={() => setMediaType('Video')}
                className={`btn-ghost flex-1 ${mediaType === 'Video' ? 'border-brand-500 bg-brand-50 text-brand-700' : ''}`}
              >
                <Video size={15} /> Video
              </button>
            </div>
          </div>
          <div>
            <label className="label">Photo / video URL (optional)</label>
            <input value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} placeholder="https://…" className="field" />
          </div>
        </div>

        <div>
          <label className="label">Preview caption</label>
          <input
            value={mediaCaption}
            onChange={(e) => setMediaCaption(e.target.value)}
            placeholder="Caption for the preview (e.g. 'Room tour: single room with balcony')"
            className="field"
          />
        </div>

        <div>
          <label className="label">Detailed review</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={5}
            placeholder="What should other students know? Timings, prices, wi-fi reality, warden rules…"
            className="field resize-y"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Pros (one per line)</label>
            <textarea value={pros} onChange={(e) => setPros(e.target.value)} rows={3} className="field resize-y" placeholder={'Stable Wi-Fi\nCheap deposit'} />
          </div>
          <div>
            <label className="label">Watch outs (one per line)</label>
            <textarea value={cons} onChange={(e) => setCons(e.target.value)} rows={3} className="field resize-y" placeholder={'Noisy on weekends\nCurfew 10 PM'} />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-400">
            {store.verified
              ? 'Your Student ID Verified badge will be attached automatically.'
              : 'Tip: turn on Student Verification in the header for extra peer-trust weight.'}
          </p>
          <button type="submit" disabled={!valid || submitting} className="btn-primary">
            <Send size={15} /> {submitting ? 'Posting…' : 'Post insight'}
          </button>
        </div>
      </form>
    </div>
  );
}
