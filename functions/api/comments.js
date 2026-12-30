// Cloudflare Pages Function: /api/comments (GET, POST, DELETE)
// Shared Community Board backed by Cloudflare D1 binding `env.DB`

const VALID_CHANNELS = new Set(["general", "suggestions", "report"]);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}

export async function onRequestGet({ request, env }) {
  try {
    if (!env.DB) return json({ error: "D1 not bound" }, 503);
    const url = new URL(request.url);
    const channel = url.searchParams.get("channel") || "general";
    if (!VALID_CHANNELS.has(channel)) return json({ error: "Invalid channel" }, 400);

    const { results } = await env.DB.prepare(
      "SELECT id, channel, author, text, tag, client_id, ts FROM comments WHERE channel = ? ORDER BY ts ASC LIMIT 120"
    ).bind(channel).all();

    return json({ posts: results || [] });
  } catch (err) {
    return json({ error: String(err.message || err) }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB) return json({ error: "D1 not bound" }, 503);
    const body = await request.json();
    const channel = String(body.channel || "");
    if (!VALID_CHANNELS.has(channel)) return json({ error: "Invalid channel" }, 400);

    const author = String(body.author || "").trim().slice(0, 28);
    const text = String(body.text || "").trim().slice(0, 500);
    const tag = String(body.tag || "").trim().slice(0, 28);
    const clientId = String(body.clientId || "").trim().slice(0, 64);
    if (!author || !text) return json({ error: "Author and text required" }, 400);

    const id = `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const ts = Date.now();

    await env.DB.prepare(
      "INSERT INTO comments (id, channel, author, text, tag, client_id, ts) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).bind(id, channel, author, text, tag, clientId, ts).run();

    return json({ post: { id, channel, author, text, tag, client_id: clientId, ts } }, 201);
  } catch (err) {
    return json({ error: String(err.message || err) }, 500);
  }
}

export async function onRequestDelete({ request, env }) {
  try {
    if (!env.DB) return json({ error: "D1 not bound" }, 503);
    const url = new URL(request.url);
    const id = url.searchParams.get("id") || "";
    const clientId = url.searchParams.get("clientId") || "";
    if (!id || !clientId) return json({ error: "id and clientId required" }, 400);

    const res = await env.DB.prepare(
      "DELETE FROM comments WHERE id = ? AND client_id = ?"
    ).bind(id, clientId).run();

    return json({ deleted: (res.meta && res.meta.changes) || 0 });
  } catch (err) {
    return json({ error: String(err.message || err) }, 500);
  }
}
