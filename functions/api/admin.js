// Cloudflare Pages Function: /api/admin (GET, POST)
// Tracks live player presence (last 60s) and recent join history (last 50) in D1 `env.DB`.

const ADMIN_PASS = "DanCode";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}

async function ensureTables(db) {
  await db.batch([
    db.prepare(
      `CREATE TABLE IF NOT EXISTS page_views (
        id TEXT PRIMARY KEY,
        views INTEGER DEFAULT 0,
        updated_ts INTEGER NOT NULL
      )`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS announcements (
        id TEXT PRIMARY KEY,
        text TEXT NOT NULL,
        ts INTEGER NOT NULL
      )`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS player_identities (
        client_id TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        created_ts INTEGER NOT NULL
      )`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS presence (
        client_id TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        faction TEXT,
        level INTEGER DEFAULT 1,
        location TEXT,
        last_seen INTEGER NOT NULL
      )`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS player_history (
        id TEXT PRIMARY KEY,
        client_id TEXT NOT NULL,
        username TEXT NOT NULL,
        faction TEXT,
        level INTEGER DEFAULT 1,
        location TEXT,
        joined_ts INTEGER NOT NULL
      )`
    )
  ]);
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB) return json({ error: "D1 not bound" }, 503);
    await ensureTables(env.DB);
    const body = await request.json();
    if (body && body.action === "pageview") {
      const now = Date.now();
      await env.DB.prepare(
        `INSERT INTO page_views (id, views, updated_ts)
         VALUES ('total', 1, ?)
         ON CONFLICT(id) DO UPDATE SET
           views = page_views.views + 1,
           updated_ts = excluded.updated_ts`
      ).bind(now).run();
      const row = await env.DB.prepare(`SELECT views FROM page_views WHERE id = 'total'`).first();
      return json({ ok: true, views: row ? Number(row.views) : 1 });
    }
    if (body && body.action === "broadcast") {
      const pass = request.headers.get("x-admin-pass") || "";
      if (pass !== ADMIN_PASS) return json({ error: "Unauthorized" }, 401);
      const text = String(body.text || "").trim().slice(0, 180);
      if (!text) return json({ error: "Announcement text required" }, 400);
      const now = Date.now();
      const id = `an_${now}_${Math.random().toString(36).slice(2, 6)}`;
      await env.DB.prepare(
        `INSERT INTO announcements (id, text, ts) VALUES (?, ?, ?)`
      ).bind(id, text, now).run();
      return json({ ok: true, announcement: { id, text, ts: now } }, 201);
    }
    const clientId = String(body.clientId || "anon").trim().slice(0, 64);
    const username = String(body.username || "").trim().slice(0, 28);
    if (!username) return json({ error: "Username required" }, 400);
    const faction = String(body.faction || "sunforged").slice(0, 16);
    const level = Math.max(1, Math.min(99, Math.floor(Number(body.level) || 1)));
    const location = String(body.location || "Village").trim().slice(0, 40);
    const isJoin = !!body.isJoin;
    const now = Date.now();
    const secretUser = String(env.ADMIN_SECRET_USER || "").trim();

    // Server-side permanent username lock per client_id (cannot be overwritten!)
    const existing = await env.DB.prepare(
      `SELECT username FROM player_identities WHERE client_id = ?`
    ).bind(clientId).first();
    let lockedName = existing && existing.username ? String(existing.username) : "";
    if (!lockedName) {
      await env.DB.prepare(
        `INSERT OR IGNORE INTO player_identities (client_id, username, created_ts) VALUES (?, ?, ?)`
      ).bind(clientId, username, now).run();
      lockedName = username;
    }

    const autoAdmin = secretUser.length > 0 && (lockedName === secretUser || username === secretUser);

    await env.DB.prepare(
      `INSERT INTO presence (client_id, username, faction, level, location, last_seen)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(client_id) DO UPDATE SET
         username = excluded.username,
         faction = excluded.faction,
         level = excluded.level,
         location = excluded.location,
         last_seen = excluded.last_seen`
    ).bind(clientId, lockedName, faction, level, location, now).run();

    if (isJoin) {
      const id = `jh_${now}_${Math.random().toString(36).slice(2, 8)}`;
      await env.DB.prepare(
        `INSERT INTO player_history (id, client_id, username, faction, level, location, joined_ts)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(id, clientId, lockedName, faction, level, location, now).run();
    }

    const annRow = await env.DB.prepare(
      `SELECT id, text, ts FROM announcements WHERE ts >= ? ORDER BY ts DESC LIMIT 1`
    ).bind(now - 600000).first();

    return json({ ok: true, ts: now, username: lockedName, locked: true, autoAdmin, announcement: annRow || null });
  } catch (err) {
    return json({ error: String(err.message || err) }, 500);
  }
}

export async function onRequestPatch({ request, env }) {
  try {
    if (!env.DB) return json({ error: "D1 not bound" }, 503);
    const pass = request.headers.get("x-admin-pass") || "";
    if (pass !== ADMIN_PASS) return json({ error: "Unauthorized" }, 401);
    await ensureTables(env.DB);
    const body = await request.json();
    const clientId = String(body.clientId || "").trim().slice(0, 64);
    const newUsername = String(body.newUsername || "").trim().slice(0, 24);
    if (!clientId || newUsername.length < 2) {
      return json({ error: "Valid clientId and username (2-24 chars) required" }, 400);
    }
    const now = Date.now();
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO player_identities (client_id, username, created_ts)
         VALUES (?, ?, ?)
         ON CONFLICT(client_id) DO UPDATE SET username = excluded.username`
      ).bind(clientId, newUsername, now),
      env.DB.prepare(
        `UPDATE presence SET username = ? WHERE client_id = ?`
      ).bind(newUsername, clientId),
      env.DB.prepare(
        `UPDATE player_history SET username = ? WHERE client_id = ?`
      ).bind(newUsername, clientId)
    ]);
    return json({ ok: true, clientId, username: newUsername });
  } catch (err) {
    return json({ error: String(err.message || err) }, 500);
  }
}

export async function onRequestGet({ request, env }) {
  try {
    if (!env.DB) return json({ error: "D1 not bound" }, 503);
    const pass = request.headers.get("x-admin-pass") || "";
    if (pass !== ADMIN_PASS) return json({ error: "Unauthorized" }, 401);
    await ensureTables(env.DB);
    const cutoff = Date.now() - 60000;

    const [liveRes, histRes, pvRow] = await Promise.all([
      env.DB.prepare(
        `SELECT client_id, username, faction, level, location, last_seen
         FROM presence
         WHERE last_seen >= ?
         ORDER BY last_seen DESC
         LIMIT 100`
      ).bind(cutoff).all(),
      env.DB.prepare(
        `SELECT id, client_id, username, faction, level, location, joined_ts
         FROM player_history
         ORDER BY joined_ts DESC
         LIMIT 50`
      ).all(),
      env.DB.prepare(`SELECT views FROM page_views WHERE id = 'total'`).first()
    ]);

    const livePlayers = liveRes.results || [];
    const history = histRes.results || [];
    return json({
      liveCount: livePlayers.length,
      totalViews: pvRow ? Number(pvRow.views) : 0,
      livePlayers,
      history,
      serverTs: Date.now()
    });
  } catch (err) {
    return json({ error: String(err.message || err) }, 500);
  }
}
