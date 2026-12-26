import { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Store } from '../useStore';

export function AuthBar({ store }: { store: Store }) {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
    setMsg(error ? error.message : 'Check your email for the sign-in link.');
  };

  return (
    <div className="mx-auto mt-3 flex max-w-7xl flex-wrap items-center gap-2 px-4 text-sm">
      {store.userEmail ? (
        <>
          <span>Signed in as {store.userEmail}{store.isAdmin ? ' (admin)' : ''}</span>
          <button className="btn-ghost text-xs" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </>
      ) : (
        <form onSubmit={signIn} className="flex flex-wrap items-center gap-2">
          <label htmlFor="email">Sign in to add places</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu" className="rounded-full border border-slate-200 px-3 py-1.5" />
          <button className="btn-ghost text-xs">Email me a link</button>
          <span role="status">{msg}</span>
        </form>
      )}
    </div>
  );
}
