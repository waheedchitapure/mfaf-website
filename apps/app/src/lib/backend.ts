import type { Backend } from "./types";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Real database when keys are set, otherwise the in-browser demo. Loaded lazily to keep startup small. */
export async function loadBackend(): Promise<Backend> {
  if (url && key) {
    const { makeSupabaseBackend } = await import("./supabase");
    return makeSupabaseBackend(url, key);
  }
  const { demoBackend } = await import("./demo");
  return demoBackend;
}
