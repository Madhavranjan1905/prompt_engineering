import { useCallback, useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import type { Campus, College, Comment, Listing, Post, VendorService, VendorPlan } from './types';
import type { Category } from './data';

type DBPost = {
  id: string;
  title: string;
  category: string;
  campus_id: string;
  zone: string;
  price: string;
  media_type: string;
  media_url: string | null;
  media_caption: string;
  author: string;
  verified_author: boolean;
  peer_verified: boolean;
  pending: boolean;
  upvotes: number;
  helpful: number;
  outdated: number;
  featured: boolean | null;
  notes: string;
  pros: string[];
  cons: string[];
  tags: string[];
  created_at: string;
};

type DBListing = {
  id: string;
  name: string;
  campus_id: string;
  zone: string;
  occupancy: string;
  rent: number;
  deposit: number;
  gender: string;
  wifi_mbps: number;
  wifi_uptime: string;
  ventilation: number;
  daylight: number;
  quiet: number;
  safety: number;
  curfew: string;
  food: string;
  noise_note: string;
  featured: boolean;
  image_url: string | null;
  gradient: string;
  status: string;
  tags: string[];
  created_at: string;
};

type DBCampus = { id: string; name: string; city: string; blurb: string; sort_order: number; status?: string };
type DBCollege = { id: string; campus_id: string; name: string; kind: string; nearby_note: string };
type DBVendor = {
  id: string;
  business_name: string;
  business_type: string;
  campus_id: string;
  zone: string;
  offer_title: string;
  offer_detail: string;
  contact: string;
  plan: string;
  status: string;
  created_at: string;
};

export const mapPost = (r: DBPost, comments: Comment[] = []): Post => ({
  id: r.id,
  title: r.title,
  category: r.category as Category,
  campusId: r.campus_id,
  zone: r.zone,
  price: r.price,
  mediaType: r.media_type === 'Video' ? 'Video' : 'Image',
  mediaUrl: r.media_url ?? undefined,
  mediaCaption: r.media_caption,
  author: r.author,
  verifiedAuthor: r.verified_author,
  peerVerified: r.peer_verified,
  pending: r.pending,
  upvotes: r.upvotes,
  helpful: r.helpful,
  outdated: r.outdated,
  featured: r.featured ?? undefined,
  notes: r.notes,
  pros: r.pros ?? [],
  cons: r.cons ?? [],
  tags: r.tags ?? [],
  createdAt: new Date(r.created_at).getTime(),
  comments,
});

export const mapListing = (r: DBListing): Listing => ({
  id: r.id,
  name: r.name,
  campusId: r.campus_id,
  zone: r.zone,
  occupancy: r.occupancy as Listing['occupancy'],
  rent: r.rent,
  deposit: r.deposit,
  gender: r.gender,
  wifiMbps: r.wifi_mbps,
  wifiUptime: r.wifi_uptime,
  ventilation: r.ventilation,
  daylight: r.daylight,
  quiet: r.quiet,
  safety: r.safety,
  curfew: r.curfew,
  food: r.food,
  noiseNote: r.noise_note,
  featured: r.featured,
  imageUrl: r.image_url ?? undefined,
  gradient: r.gradient,
  status: r.status === 'approved' ? 'approved' : 'pending',
  tags: r.tags ?? [],
  createdAt: new Date(r.created_at).getTime(),
});

const mapVendor = (r: DBVendor): VendorService => ({
  id: r.id,
  businessName: r.business_name,
  businessType: r.business_type,
  campusId: r.campus_id,
  zone: r.zone,
  offerTitle: r.offer_title,
  offerDetail: r.offer_detail,
  contact: r.contact,
  plan: r.plan as VendorPlan,
  status: r.status === 'approved' ? 'approved' : 'pending',
  createdAt: new Date(r.created_at).getTime(),
});

export function useStore() {
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [colleges, setColleges] = useState<College[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [vendors, setVendors] = useState<VendorService[]>([]);
  const [verified, setVerified] = useState(false);
  const [campusId, setCampusId] = useState<string>('rajiv-gandhi-nagar');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const refresh = useCallback(async () => {
    setError(null);
    const [campusesRes, collegesRes, postsRes, commentsRes, listingsRes, vendorsRes] = await Promise.all([
      supabase.from('campuses').select('*').order('sort_order'),
      supabase.from('colleges').select('*').order('sort_order'),
      supabase.from('posts').select('*').order('created_at', { ascending: false }),
      supabase.from('post_comments').select('*').order('created_at'),
      supabase.from('listings').select('*').order('created_at', { ascending: false }),
      supabase.from('vendor_services').select('*').order('created_at', { ascending: false }),
    ]);

    for (const res of [campusesRes, collegesRes, postsRes, commentsRes, listingsRes, vendorsRes]) {
      if (res.error) {
        setError(res.error.message);
        setLoading(false);
        return;
      }
    }

    const commentsByPost = new Map<string, Comment[]>();
    for (const row of commentsRes.data as { id: string; post_id: string; author: string; text: string; created_at: string }[]) {
      const list = commentsByPost.get(row.post_id) ?? [];
      list.push({ id: row.id, author: row.author, text: row.text, createdAt: new Date(row.created_at).getTime() });
      commentsByPost.set(row.post_id, list);
    }

    const mappedCampuses: Campus[] = (campusesRes.data as DBCampus[]).map((c) => ({
      id: c.id, name: c.name, city: c.city, blurb: c.blurb, status: c.status,
    }));

    setCampuses(mappedCampuses);
    setColleges((collegesRes.data as DBCollege[]).map((c) => ({
      id: c.id,
      campusId: c.campus_id,
      name: c.name,
      kind: c.kind,
      nearbyNote: c.nearby_note,
    })));
    setPosts((postsRes.data as DBPost[]).map((p) => mapPost(p, commentsByPost.get(p.id) ?? [])));
    setListings((listingsRes.data as DBListing[]).map(mapListing));
    setVendors((vendorsRes.data as DBVendor[]).map(mapVendor));
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email ?? null);
      // Deferred: calling Supabase inside this callback can deadlock
      setTimeout(async () => {
        const res = session ? await supabase.rpc('is_admin') : null;
        setIsAdmin(res?.data === true);
        refresh();
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [refresh]);

  useEffect(() => {
    if (!campuses.length || campuses.some((c) => c.id === campusId)) return;
    setCampusId(campuses[0].id);
  }, [campuses, campusId]);

  const addPost = useCallback(async (post: Omit<Post, 'id' | 'createdAt' | 'comments'>) => {
    const { data: auth } = await supabase.auth.getSession();
    if (!auth.session) { setError('Sign in to post an insight.'); return null; }
    const { data, error: err } = await supabase
      .from('posts')
      .insert({
        title: post.title,
        category: post.category,
        campus_id: post.campusId,
        zone: post.zone,
        price: post.price,
        media_type: post.mediaType,
        media_url: post.mediaUrl || null,
        media_caption: post.mediaCaption,
        author: post.author,
        verified_author: false,
        peer_verified: post.peerVerified,
        pending: post.pending,
        notes: post.notes,
        pros: post.pros,
        cons: post.cons,
        tags: post.tags,
      })
      .select()
      .single();
    if (err) { setError(err.message); return null; }
    const mapped = mapPost(data as DBPost, []);
    setPosts((prev) => [mapped, ...prev]);
    return mapped;
  }, []);

  const vote = useCallback(async (
    id: string,
    field: 'upvotes' | 'helpful' | 'outdated',
  ) => {
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: p[field] + 1 } : p)));
    const { error: err } = await supabase.rpc('increment_post_counter', { p_id: id, p_field: field });
    if (err) setError(err.message);
  }, []);

  const verifyPost = useCallback(async (id: string) => {
    setPosts((prev) => prev.map((p) => (p.id === id && p.pending ? { ...p, pending: false, peerVerified: true, upvotes: p.upvotes + 1 } : p)));
    const { error: err } = await supabase
      .from('posts')
      .update({ pending: false, peer_verified: true })
      .eq('id', id)
      .select();
    if (err) setError(err.message);
  }, []);

  const addComment = useCallback(async (postId: string, author: string, text: string) => {
    const { data, error: err } = await supabase
      .from('post_comments')
      .insert({ post_id: postId, author, text })
      .select()
      .single();
    if (err) { setError(err.message); return; }
    const row = data as { id: string; author: string; text: string; created_at: string };
    setPosts((prev) => prev.map((p) => (p.id === postId ? {
      ...p,
      comments: [...p.comments, { id: row.id, author: row.author, text: row.text, createdAt: new Date(row.created_at).getTime() }],
    } : p)));
  }, []);

  const addListing = useCallback(async (input: {
    name: string; campusId: string; zone: string; occupancy: 'Single' | 'Double' | 'Triple';
    rent: number; deposit: number; gender: string; wifiMbps: number; wifiUptime: string;
    ventilation: number; daylight: number; quiet: number; safety: number;
    curfew: string; food: string; noiseNote: string; imageUrl?: string; tags: string[];
  }) => {
    const { data, error: err } = await supabase
      .from('listings')
      .insert({
        name: input.name,
        campus_id: input.campusId,
        zone: input.zone,
        occupancy: input.occupancy,
        rent: input.rent,
        deposit: input.deposit,
        gender: input.gender,
        wifi_mbps: input.wifiMbps,
        wifi_uptime: input.wifiUptime,
        ventilation: input.ventilation,
        daylight: input.daylight,
        quiet: input.quiet,
        safety: input.safety,
        curfew: input.curfew,
        food: input.food,
        noise_note: input.noiseNote,
        image_url: input.imageUrl || null,
        tags: input.tags,
        gradient: 'sky',
      })
      .select()
      .single();
    if (err) { setError(err.message); return null; }
    const mapped = mapListing(data as DBListing);
    setListings((prev) => [mapped, ...prev]);
    return mapped;
  }, []);

  const addVendorService = useCallback(async (input: {
    businessName: string; businessType: string; campusId: string; zone: string;
    offerTitle: string; offerDetail: string; contact: string; plan: VendorPlan;
  }) => {
    const { data, error: err } = await supabase
      .from('vendor_services')
      .insert({
        business_name: input.businessName,
        business_type: input.businessType,
        campus_id: input.campusId,
        zone: input.zone,
        offer_title: input.offerTitle,
        offer_detail: input.offerDetail,
        contact: input.contact,
        plan: input.plan,
        status: 'pending',
      })
      .select()
      .single();
    if (err) { setError(err.message); return null; }
    const mapped = mapVendor(data as DBVendor);
    setVendors((prev) => [mapped, ...prev]);
    return mapped;
  }, []);

  const approveVendorService = useCallback(async (id: string) => {
    setVendors((prev) => prev.map((v) => (v.id === id ? { ...v, status: 'approved' as const } : v)));
    const { error: err } = await supabase.from('vendor_services').update({ status: 'approved' }).eq('id', id);
    if (err) setError(err.message);
  }, []);

  const approveListing = useCallback(async (id: string) => {
    const { error: err } = await supabase.from('listings').update({ status: 'approved' }).eq('id', id);
    if (err) { setError(err.message); return; }
    setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status: 'approved' as const } : l)));
  }, []);

  return {
    campuses, colleges, posts, listings, vendors, verified, campusId, loading, error,
    setVerified, setCampusId, refresh,
    addPost, vote, verifyPost, addComment,
    userEmail, isAdmin,
    addListing, addVendorService, approveVendorService, approveListing,
  };
}

export type Store = ReturnType<typeof useStore>;
