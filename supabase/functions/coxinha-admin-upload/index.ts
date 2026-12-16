import { createClient } from "npm:@supabase/supabase-js@2.45.4";

// Recebe a foto do produto (já reduzida no navegador), confere e-mail/senha do painel e salva no bucket "coxinha-produtos".
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "use POST" }, 405);
  try {
    const { email, pw, dataUrl, id } = await req.json();
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { db: { schema: "coxinha" } });
    const { data: ok, error: e1 } = await sb.rpc("admin_login", { p_email: email, p_pw: pw });
    if (e1 || !ok) return json({ error: "acesso negado" }, 401);
    const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(dataUrl || ""));
    if (!m) return json({ error: "imagem invalida" }, 400);
    const bytes = Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0));
    if (bytes.length > 5 * 1024 * 1024) return json({ error: "imagem grande demais" }, 400);
    const ext = m[2] === "jpeg" ? "jpg" : m[2];
    const safe = String(id || "produto").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60) || "produto";
    const path = `${safe}-${Date.now()}.${ext}`;
    const { error: e2 } = await sb.storage.from("coxinha-produtos").upload(path, bytes, { contentType: m[1], upsert: false });
    if (e2) return json({ error: e2.message }, 500);
    const { data } = sb.storage.from("coxinha-produtos").getPublicUrl(path);
    return json({ url: data.publicUrl });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
