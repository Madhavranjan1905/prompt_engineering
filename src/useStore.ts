import { useCallback, useEffect, useState } from 'react';
import { INITIAL_LISTINGS, INITIAL_POSTS, type CampusId, type Listing, type Post } from './data';

const KEY = 'uni-local-state-v1';

interface Persisted {
  posts: Post[];
  listings: Listing[];
  verified: boolean;
  campusId: CampusId;
}

function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Persisted;
      if (Array.isArray(parsed.posts) && Array.isArray(parsed.listings)) return parsed;
    }
  } catch {
    // fall through to fresh seed
  }
  return {
    posts: INITIAL_POSTS,
    listings: INITIAL_LISTINGS,
    verified: false,
    campusId: 'rajiv-gandhi-nagar',
  };
}

export function useStore() {
  const [state, setState] = useState<Persisted>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // storage full / unavailable — app still works in memory
    }
  }, [state]);

  const addPost = useCallback((post: Post) => {
    setState((s) => ({ ...s, posts: [post, ...s.posts] }));
  }, []);

  const upvote = useCallback((id: string) => {
    setState((s) => ({ ...s, posts: s.posts.map((p) => (p.id === id ? { ...p, upvotes: p.upvotes + 1 } : p)) }));
  }, []);

  const markHelpful = useCallback((id: string) => {
    setState((s) => ({ ...s, posts: s.posts.map((p) => (p.id === id ? { ...p, helpful: p.helpful + 1 } : p)) }));
  }, []);

  const markOutdated = useCallback((id: string) => {
    setState((s) => ({ ...s, posts: s.posts.map((p) => (p.id === id ? { ...p, outdated: p.outdated + 1 } : p)) }));
  }, []);

  const verifyPost = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.id === id && p.pending
          ? { ...p, pending: false, peerVerified: true, upvotes: p.upvotes + 1 }
          : p
      ),
    }));
  }, []);

  const addComment = useCallback((id: string, author: string, text: string) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.id === id
          ? { ...p, comments: [...p.comments, { id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, author, text, createdAt: Date.now() }] }
          : p
      ),
    }));
  }, []);

  const setVerified = useCallback((verified: boolean) => {
    setState((s) => ({ ...s, verified }));
  }, []);

  const setCampus = useCallback((campusId: CampusId) => {
    setState((s) => ({ ...s, campusId }));
  }, []);

  const resetDemo = useCallback(() => {
    localStorage.removeItem(KEY);
    setState({ posts: INITIAL_POSTS, listings: INITIAL_LISTINGS, verified: false, campusId: 'rajiv-gandhi-nagar' });
  }, []);

  return {
    ...state,
    addPost,
    upvote,
    markHelpful,
    markOutdated,
    verifyPost,
    addComment,
    setVerified,
    setCampus,
    resetDemo,
  };
}

export type Store = ReturnType<typeof useStore>;
