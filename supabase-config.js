
// SUPABASE CONFIGURATION

const SUPABASE_URL = "https://wsqphhkcfanlvoanlqwq.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_JK4qtIw8FpR7WzFAv_l0Ig_TYJzGq-6";

// Supabase client yaratish
if (!window.supabase) {
  throw new Error("Supabase kutubxonasi yuklanmagan!");
}

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

// Ulanishni tekshirish
console.log(
  "Supabase muvaffaqiyatli ulandi:",
  Boolean(supabaseClient)
);
