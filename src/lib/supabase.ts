/**
 * Optional Supabase configuration adapter.
 * When VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are provided in the environment,
 * this module reports Supabase as configured; otherwise the storefront transparently
 * operates with browser localStorage persistence so no credentials are faked.
 */
export interface SupabaseStatus {
  configured: boolean;
  url: string | null;
}

export function getSupabaseStatus(): SupabaseStatus {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  const configured = Boolean(url && url.trim() && key && key.trim());
  return {
    configured,
    url: configured && url ? url.trim() : null,
  };
}
