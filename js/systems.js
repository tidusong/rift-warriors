// Rift Warriors — Loot/Inventory, Achievements, Daily Login Chest & D1-Synced Leaderboard

const GameSystems = (() => {
  const INV_KEY = "rift_warriors_inv_v1";
  const ACH_KEY = "rift_warriors_ach_v1";
  const DAILY_KEY = "rift_warriors_daily_v1";
  const LB_KEY = "rift_warriors_lb_v1";
  const PERK_KEY = "rift_warriors_perks_v1";

  const PERK_DEFS = [
    { id: "crit",      icon: "🗡️", name: "Keen Edge",      max: 5, desc: "+5% Crit Chance per rank" },
    { id: "lifesteal", icon: "🩸", name: "Vampiric Blade", max: 5, desc: "+4% HP Lifesteal on hit per rank" },
    { id: "quickstep", icon: "💨", name: "Quickstep",      max: 5, desc: "-0.25s Dodge Roll Cooldown per rank" },
    { id: "fortune",   icon: "💰", name: "Fortune Seeker", max: 5, desc: "+20% Gold Drops per rank" },
    { id: "ironwill",  icon: "🛡️", name: "Iron Will",      max: 5, desc: "+20 Max HP per rank" },
    { id: "haste",     icon: "⚡", name: "Battle Haste",   max: 5, desc: "+7% Move Speed per rank" }
  ];
  let perks = { crit: 0, lifesteal: 0, quickstep: 0, fortune: 0, ironwill: 0, haste: 0 };

  let inv = { bag: [], equipped: { weapon: null, armor: null, relic: null } };
  let unlockedAch = {};

  function load() {
    try {
      const rInv = typeof localStorage !== "undefined" ? localStorage.getItem(INV_KEY) : null;
      if (rInv) {
        const parsed = JSON.parse(rInv);
        inv = {
          bag: Array.isArray(parsed.bag) ? parsed.bag : [],
          equipped: parsed.equipped || { weapon: null, armor: null, relic: null }
        };
      }
      const rAch = typeof localStorage !== "undefined" ? localStorage.getItem(ACH_KEY) : null;
      if (rAch) unlockedAch = JSON.parse(rAch) || {};
      const rPerk = typeof localStorage !== "undefined" ? localStorage.getItem(PERK_KEY) : null;
      if (rPerk) perks = { ...perks, ...(JSON.parse(rPerk) || {}) };
    } catch (_) {}
  }

  function savePerks() {
    try { if (typeof localStorage !== "undefined") localStorage.setItem(PERK_KEY, JSON.stringify(perks)); } catch (_) {}
  }

  function getSpentPerks() {
    return Object.values(perks).reduce((a, b) => a + (Number(b) || 0), 0);
  }

  function getPerkBonus() {
    return {
      crit: (perks.crit || 0) * 0.05,
      lifesteal: (perks.lifesteal || 0) * 0.04,
      dodgeCdCut: (perks.quickstep || 0) * 0.25,
      goldMul: 1 + (perks.fortune || 0) * 0.20,
      hp: (perks.ironwill || 0) * 20,
      spdMul: 1 + (perks.haste || 0) * 0.07
    };
  }

  function renderPerks(playerLevel, onChange) {
    const listEl = document.getElementById("perksList");
    const ptsEl = document.getElementById("perksPointsLeft");
    if (!listEl) return;
    const totalPts = Math.max(0, (playerLevel || 1));
    const left = Math.max(0, totalPts - getSpentPerks());
    if (ptsEl) ptsEl.textContent = `${left} Point${left === 1 ? "" : "s"} Available`;
    listEl.innerHTML = "";
    PERK_DEFS.forEach((pd) => {
      const rank = perks[pd.id] || 0;
      const maxed = rank >= pd.max;
      const canBuy = !maxed && left > 0;
      const card = document.createElement("div");
      card.className = "comment-card" + (maxed ? " own" : "");
      card.innerHTML = `
        <div class="comment-meta">
          <span class="comment-author">${pd.icon} ${pd.name} <span class="comment-tag">Rank ${rank} / ${pd.max}</span></span>
          <button class="pause-btn ${canBuy ? "accent" : ""}" style="padding:4px 12px;font-size:12px;" ${canBuy ? "" : "disabled"}>
            ${maxed ? "Maxed" : "+ Upgrade"}
          </button>
        </div>
        <div class="comment-text">${pd.desc}</div>
      `;
      if (canBuy) {
        card.querySelector("button").addEventListener("click", () => {
          perks[pd.id] = rank + 1;
          savePerks();
          if (onChange) onChange(pd);
          renderPerks(playerLevel, onChange);
        });
      }
      listEl.appendChild(card);
    });
  }

  function showProfile(entry) {
    const ov = document.getElementById("profileOverlay");
    const body = document.getElementById("profileBody");
    if (!ov || !body || !entry) return;
    const isAsh = entry.faction === "ashbound";
    const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    body.innerHTML = `
      <div style="display:flex;align-items:center;gap:14px;padding:8px 4px;">
        <div class="portrait ${isAsh ? "ashbound" : ""}" style="width:58px;height:58px;font-size:28px;">${isAsh ? "🔥" : "☀"}</div>
        <div>
          <div style="font-size:20px;font-weight:800;color:#fff3d1;">${esc(entry.name || entry.username || "Champion")}</div>
          <div style="font-size:13px;color:${isAsh ? "#ff9c7a" : "#ffd97d"};font-weight:700;">
            ${isAsh ? "Ashbound Clan" : "Sunforged Knights"} • Lv.${entry.level || 1}
          </div>
        </div>
      </div>
      <div class="admin-row"><span class="admin-time">Mode / Location</span><strong style="color:#eef1f7;">${esc(entry.location || (entry.mode === "raid" ? "Rift Raids" : "Expedition"))}</strong></div>
      ${entry.difficulty ? `<div class="admin-row"><span class="admin-time">Difficulty</span><strong style="color:#f6d584;text-transform:capitalize;">${esc(entry.difficulty)}</strong></div>` : ""}
      ${typeof entry.kills === "number" ? `<div class="admin-row"><span class="admin-time">Kills</span><strong style="color:#7ee3a2;">${entry.kills}</strong></div>` : ""}
      ${entry.clear_ms || entry.clearMs ? `<div class="admin-row"><span class="admin-time">Best Clear Time</span><strong style="color:#a8dcff;">${formatMs(entry.clear_ms || entry.clearMs)}</strong></div>` : ""}
    `;
    ov.classList.add("active");
  }

  function saveInv() {
    try { if (typeof localStorage !== "undefined") localStorage.setItem(INV_KEY, JSON.stringify(inv)); } catch (_) {}
  }
  function saveAch() {
    try { if (typeof localStorage !== "undefined") localStorage.setItem(ACH_KEY, JSON.stringify(unlockedAch)); } catch (_) {}
  }

  function rollLoot(minRarity = "common") {
    if (typeof LOOT_ITEMS === "undefined") return null;
    const rank = { common: 0, rare: 1, epic: 2, mythic: 3 };
    const minR = rank[minRarity] || 0;
    let pool = LOOT_ITEMS.filter((it) => (rank[it.rarity] || 0) >= minR);
    if (minRarity === "common") {
      const roll = Math.random();
      const target = roll > 0.96 ? "mythic" : roll > 0.86 ? "epic" : roll > 0.50 ? "rare" : "common";
      const sub = LOOT_ITEMS.filter((it) => it.rarity === target);
      if (sub.length) pool = sub;
    }
    const base = pool[Math.floor(Math.random() * pool.length)];
    return base ? { ...base, uid: `g_${Date.now()}_${Math.floor(Math.random() * 9999)}` } : null;
  }

  function addItem(item) {
    if (!item) return;
    inv.bag.push(item);
    saveInv();
  }

  function getGearBonus() {
    const out = { dmg: 0, hp: 0, spd: 0, crit: 0 };
    for (const slot of ["weapon", "armor", "relic"]) {
      const it = inv.equipped[slot];
      if (!it) continue;
      out.dmg += it.dmg || 0;
      out.hp += it.hp || 0;
      out.spd += it.spd || 0;
      out.crit += it.crit || 0;
    }
    return out;
  }

  function equipItem(uid, onChange) {
    const idx = inv.bag.findIndex((i) => i.uid === uid);
    if (idx === -1) return;
    const item = inv.bag.splice(idx, 1)[0];
    const prev = inv.equipped[item.slot];
    if (prev) inv.bag.push(prev);
    inv.equipped[item.slot] = item;
    saveInv();
    if (onChange) onChange(item);
    renderBag(onChange);
  }

  function renderBag(onChange) {
    const eqEl = document.getElementById("bagEquipped");
    const listEl = document.getElementById("bagList");
    if (!eqEl || !listEl) return;

    eqEl.innerHTML = ["weapon", "armor", "relic"].map((slot) => {
      const it = inv.equipped[slot];
      return `<div class="eq-slot ${it ? `rarity-${it.rarity}` : ""}">
        <strong>${slot}</strong>
        ${it ? `${it.icon} ${it.name}` : "Empty"}
      </div>`;
    }).join("");

    listEl.innerHTML = "";
    if (inv.bag.length === 0) {
      listEl.innerHTML = `<div class="comment-empty">No gear in bag yet. Defeat enemies, smash crates, or open Treasure Vault chests!</div>`;
      return;
    }
    inv.bag.forEach((it) => {
      const card = document.createElement("div");
      card.className = `comment-card rarity-${it.rarity}`;
      const stats = [
        it.dmg ? `+${it.dmg} DMG` : "",
        it.hp ? `+${it.hp} HP` : "",
        it.spd ? `+${it.spd} SPD` : "",
        it.crit ? `+${Math.round(it.crit * 100)}% CRIT` : ""
      ].filter(Boolean).join(" • ");
      card.innerHTML = `
        <div class="comment-meta">
          <span class="comment-author">${it.icon} ${it.name}${it.plus ? ` +${it.plus}` : ""} <span class="comment-tag">${it.rarity}</span></span>
          <div style="display:flex;gap:6px;">
            <button class="pause-btn btn-enchant" style="padding:4px 9px;font-size:11px;" ${(it.plus || 0) >= (it.rarity === "mythic" ? 5 : 3) ? "disabled" : ""}>${(it.plus || 0) >= (it.rarity === "mythic" ? 5 : 3) ? "MAX" : "✨ +1 (120g)"}</button>
            <button class="pause-btn accent btn-equip" style="padding:4px 10px;font-size:11.5px;">Equip</button>
          </div>
        </div>
        <div class="comment-text">${it.slot.toUpperCase()} • ${stats}</div>
      `;
      card.querySelector(".btn-equip").addEventListener("click", () => equipItem(it.uid, onChange));
      const enchBtn = card.querySelector(".btn-enchant");
      if (enchBtn && (it.plus || 0) < (it.rarity === "mythic" ? 5 : 3)) {
        enchBtn.addEventListener("click", () => {
          if (onChange) onChange(it, "enchant");
        });
      }
      listEl.appendChild(card);
    });
  }

  function unlockAch(id, toastFn, rewardGoldFn) {
    if (unlockedAch[id] || typeof ACHIEVEMENTS === "undefined") return false;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return false;
    unlockedAch[id] = true;
    saveAch();
    if (rewardGoldFn) rewardGoldFn(def.reward);
    if (toastFn) toastFn(`🏆 Achievement: ${def.name} (+${def.reward}g)!`);
    return true;
  }

  function renderAch() {
    const listEl = document.getElementById("achList");
    if (!listEl || typeof ACHIEVEMENTS === "undefined") return;
    listEl.innerHTML = "";
    ACHIEVEMENTS.forEach((a) => {
      const done = !!unlockedAch[a.id];
      const card = document.createElement("div");
      card.className = "comment-card" + (done ? " own" : "");
      card.innerHTML = `
        <div class="comment-meta">
          <span class="comment-author">${done ? a.icon : "🔒"} ${a.name}</span>
          <span class="comment-tag ${done ? "tag-idea" : ""}">${done ? "Unlocked" : `+${a.reward}g`}</span>
        </div>
        <div class="comment-text">${a.desc}</div>
      `;
      listEl.appendChild(card);
    });
  }

  function isDailyClaimed() {
    try {
      const today = new Date().toISOString().slice(0, 10);
      return typeof localStorage !== "undefined" && localStorage.getItem(DAILY_KEY) === today;
    } catch (_) {
      return false;
    }
  }

  function markDailyClaimed() {
    try {
      const today = new Date().toISOString().slice(0, 10);
      if (typeof localStorage !== "undefined") localStorage.setItem(DAILY_KEY, today);
    } catch (_) {}
  }

  function formatMs(ms) {
    const sec = Math.max(1, Math.round(ms / 1000));
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  }

  async function submitScore(entry) {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(LB_KEY) : null;
      const arr = raw ? JSON.parse(raw) : [];
      arr.push({ ...entry, clear_ms: entry.clearMs, ts: Date.now() });
      arr.sort((a, b) => a.clear_ms - b.clear_ms);
      if (typeof localStorage !== "undefined") localStorage.setItem(LB_KEY, JSON.stringify(arr.slice(0, 20)));
    } catch (_) {}
    if (typeof fetch !== "undefined") {
      try {
        await fetch("/api/leaderboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry)
        });
      } catch (_) {}
    }
  }

  async function renderLeaderboard() {
    const listEl = document.getElementById("leaderList");
    if (!listEl) return;
    let entries = [];
    try {
      if (typeof fetch !== "undefined") {
        const res = await fetch("/api/leaderboard");
        if (res.ok) {
          const j = await res.json();
          if (Array.isArray(j.entries)) entries = j.entries;
        }
      }
    } catch (_) {}
    if (entries.length === 0) {
      try {
        const raw = typeof localStorage !== "undefined" ? localStorage.getItem(LB_KEY) : null;
        if (raw) entries = JSON.parse(raw) || [];
      } catch (_) {}
    }
    listEl.innerHTML = "";
    if (entries.length === 0) {
      listEl.innerHTML = `<div class="comment-empty">No cleared dungeon runs yet. Beat a Boss Guardian to claim #1!</div>`;
      return;
    }
    entries.forEach((e, i) => {
      const card = document.createElement("div");
      card.className = "comment-card" + (i === 0 ? " own" : "");
      card.innerHTML = `
        <div class="comment-meta">
          <span class="comment-author" style="cursor:pointer;text-decoration:underline dotted;" title="View Profile">#${i + 1} ${e.name} <span class="comment-tag">${e.difficulty}</span></span>
          <span class="comment-time">${formatMs(e.clear_ms || e.clearMs || 60000)} • Lv ${e.level}</span>
        </div>
        <div class="comment-text">${e.faction === "ashbound" ? "🔥 Ashbound" : "☀ Sunforged"} • ${e.mode === "raid" ? "Rift Raids" : "Expedition"} • ${e.kills || 0} kills</div>
      `;
      const au = card.querySelector && card.querySelector(".comment-author");
      if (au && au.addEventListener) au.addEventListener("click", () => showProfile(e));
      listEl.appendChild(card);
    });
  }

  load();
  return {
    rollLoot,
    addItem,
    getGearBonus,
    getPerkBonus,
    renderPerks,
    showProfile,
    renderBag,
    unlockAch,
    renderAch,
    isDailyClaimed,
    markDailyClaimed,
    submitScore,
    renderLeaderboard
  };
})();
