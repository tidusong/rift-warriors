// Rift Warriors — Pets, Cosmetics/Skins, Daily Quests, Mutators & Endless Records

const RiftExtras = (() => {
  const META_KEY = "rift_warriors_meta_v1";

  const PETS = [
    { id: "none",   icon: "—",  name: "No Pet",       cost: 0,   color: "",        buff: "None" },
    { id: "sprite", icon: "✨", name: "Sun Sprite",   cost: 120, color: "#ffe169", buff: "Auto-loot coins • +10% Gold" },
    { id: "dragon", icon: "🐉", name: "Mini Dragon",  cost: 280, color: "#ff6b3d", buff: "Auto-loot coins • +8 Damage" },
    { id: "owl",    icon: "🦉", name: "Crystal Owl",  cost: 350, color: "#7ce8ff", buff: "Auto-loot coins • +12% Energy Regen" },
    { id: "imp",    icon: "🔥", name: "Ember Imp",    cost: 480, color: "#ff9d42", buff: "Auto-loot coins • +10% Speed" }
  ];

  const SKINS = [
    { id: "default", icon: "🛡️", name: "Default Gear",   cost: 0,   cloak: null,      crown: false, trail: null },
    { id: "royal",   icon: "👑", name: "Royal Sovereign", cost: 220, cloak: "#c92e36", crown: true,  trail: "#ffd95c" },
    { id: "prism",   icon: "💎", name: "Prism Mystic",    cost: 340, cloak: "#9d6bff", crown: false, trail: "#7efaff" },
    { id: "ember",   icon: "🌋", name: "Inferno Champion",cost: 450, cloak: "#ff5a1f", crown: true,  trail: "#ff8833" }
  ];

  const MUTATORS = [
    { id: "none",   label: "Normal",       desc: "Standard dungeon rules." },
    { id: "turbo",  label: "⚡ Turbo",     desc: "+30% Move Speed for everyone • +25% Gold" },
    { id: "glass",  label: "💥 Glass",     desc: "2x Damage dealt & taken • +50% Gold" },
    { id: "gold",   label: "💰 Gold Rush", desc: "3x Gold Drops • Enemies +20% HP" }
  ];

  let meta = {
    ownedPets: ["none"],
    activePet: "none",
    ownedSkins: ["default"],
    activeSkin: "default",
    bestEndlessWave: 0,
    ascensionTier: 0,
    mythicShards: 0,
    bestRiftFloor: 0,
    sanctuary: { statue: 0, fountain: 0, forge: 0 },
    mutator: "none",
    daily: { day: "", kills: 0, stomps: 0, crates: 0, claimed: {} }
  };

  function todayStr() { return new Date().toISOString().slice(0, 10); }

  function load() {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(META_KEY) : null;
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === "object") meta = { ...meta, ...p };
      }
    } catch (_) {}
    if (!meta.daily || meta.daily.day !== todayStr()) {
      meta.daily = { day: todayStr(), kills: 0, stomps: 0, crates: 0, claimed: {} };
    }
  }

  function save() {
    try { if (typeof localStorage !== "undefined") localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (_) {}
  }

  function getActivePet() { return PETS.find((p) => p.id === meta.activePet) || PETS[0]; }
  function getActiveSkin() { return SKINS.find((s) => s.id === meta.activeSkin) || SKINS[0]; }
  function getMutator() { return MUTATORS.find((m) => m.id === meta.mutator) || MUTATORS[0]; }
  function cycleMutator() {
    const idx = MUTATORS.findIndex((m) => m.id === meta.mutator);
    meta.mutator = MUTATORS[(idx + 1) % MUTATORS.length].id;
    save();
    return getMutator();
  }

  function recordDaily(kind, amt = 1) {
    if (!meta.daily || meta.daily.day !== todayStr()) {
      meta.daily = { day: todayStr(), kills: 0, stomps: 0, crates: 0, claimed: {} };
    }
    meta.daily[kind] = (meta.daily[kind] || 0) + amt;
    save();
  }

  function recordEndlessWave(wave) {
    if (wave > (meta.bestEndlessWave || 0)) {
      meta.bestEndlessWave = wave;
      save();
      return true;
    }
    return false;
  }

  function getAscensionTier() { return meta.ascensionTier || 0; }
  function getAscensionMul() {
    const t = getAscensionTier();
    return {
      hp: 1 + t * 0.45,
      dmg: 1 + t * 0.30,
      gold: 1 + t * 0.50,
      xp: 1 + t * 0.40
    };
  }
  function ascend() {
    meta.ascensionTier = (meta.ascensionTier || 0) + 1;
    meta.mythicShards = (meta.mythicShards || 0) + 2;
    save();
    return meta.ascensionTier;
  }
  function addShards(n) {
    meta.mythicShards = Math.max(0, (meta.mythicShards || 0) + n);
    save();
  }
  function getShards() { return meta.mythicShards || 0; }
  function recordRiftFloor(floor) {
    if (floor > (meta.bestRiftFloor || 0)) { meta.bestRiftFloor = floor; save(); return true; }
    return false;
  }
  function getSanctuaryBonus() {
    const s = meta.sanctuary || { statue: 0, fountain: 0, forge: 0 };
    return {
      dmgMul: 1 + (s.statue || 0) * 0.05,
      wishDiscount: (s.fountain || 0) * 2,
      energyMul: 1 + (s.forge || 0) * 0.12
    };
  }
  function renderSanctuary(getGold, spendGold, toastFn) {
    const list = document.getElementById("sanctuaryList");
    const shEl = document.getElementById("sanctuaryShards");
    if (shEl) shEl.textContent = `💠 ${getShards()} Mythic Shards • Asc ${getAscensionTier()}`;
    if (!list) return;
    if (!meta.sanctuary) meta.sanctuary = { statue: 0, fountain: 0, forge: 0 };
    const defs = [
      { key: "statue",   icon: "🗿", name: "Hero's Statue",  desc: "+5% Permanent Damage per rank" },
      { key: "fountain", icon: "⛲", name: "Grand Fountain", desc: "-2g Wishing cost & richer blessings per rank" },
      { key: "forge",    icon: "🔥", name: "Golden Forge",   desc: "+12% Energy Regen per rank" }
    ];
    list.innerHTML = "";
    defs.forEach((d) => {
      const lv = meta.sanctuary[d.key] || 0;
      const maxed = lv >= 3;
      const gCost = (lv + 1) * 260;
      const sCost = lv + 1;
      const canBuy = !maxed && getGold() >= gCost && getShards() >= sCost;
      const card = document.createElement("div");
      card.className = "comment-card" + (maxed ? " own" : "");
      card.innerHTML = `
        <div class="comment-meta">
          <span class="comment-author">${d.icon} ${d.name} <span class="comment-tag">Lv ${lv} / 3</span></span>
          <button class="pause-btn ${canBuy ? "accent" : ""}" style="padding:4px 12px;font-size:12px;" ${canBuy ? "" : "disabled"}>
            ${maxed ? "Maxed" : `${gCost}g + ${sCost}💠`}
          </button>
        </div>
        <div class="comment-text">${d.desc}</div>`;
      if (canBuy) {
        card.querySelector("button").addEventListener("click", () => {
          spendGold(gCost);
          addShards(-sCost);
          meta.sanctuary[d.key] = lv + 1;
          save();
          toastFn(`Upgraded ${d.icon} ${d.name} to Lv ${lv + 1}!`);
          renderSanctuary(getGold, spendGold, toastFn);
        });
      }
      list.appendChild(card);
    });
  }

  function renderPetShop(getGold, spendGold, toastFn) {
    const list = document.getElementById("petShopList");
    if (!list) return;
    list.innerHTML = `<div class="admin-section-title" style="padding:4px 0;">🐾 Collectible Pets</div>`;
    PETS.forEach((pet) => {
      const owned = meta.ownedPets.includes(pet.id);
      const eq = meta.activePet === pet.id;
      const card = document.createElement("div");
      card.className = "comment-card" + (eq ? " own" : "");
      card.innerHTML = `
        <div class="comment-meta">
          <span class="comment-author">${pet.icon} ${pet.name}</span>
          <button class="pause-btn ${eq ? "" : "accent"}" style="padding:4px 12px;font-size:12px;" ${eq ? "disabled" : ""}>
            ${eq ? "Equipped" : owned ? "Equip" : `Buy ${pet.cost}g`}
          </button>
        </div>
        <div class="comment-text">${pet.buff}</div>`;
      if (!eq) {
        card.querySelector("button").addEventListener("click", () => {
          if (!owned) {
            if (getGold() < pet.cost) { toastFn(`Need ${pet.cost}g!`); return; }
            spendGold(pet.cost);
            meta.ownedPets.push(pet.id);
          }
          meta.activePet = pet.id;
          save();
          toastFn(`Companion active: ${pet.icon} ${pet.name}!`);
          renderPetShop(getGold, spendGold, toastFn);
        });
      }
      list.appendChild(card);
    });

    const hdr = document.createElement("div");
    hdr.className = "admin-section-title";
    hdr.style.padding = "12px 0 4px";
    hdr.textContent = "👑 Hero Skins & Trails";
    list.appendChild(hdr);

    SKINS.forEach((sk) => {
      const owned = meta.ownedSkins.includes(sk.id);
      const eq = meta.activeSkin === sk.id;
      const card = document.createElement("div");
      card.className = "comment-card" + (eq ? " own" : "");
      card.innerHTML = `
        <div class="comment-meta">
          <span class="comment-author">${sk.icon} ${sk.name}</span>
          <button class="pause-btn ${eq ? "" : "accent"}" style="padding:4px 12px;font-size:12px;" ${eq ? "disabled" : ""}>
            ${eq ? "Equipped" : owned ? "Equip" : `Buy ${sk.cost}g`}
          </button>
        </div>
        <div class="comment-text">${sk.crown ? "Golden Crown • " : ""}${sk.trail ? "Glowing Aura Trail" : "Standard Look"}</div>`;
      if (!eq) {
        card.querySelector("button").addEventListener("click", () => {
          if (!owned) {
            if (getGold() < sk.cost) { toastFn(`Need ${sk.cost}g!`); return; }
            spendGold(sk.cost);
            meta.ownedSkins.push(sk.id);
          }
          meta.activeSkin = sk.id;
          save();
          toastFn(`Equipped Skin: ${sk.icon} ${sk.name}!`);
          renderPetShop(getGold, spendGold, toastFn);
        });
      }
      list.appendChild(card);
    });
  }

  function renderDailyQuests(grantGold, toastFn) {
    const list = document.getElementById("dailyQuestList");
    if (!list) return;
    if (!meta.daily || meta.daily.day !== todayStr()) {
      meta.daily = { day: todayStr(), kills: 0, stomps: 0, crates: 0, claimed: {} };
    }
    const defs = [
      { key: "kills",  title: "Slay 12 Dungeon Foes", goal: 12, reward: 90,  icon: "⚔️" },
      { key: "stomps", title: "Stomp 3 Parkour Slimes", goal: 3, reward: 75,  icon: "🟢" },
      { key: "crates", title: "Smash 3 Dungeon Crates", goal: 3, reward: 60,  icon: "📦" }
    ];
    list.innerHTML = "";
    defs.forEach((d) => {
      const cur = Math.min(d.goal, meta.daily[d.key] || 0);
      const done = cur >= d.goal;
      const claimed = !!meta.daily.claimed[d.key];
      const card = document.createElement("div");
      card.className = "comment-card" + (claimed ? " own" : "");
      card.innerHTML = `
        <div class="comment-meta">
          <span class="comment-author">${d.icon} ${d.title} <span class="comment-tag">${cur}/${d.goal}</span></span>
          <button class="pause-btn ${done && !claimed ? "accent" : ""}" style="padding:4px 12px;font-size:12px;" ${done && !claimed ? "" : "disabled"}>
            ${claimed ? "Claimed" : done ? `Claim +${d.reward}g` : "In Progress"}
          </button>
        </div>
        <div class="comment-text">Daily reward resets automatically tomorrow.</div>`;
      if (done && !claimed) {
        card.querySelector("button").addEventListener("click", () => {
          meta.daily.claimed[d.key] = true;
          save();
          grantGold(d.reward);
          toastFn(`Daily Quest Complete! +${d.reward}g!`);
          renderDailyQuests(grantGold, toastFn);
        });
      }
      list.appendChild(card);
    });
  }

  function drawPetAndSkin(ctx, player, time) {
    const sk = getActiveSkin();
    if (sk && sk.trail) {
      ctx.save();
      ctx.strokeStyle = sk.trail;
      ctx.globalAlpha = 0.28 + Math.sin(time * 5) * 0.12;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(player.x, player.y + 4, 25 + Math.sin(time * 6) * 2, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    if (sk && sk.crown) {
      ctx.save();
      ctx.font = "16px Segoe UI Emoji, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("👑", player.x, player.y - 28);
      ctx.restore();
    }
    const pet = getActivePet();
    if (pet && pet.id !== "none") {
      const px = player.x - 34 + Math.cos(time * 2.2) * 8;
      const py = player.y - 20 + Math.sin(time * 4.5) * 6;
      ctx.save();
      ctx.shadowColor = pet.color;
      ctx.shadowBlur = 12;
      ctx.font = "18px Segoe UI Emoji, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(pet.icon, px, py);
      ctx.restore();
    }
  }

  load();
  return {
    getActivePet,
    getActiveSkin,
    getMutator,
    cycleMutator,
    getBestEndlessWave: () => meta.bestEndlessWave || 0,
    recordEndlessWave,
    getAscensionTier,
    getAscensionMul,
    ascend,
    getShards,
    addShards,
    getBestRiftFloor: () => meta.bestRiftFloor || 0,
    recordRiftFloor,
    getSanctuaryBonus,
    renderSanctuary,
    recordDaily,
    renderPetShop,
    renderDailyQuests,
    drawPetAndSkin
  };
})();
