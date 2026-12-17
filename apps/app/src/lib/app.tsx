import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { loadBackend } from "./backend";
import type { Backend, Session } from "./types";

interface AppState {
  backend: Backend;
  session: Session | null;
  /** Bumps after every change so lists reload. */
  version: number;
  changed: () => void;
  toast: (msg: string) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: (ready: { loading: boolean; session: Session | null }) => ReactNode }) {
  const [backend, setBackend] = useState<Backend | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let off = () => {};
    loadBackend().then(async (b) => {
      setBackend(b);
      const refresh = async () => {
        setSession(await b.getSession().catch(() => null));
        setLoading(false);
      };
      off = b.onAuthChange(refresh);
      await refresh();
    });
    return () => off();
  }, []);

  const changed = useCallback(() => setVersion((v) => v + 1), []);
  const toast = useCallback((msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage((m) => (m === msg ? null : m)), 3000);
  }, []);

  if (!backend) return <Splash />;
  return (
    <Ctx.Provider value={{ backend, session, version, changed, toast }}>
      {children({ loading, session })}
      {message && (
        <div role="status" className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-sm rounded-2xl bg-navy-900 px-4 py-3 text-center text-[15px] text-gold-100 shadow-2xl lg:bottom-8">
          {message}
        </div>
      )}
    </Ctx.Provider>
  );
}

export function useApp() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useApp outside provider");
  return c;
}

/** Loads data and reloads it whenever something changes. */
export function useData<T>(load: (b: Backend) => Promise<T>, initial: T) {
  const { backend, version } = useApp();
  const [data, setData] = useState<T>(initial);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    load(backend)
      .then((d) => alive && (setData(d), setError(null)))
      .catch((e: Error) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backend, version]);
  return { data, error, loading };
}

export function Splash() {
  return (
    <div className="grid min-h-svh place-items-center bg-navy-900">
      <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="" className="h-20 w-20 animate-pulse rounded-[22%]" />
    </div>
  );
}
