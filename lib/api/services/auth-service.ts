'use client';

import type { Session, User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';

export async function getCurrentAuthUser(): Promise<User | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export function subscribeToAuthChanges(
  onSessionChange: (session: Session | null) => void,
): () => void {
  const supabase = createClient();
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    onSessionChange(session);
  });

  return () => subscription.unsubscribe();
}

/**
 * Signs out and clears the session cookies. Throws if Supabase reports an
 * error: signOut() returns errors instead of throwing, and on failure the
 * session is left in place.
 */
export async function signOutClient(): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/**
 * Waits for the browser client to finish exchanging the `?code=` in the URL, then reports
 * whether that produced a session. The client exchanges the code itself on startup
 * (`detectSessionInUrl`) and deletes the PKCE code verifier, so exchanging it again here
 * would always fail.
 */
export async function getSessionFromAuthCode(): Promise<{
  error: string | null;
}> {
  const supabase = createClient();
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();
  if (error) return { error: error.message };
  // A successful exchange removes `code` from the URL. If it's still there, the exchange
  // failed (reused/expired link, or no code verifier in this browser), and any session is
  // an older one that must not be used to reset the password.
  if (new URLSearchParams(window.location.search).has('code')) {
    return { error: 'Auth code was not exchanged' };
  }
  return { error: session ? null : 'No session from auth code' };
}
