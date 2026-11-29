// Public browser client only. Never place a Supabase secret/service-role key here.
(() => {
  const SUPABASE_URL = "https://bocofanmzeskcpodfamo.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_NFm5HCHkehiSCmw9KNhYow_iYs58eqG";
  if (!window.supabase || !window.supabase.createClient) {
    console.error("Supabase client library did not load.");
    return;
  }
  window.bbcSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
})();
