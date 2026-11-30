const SUPABASE_URL = "https://wsqphhkcfanlvoanlqwq.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_JK4qtIw8FpR7WzFAv_l0Ig_TYJzGq-6";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

console.log("Supabase muvaffaqiyatli ulandi:", !!supabaseClient);
