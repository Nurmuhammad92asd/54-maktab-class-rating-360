
console.log("1. Supabase konfiguratsiyasi boshlandi");

(function () {
  const SUPABASE_URL =
    "https://wsqphhkcfanlvoanlqwq.supabase.co";

  const SUPABASE_ANON_KEY =
    "sb_publishable_JK4qtIw8FpR7WzFAv_l0Ig_TYJzGq-6";

  // Supabase kutubxonasi mavjudligini tekshirish
  if (!window.supabase) {
    console.error("Supabase CDN yuklanmagan!");
    window.supabaseConfigError =
      "Supabase CDN yuklanmagan. Internet yoki CDN manzilini tekshiring.";
    return;
  }

  try {
    // Client yaratish
    window.supabaseClient = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_ANON_KEY
    );

    console.log("2. Supabase client yaratildi");
    console.log("3. Client mavjud:", !!window.supabaseClient);

  } catch (error) {
    console.error("Supabase yaratish xatosi:", error);

    window.supabaseConfigError = error.message;
  }
})();
