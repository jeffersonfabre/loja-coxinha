import { createClient } from "npm:@supabase/supabase-js@2.45.4";

// Anúncios da página inicial: até 2 imagens em produtos/anuncios/<slot>-<ts>.<ext>
// GET  -> lista pública [{slot,url}]
// POST -> {email,pw,action:'set',slot,dataUrl} | {email,pw,action:'remove',slot}
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (b: unknown, s = 200, extra: Record<string,string> = {}) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json", ...extra } });
const BUCKET = "coxinha-produtos", DIR = "anuncios";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { db: { schema: "coxinha" } });
  const listAll = async () => {
    const { data, error } = await sb.storage.from(BUCKET).list(DIR, { limit: 50, sortBy: { column: "name", order: "asc" } });
    if (error) throw error;
    return (data || []).filter((f) => /^[12]-/.test(f.name));
  };
  try {
    if (req.method === "GET") {
      const files = await listAll();
      const out: { slot: number; url: string }[] = [];
      for (const slot of [1, 2]) {
        const f = files.filter((x) => x.name.startsWith(slot + "-")).sort((a, b) => b.name.localeCompare(a.name))[0];
        if (f) out.push({ slot, url: sb.storage.from(BUCKET).getPublicUrl(`${DIR}/${f.name}`).data.publicUrl });
      }
      return json(out, 200, { "Cache-Control": "public, max-age=30" });
    }
    if (req.method !== "POST") return json({ error: "metodo invalido" }, 405);
    const { email, pw, action, slot, dataUrl } = await req.json();
    const { data: ok, error: e1 } = await sb.rpc("admin_login", { p_email: email, p_pw: pw });
    if (e1 || !ok) return json({ error: "acesso negado" }, 401);
    if (![1, 2].includes(Number(slot))) return json({ error: "anuncio invalido" }, 400);
    const old = (await listAll()).filter((x) => x.name.startsWith(Number(slot) + "-")).map((x) => `${DIR}/${x.name}`);
    if (action === "remove") {
      if (old.length) await sb.storage.from(BUCKET).remove(old);
      return json({ ok: true });
    }
    if (action !== "set") return json({ error: "acao invalida" }, 400);
    const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(dataUrl || ""));
    if (!m) return json({ error: "imagem invalida" }, 400);
    const bytes = Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0));
    if (bytes.length > 5 * 1024 * 1024) return json({ error: "imagem grande demais" }, 400);
    const ext = m[2] === "jpeg" ? "jpg" : m[2];
    const path = `${DIR}/${Number(slot)}-${Date.now()}.${ext}`;
    const { error: e2 } = await sb.storage.from(BUCKET).upload(path, bytes, { contentType: m[1], upsert: false, cacheControl: "31536000" });
    if (e2) return json({ error: e2.message }, 500);
    if (old.length) await sb.storage.from(BUCKET).remove(old);
    return json({ ok: true, url: sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
