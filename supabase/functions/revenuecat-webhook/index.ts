// Webhook do RevenueCat → tabela entitlements.
// Segredo: `supabase secrets set REVENUECAT_WEBHOOK_SECRET=SEU_SEGREDO_WEBHOOK`
// e o mesmo valor no header Authorization configurado no painel do RevenueCat.
import { createClient } from "npm:@supabase/supabase-js@2";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const REVOKE = new Set(["EXPIRATION", "REFUND"]);

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });
  if (req.headers.get("Authorization") !== Deno.env.get("REVENUECAT_WEBHOOK_SECRET")) {
    return new Response("unauthorized", { status: 401 });
  }

  const { event } = await req.json().catch(() => ({ event: null }));
  const userId: string | undefined = event?.app_user_id;
  // usuários anônimos (sem login no Supabase) não têm linha: ignora
  if (!event || !userId || !UUID.test(userId)) return new Response("ignored");

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  if (REVOKE.has(event.type)) {
    await db.from("entitlements").delete().eq("user_id", userId);
  } else {
    await db.from("entitlements").upsert({
      user_id: userId,
      product_id: event.product_id,
      expires_at: event.expiration_at_ms ? new Date(event.expiration_at_ms).toISOString() : null,
      updated_at: new Date().toISOString(),
    });
  }
  return new Response("ok");
});
