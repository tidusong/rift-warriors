// Cloudflare Pages Function: /api/leaderboard (GET, POST)
// Shared Leaderboard backed by Cloudflare D1 binding `env.DB`

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}

export async function onRequestGet({ env }) {
  try {
    if (!env.DB) return json({ error: "D1 not bound" }, 503);
    const { results } = await env.DB.prepare(
      "SELECT id, name, faction, difficulty, level, kills, clear_ms, mode, ts FROM leaderboard ORDER BY clear_ms ASC, level DESC LIMIT 25"
    ).all();
    return json({ entries: results || [] });
  } catch (err) {
    return json({ error: String(err.message || err) }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB) return json({ error: "D1 not bound" }, 503);
    const body = await request.json();
    const name = String(body.name || "Champion").trim().slice(0, 28);
    const faction = String(body.faction || "sunforged").slice(0, 16);
    const difficulty = String(body.difficulty || "rookie").slice(0, 16);
    const mode = String(body.mode || "campaign").slice(0, 16);
    const level = Math.max(1, Math.min(99, Math.floor(Number(body.level) || 1)));
    const kills = Math.max(0, Math.min(99999, Math.floor(Number(body.kills) || 0)));
    const clearMs = Math.max(1000, Math.min(86400000, Math.floor(Number(body.clearMs) || 60000)));
    const id = `lb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const ts = Date.now();

    await env.DB.prepare(
      "INSERT INTO leaderboard (id, name, faction, difficulty, level, kills, clear_ms, mode, ts) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).bind(id, name, faction, difficulty, level, kills, clearMs, mode, ts).run();

    return json({ entry: { id, name, faction, difficulty, level, kills, clear_ms: clearMs, mode, ts } }, 201);
  } catch (err) {
    return json({ error: String(err.message || err) }, 500);
  }
}
