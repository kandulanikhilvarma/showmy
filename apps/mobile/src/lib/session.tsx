import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { getSetup, type Setup } from "./data";
import { configured, supabase } from "./supabase";

// Who is signed in and which path is active. The root layout routes on these.

type SessionState = {
  // undefined while loading
  session: Session | null | undefined;
  setup: Setup | null | undefined;
  setupFailed: boolean;
  reloadSetup: () => Promise<void>;
};

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(configured ? undefined : null);
  const [loaded, setLoaded] = useState<{ userId: string; setup: Setup | null } | null>(null);
  const [failedFor, setFailedFor] = useState<string | null>(null);
  const userId = session?.user.id ?? null;

  useEffect(() => {
    if (!configured) return;
    const auth = supabase().auth;
    auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const reloadSetup = useCallback(async () => {
    if (!userId) return;
    try {
      const next = await getSetup(userId);
      setLoaded({ userId, setup: next });
      setFailedFor(null);
    } catch {
      setFailedFor(userId);
    }
  }, [userId]);

  // Load when the person changes. Token refreshes keep the same user id.
  useEffect(() => {
    if (!userId) return;
    let live = true;
    getSetup(userId).then(
      (next) => {
        if (!live) return;
        setLoaded({ userId, setup: next });
        setFailedFor(null);
      },
      () => {
        if (live) setFailedFor(userId);
      },
    );
    return () => {
      live = false;
    };
  }, [userId]);

  // Setup belongs to one person: a different (or no) user never sees it.
  const setup =
    session === undefined ? undefined : !userId ? null : loaded?.userId === userId ? loaded.setup : undefined;
  const setupFailed = !!userId && failedFor === userId && setup === undefined;

  return (
    <SessionContext.Provider value={{ session, setup, setupFailed, reloadSetup }}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}

// For screens behind the signed-in guard, where both are known to exist.
export function useSignedIn() {
  const { session, setup, reloadSetup } = useSession();
  if (!session) throw new Error("useSignedIn used while signed out");
  return { userId: session.user.id, email: session.user.email ?? null, setup: setup ?? null, reloadSetup };
}
