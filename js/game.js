// Rift Warriors — Core game engine, prologue, campaign, combat, and Ability Trainer

(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // UI refs
  const titleScreen = document.getElementById("titleScreen");
  const storyOverlay = document.getElementById("storyOverlay");
  const storyCanvas = document.getElementById("storyCanvas");
  const storyChapter = document.getElementById("storyChapter");
  const storyTitle = document.getElementById("storyTitle");
  const storyText = document.getElementById("storyText");
  const storyDots = document.getElementById("storyDots");
  const prologueBanner = document.getElementById("prologueBanner");
  const prologueTitle = document.getElementById("prologueTitle");
  const prologueSub = document.getElementById("prologueSub");
  const factionOverlay = document.getElementById("factionOverlay");
  const hud = document.getElementById("hud");
  const trainerOverlay = document.getElementById("trainerOverlay");
  const spellbookOverlay = document.getElementById("spellbookOverlay");
  const npcOverlay = document.getElementById("npcOverlay");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const lobbyOverlay = document.getElementById("lobbyOverlay");
  const expeditionsOverlay = document.getElementById("expeditionsOverlay");
  const parkourHud = document.getElementById("parkourHud");
  const endOverlay = document.getElementById("endOverlay");
  const bossBarWrap = document.getElementById("bossBarWrap");
  const interactPrompt = document.getElementById("interactPrompt");
  const toastArea = document.getElementById("toastArea");

  const WORLD = { width: 1700, height: 980 };
  let vw = window.innerWidth;
  let vh = window.innerHeight;

  function resize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    canvas.width = vw;
    canvas.height = vh;
  }
  window.addEventListener("resize", () => {
    resize();
    if (faction && !villageState && stageIdx >= 1) {
      WORLD.width = Math.max(1000, vw);
      WORLD.height = Math.max(620, vh);
    }
  });
  resize();

  // State
  let mode = "title"; // title | story | prologue | faction | play | paused | end
  let storyIdx = 0;
  let faction = null;
  let stageIdx = 0;
  let stageCleared = false;
  let time = 0;
  let lastTs = performance.now();
  let shake = 0;

  let camX = 0;
  let camY = 0;
  let mouseX = vw / 2;
  let mouseY = vh / 2;
  let mouseDown = false;
  const keys = {};

  let props = [];
  let enemies = [];
  let projectiles = [];
  let effects = [];
  let zones = [];
  let totems = [];
  let pickups = [];
  let particles = [];
  let floaters = [];

  let prologueTimer = 0;
  let prologuePhase = 0;
  let killsThisStage = 0;
  let totalKills = 0;
  let nearTrainer = false;
  let nearElder = false;
  let nearChest = false;
  let nearPortal = false;
  let nearFountain = false;
  let nearSign = false;
  let nearDoor = null; // { label, action }
  let nearVillager = null;
  let activeNpcRole = null;
  let villageState = null;
  let signIdx = 0;
  let dummyCombo = 0;
  let dummyComboTimer = 0;
  let dummyComboDmg = 0;
  let trainer = { x: 220, y: WORLD.height / 2 - 110 };
  let hoveredSide = "sunforged";
  let pendingFaction = null;
  let autoSaveTimer = 0;
  let isAdmin = false; // Session-only Admin Mode (General Chat -> "admin" -> "DanCode")
  let activeParkourIdx = 0;
  let selectedExpIdx = 0;
  let unlockedExp = 1; // 1..5 sequentially unlocked dungeons
  let expTab = "story"; // story | raids
  let isRaidMode = false;
  let raidBossIdx = 0;
  let inVault = false;
  let vaultChests = [];
  let nearVaultChest = null;
  let nearDailyChest = false;
  let runStartMs = Date.now();
  let slimeStomps = 0;
  let telegraphs = [];
  let dodgeCd = 0;
  let dodgeTimer = 0;
  let dodgeVx = 0;
  let dodgeVy = 0;
  let frenzyTimer = 0;
  let spikeTraps = [];
  let crates = [];

  function getActiveExp() {
    return (typeof EXPEDITIONS !== "undefined" && EXPEDITIONS[selectedExpIdx]) || EXPEDITIONS[0];
  }

  // Persistent Settings & Auto-Save (localStorage)
  const SETTINGS_KEY = "rift_warriors_settings_v1";
  const SAVE_KEY = "rift_warriors_save_v1";
  const settings = {
    brightness: 100, // 20..120 (%)
    music: 50,       // 0..100 (%)
    sfx: 70,         // 0..100 (%)
    shakeFlash: true,
    muted: false,
    difficulty: "rookie", // simple | rookie | difficult
    playMode: "solo",     // solo | bot | shared
    unlockedExp: 1
  };

  const DIFF_CONFIG = {
    simple:    { label: "Simple",    hpMul: 0.7,  dmgMul: 0.7,  rewardMul: 1.0,  desc: "Relaxed adventure — enemies deal 30% less damage and have less HP." },
    rookie:    { label: "Rookie",    hpMul: 1.0,  dmgMul: 1.0,  rewardMul: 1.0,  desc: "The original campaign balance." },
    difficult: { label: "Difficult", hpMul: 1.45, dmgMul: 1.45, rewardMul: 1.25, desc: "Tougher foes (+45% HP & DMG) with +25% bonus gold & XP." }
  };

  let companion = null;
  function getDiffCfg() { return DIFF_CONFIG[settings.difficulty] || DIFF_CONFIG.rookie; }
  function createCompanion() {
    return {
      x: player.x - 52,
      y: player.y + 28,
      r: 18,
      angle: 0,
      speed: 225,
      hp: 150,
      maxHp: 150,
      shield: 0,
      attackCd: 0,
      weaponTier: 1,
      armorTier: 1,
      isMoving: false
    };
  }
  function syncCompanionPresence() {
    const inBoss = faction && faction.stages[stageIdx] && faction.stages[stageIdx].boss;
    if (settings.playMode === "solo" || inBoss) {
      companion = null;
    } else if (!companion) {
      companion = createCompanion();
    }
  }

  function loadSettings() {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(SETTINGS_KEY) : null;
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed.brightness === "number") settings.brightness = clamp(parsed.brightness, 20, 120);
      if (typeof parsed.music === "number") settings.music = clamp(parsed.music, 0, 100);
      if (typeof parsed.sfx === "number") settings.sfx = clamp(parsed.sfx, 0, 100);
      if (typeof parsed.shakeFlash === "boolean") settings.shakeFlash = parsed.shakeFlash;
      if (typeof parsed.muted === "boolean") settings.muted = parsed.muted;
      if (parsed.difficulty && DIFF_CONFIG[parsed.difficulty]) settings.difficulty = parsed.difficulty;
      if (["solo", "bot", "shared"].includes(parsed.playMode)) settings.playMode = parsed.playMode;
      if (typeof parsed.unlockedExp === "number") {
        settings.unlockedExp = clamp(parsed.unlockedExp, 1, 5);
        unlockedExp = settings.unlockedExp;
      }
    } catch (_) {}
  }

  function persistSettings() {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      }
    } catch (_) {}
  }

  function applySettings() {
    if (canvas && canvas.style) {
      canvas.style.filter = `brightness(${settings.brightness / 100})`;
    }
    AudioSFX.setMusicVolume(settings.music / 100);
    AudioSFX.setSfxVolume(settings.sfx / 100);
    AudioSFX.setMuted(settings.muted);
    syncPauseUI();
  }

  function getSavedData() {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(SAVE_KEY) : null;
      if (!raw) return null;
      const data = JSON.parse(raw);
      return data && data.factionId && FACTIONS[data.factionId] ? data : null;
    } catch (_) {
      return null;
    }
  }

  function saveGame(manual = false) {
    if (!faction || !player) return false;
    try {
      const payload = {
        savedAt: Date.now(),
        factionId: faction.id,
        stageIdx,
        stageCleared,
        killsThisStage,
        totalKills,
        chestOpened: !!(villageState && villageState.chest && villageState.chest.opened),
        player: {
          x: player.x,
          y: player.y,
          hp: player.hp,
          maxHp: player.maxHp,
          shield: player.shield,
          energy: player.energy,
          maxEnergy: player.maxEnergy,
          level: player.level,
          xp: player.xp,
          xpNext: player.xpNext,
          gold: player.gold,
          weaponTier: player.weaponTier,
          armorTier: player.armorTier,
          potions: player.potions,
          dummyHits: player.dummyHits,
          bountyDummyClaimed: player.bountyDummyClaimed,
          bountyVanguardAccepted: player.bountyVanguardAccepted,
          bountyVanguardClaimed: player.bountyVanguardClaimed,
          buff: player.buff ? { ...player.buff } : null,
          ranks: { ...player.ranks },
          loadout: Array.isArray(player.loadout) ? [...player.loadout] : []
        }
      };
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      }
      syncContinueButton();
      if (manual) {
        AudioSFX.coin();
        const note = document.getElementById("pauseSaveNote");
        if (note) note.textContent = "Game saved to this browser!";
        toast("Game saved!");
      }
      syncPauseUI();
      return true;
    } catch (_) {
      return false;
    }
  }

  function loadGame() {
    const data = getSavedData();
    if (!data) {
      toast("No saved game found yet.");
      return false;
    }
    ensureUsername((uname) => {
      AudioSFX.unlock();
      AudioSFX.stopTitleMusic();
      AudioSFX.horn();
      faction = FACTIONS[data.factionId];
      player = createFreshPlayer(data.factionId);
      Object.assign(player, data.player);
      player.ranks = { ...player.ranks, ...(data.player.ranks || {}) };
      totalKills = data.totalKills || 0;
      titleScreen.classList.remove("active");
      factionOverlay.classList.remove("active");
      endOverlay.classList.remove("active");
      if (pauseOverlay) pauseOverlay.classList.remove("active");
      hud.classList.remove("hidden");
      const port = document.getElementById("hudPortrait");
      port.textContent = faction.crest;
      port.className = "portrait" + (faction.id === "ashbound" ? " ashbound" : "");
      document.getElementById("hudName").textContent = uname || faction.championName;
      loadStage(clamp(data.stageIdx || 0, 0, faction.stages.length - 1));
      stageCleared = !!data.stageCleared;
      killsThisStage = data.killsThisStage || 0;
      if (villageState && data.chestOpened) villageState.chest.opened = true;
      player.x = clamp(data.player.x || player.x, 40, WORLD.width - 40);
      player.y = clamp(data.player.y || player.y, 40, WORLD.height - 40);
      player.hp = clamp(data.player.hp || player.maxHp, 1, player.maxHp);
      player.energy = clamp(data.player.energy || player.maxEnergy, 0, player.maxEnergy);
      buildActionBar();
      updateHUD();
      mode = "play";
      startPresenceLoop();
      toast(`Welcome back, ${uname}! (${faction.shortName} • Lv ${player.level})`);
    });
    return true;
  }

  function syncContinueButton() {
    const btn = document.getElementById("btnContinueSave");
    const dot = document.getElementById("continueDot");
    const hasSave = !!getSavedData();
    if (btn && btn.classList) btn.classList.toggle("hidden", !hasSave);
    if (dot && dot.classList) dot.classList.toggle("hidden", !hasSave);
  }

  function renderSegmentedBars(containerId, filledCount, onPick) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = "";
    for (let i = 1; i <= 20; i++) {
      const bar = document.createElement("div");
      bar.className = "pause-bar" + (i <= filledCount ? " on" : "");
      bar.addEventListener("click", () => onPick(i));
      el.appendChild(bar);
    }
  }

  function syncPauseUI() {
    const lobbyBtn = document.getElementById("btnOpenLobby");
    const dCfg = getDiffCfg();
    const pCount = settings.playMode === "solo" ? 1 : 2;
    if (lobbyBtn) {
      const modeLabel = settings.playMode === "bot" ? "Bot Duo" : settings.playMode === "shared" ? "Shared 2P" : "Lobby";
      lobbyBtn.textContent = `${modeLabel} / ${dCfg.label} / ${pCount} of 2 players`;
    }
    const pCountEl = document.getElementById("lobbyPlayerCount");
    if (pCountEl) pCountEl.textContent = `${pCount} / 2 players`;
    const dDescEl = document.getElementById("lobbyDiffDesc");
    if (dDescEl) dDescEl.textContent = dCfg.desc;
    document.querySelectorAll(".lobby-diff-btn").forEach((b) => {
      if (b.classList) b.classList.toggle("accent", b.dataset.diff === settings.difficulty);
    });
    const soloBtn = document.getElementById("btnLobbySolo");
    const sharedBtn = document.getElementById("btnLobbyShared");
    const botBtn = document.getElementById("btnLobbyBot");
    if (soloBtn && soloBtn.classList) soloBtn.classList.toggle("accent", settings.playMode === "solo");
    if (sharedBtn && sharedBtn.classList) sharedBtn.classList.toggle("accent", settings.playMode === "shared");
    if (botBtn && botBtn.classList) botBtn.classList.toggle("accent", settings.playMode === "bot");

    const loadBtn = document.getElementById("btnPauseLoad");
    if (loadBtn) loadBtn.disabled = !getSavedData();

    const brightVal = document.getElementById("brightVal");
    const musicVal = document.getElementById("musicVal");
    const sfxVal = document.getElementById("sfxVal");
    if (brightVal) brightVal.textContent = `${settings.brightness}%`;
    if (musicVal) musicVal.textContent = `${settings.music}%`;
    if (sfxVal) sfxVal.textContent = `${settings.sfx}%`;

    const brightFilled = Math.round(((settings.brightness - 20) / 100) * 20);
    renderSegmentedBars("brightBars", brightFilled, (i) => {
      settings.brightness = 20 + i * 5;
      persistSettings();
      applySettings();
    });
    renderSegmentedBars("musicBars", Math.round(settings.music / 5), (i) => {
      settings.music = i * 5;
      persistSettings();
      applySettings();
    });
    renderSegmentedBars("sfxBars", Math.round(settings.sfx / 5), (i) => {
      settings.sfx = i * 5;
      persistSettings();
      applySettings();
      AudioSFX.click();
    });

    const shakeBtn = document.getElementById("btnToggleShake");
    if (shakeBtn) shakeBtn.textContent = `Shake and flash ${settings.shakeFlash ? "ON" : "OFF"}`;
    const muteBtn = document.getElementById("btnPauseMute");
    if (muteBtn) muteBtn.textContent = settings.muted ? "Unmute" : "Mute";
  }

  function openPauseMenu() {
    if (!pauseOverlay) return;
    AudioSFX.click();
    mode = "paused";
    const mainV = document.getElementById("pauseMainView");
    const ctrlV = document.getElementById("pauseControlsView");
    const hudV = document.getElementById("pauseHudView");
    if (mainV && mainV.classList) mainV.classList.remove("hidden");
    if (ctrlV && ctrlV.classList) ctrlV.classList.add("hidden");
    if (hudV && hudV.classList) hudV.classList.add("hidden");
    const note = document.getElementById("pauseSaveNote");
    if (note) note.textContent = "Progress autosaves in this browser.";
    syncPauseUI();
    pauseOverlay.classList.add("active");
  }

  function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (_) {}
  }

  loadSettings();

  let player = createFreshPlayer("sunforged");

  function createFreshPlayer(factionId) {
    const f = FACTIONS[factionId];
    const ranks = {};
    const cooldowns = {};
    f.abilities.forEach((a) => {
      ranks[a.id] = a.starter ? 1 : 0;
      cooldowns[a.id] = 0;
    });
    return {
      x: 260,
      y: WORLD.height / 2,
      r: 20,
      angle: 0,
      speed: 235,
      hp: 130,
      maxHp: 130,
      shield: 0,
      energy: 100,
      maxEnergy: 100,
      level: 1,
      xp: 0,
      xpNext: 60,
      gold: 45,
      attackCd: 0,
      dashTimer: 0,
      dashVx: 0,
      dashVy: 0,
      invuln: 0,
      weaponTier: 0,
      armorTier: 0,
      potions: 1,
      dummyHits: 0,
      bountyDummyClaimed: false,
      bountyVanguardAccepted: false,
      bountyVanguardClaimed: false,
      buff: null,
      ranks,
      cooldowns
    };
  }

  function applyFountainWish() {
    const WISH_COST = 10;
    if (player.gold < WISH_COST) {
      toast("Tossing a coin into the Fountain costs 10g!");
      return;
    }
    player.gold -= WISH_COST;
    // Remove previous Titan's Vigor Max HP bonus before applying a new wish
    if (player.buff && player.buff.id === "vigor") {
      player.maxHp = Math.max(100, player.maxHp - 25);
      player.hp = Math.min(player.hp, player.maxHp);
    }
    const isSun = faction.id === "sunforged";
    const pool = [
      { id: "speed",  label: "Swiftwind",  icon: "💨", desc: "+15% Movement Speed" },
      { id: "vigor",  label: "Titan's Vigor", icon: "❤️", desc: "+25 Max HP" },
      { id: "energy", label: "Arcane Surge", icon: "💧", desc: "+25% Energy Regen" },
      { id: "might",  label: isSun ? "Solar Might" : "Ember Might", icon: "✨", desc: "+6 Basic Attack Damage" }
    ];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    // Random duration strictly between 10 and 20 minutes (600..1200 seconds)
    const durationSec = Math.floor(600 + Math.random() * 601);
    player.buff = { ...picked, remaining: durationSec };
    if (picked.id === "vigor") {
      player.maxHp += 25;
      player.hp = Math.min(player.maxHp, player.hp + 25);
    }
    const mins = Math.floor(durationSec / 60);
    const secs = String(durationSec % 60).padStart(2, "0");
    AudioSFX.splash();
    AudioSFX.heal();
    spawnParticles(680, WORLD.height / 2, isSun ? "#8ceeff" : "#ffaa55", 22, 160, 0.65);
    addFloater(680, WORLD.height / 2 - 42, `${picked.icon} ${picked.label}!`, "#a8f5cf", 16);
    if (typeof GameSystems !== "undefined") {
      GameSystems.unlockAch("wish_maker", toast, (rg) => { player.gold += rg; });
    }
    toast(`Fountain Blessing: ${picked.label} (${picked.desc}) for ${mins}:${secs}!`);
    updateHUD();
    saveGame(false);
  }

  function getLoreNotes() {
    const isSun = faction && faction.id === "sunforged";
    return isSun
      ? [
          "Notice: Dawnwatch Haven stands by King Aurelian's last sacrifice. Loot the Supply Chest (+50g) in the square before you march.",
          "Tip: Toss 10g into the Fountain for a random blessing lasting 10 to 20 minutes!",
          "Tip: Press F at the Smithy, Tavern, or Sanctum doors—or right beside any villager—to use their services.",
          "Tip: Press H anytime in battle to drink a Healing Potion (+55% HP). Restock at the Tavern!"
        ]
      : [
          "Notice: Emberbrook Refuge endures by King Vaelgor's oath. Claim the Supply Chest (+50g) before entering the War-Gate.",
          "Tip: Toss 10g into the Ember Fountain for a random blessing lasting 10 to 20 minutes!",
          "Tip: Press F at the Smithy, Tavern, or Sanctum doors—or beside any villager—to gear up.",
          "Tip: Press H anytime in battle to drink a Healing Potion (+55% HP). Restock at the Tavern!"
        ];
  }

  const WEAPON_UPGRADES = [
    { cost: 35, bonus: 8, label: "Tempered Steel", desc: "Sharpen your blade for +8 basic attack damage." },
    { cost: 75, bonus: 14, label: "Runed Edge", desc: "Inlay battle runes for +14 more attack damage." },
    { cost: 130, bonus: 22, label: "Masterwork Relic", desc: "Forge a legendary edge for +22 more attack damage." }
  ];
  const ARMOR_UPGRADES = [
    { cost: 35, bonus: 35, label: "Reinforced Plate", desc: "Add riveted guards for +35 Max HP." },
    { cost: 70, bonus: 55, label: "Sanctified Mail", desc: "Fortify your cuirass for +55 more Max HP." },
    { cost: 120, bonus: 85, label: "Warlord's Aegis", desc: "Masterwork armor for +85 more Max HP." }
  ];
  const POTION_COST = 25;
  const MAX_POTIONS = 5;

  function getWeaponBonus() {
    let total = 0;
    for (let i = 0; i < player.weaponTier; i++) total += WEAPON_UPGRADES[i].bonus;
    return total;
  }

  // Helpers
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function dist(ax, ay, bx, by) { return Math.hypot(bx - ax, by - ay); }
  function toast(msg) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    toastArea.appendChild(el);
    setTimeout(() => el.remove(), 2650);
  }
  function addFloater(x, y, text, color = "#fff", size = 15) {
    floaters.push({ x, y, text, color, size, life: 0.9, maxLife: 0.9, vy: -46 });
  }
  function spawnParticles(x, y, color, count = 10, speed = 150, life = 0.45) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.65) * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 2.5 + Math.random() * 4,
        color,
        life: life * (0.6 + Math.random() * 0.5),
        maxLife: life
      });
    }
  }

  // Check if any ability or upgrade is trainable right now
  function hasTrainableAbility() {
    if (!faction) return false;
    return faction.abilities.some((ab) => {
      const curRank = player.ranks[ab.id];
      if (curRank >= ab.maxRank) return false;
      const next = ab.ranks[curRank];
      return player.level >= next.level && player.gold >= next.cost;
    });
  }

  const btnCutscenePause = document.getElementById("btnCutscenePause");

  // STORY FLOW (Full-screen animated cinematic cutscene)
  function openStory(factionId = null) {
    AudioSFX.unlock();
    AudioSFX.click();
    if (factionId) pendingFaction = factionId;
    titleScreen.classList.remove("active");
    endOverlay.classList.remove("active");
    storyOverlay.classList.add("active");
    mode = "story";
    btnCutscenePause.innerHTML = `Pause <kbd>Space</kbd>`;
    Cutscene.start(pendingFaction || hoveredSide || "sunforged", () => {
      storyOverlay.classList.remove("active");
      const chosen = pendingFaction || hoveredSide || "sunforged";
      pendingFaction = null;
      startCampaign(chosen);
    });
  }

  function renderStorySlide() {
    const s = STORY_SLIDES[storyIdx];
    storyChapter.textContent = s.chapter;
    storyTitle.textContent = s.title;
    storyText.textContent = s.text;
    WorldArt.drawStorySlide(storyCanvas, s.scene);
    storyDots.innerHTML = STORY_SLIDES.map((_, i) =>
      `<span class="story-dot ${i === storyIdx ? "active" : ""}"></span>`
    ).join("");
    document.getElementById("btnStoryNext").textContent =
      storyIdx === STORY_SLIDES.length - 1 ? "Enter the Prologue" : "Next";
  }

  function startPrologue() {
    AudioSFX.horn();
    storyOverlay.classList.remove("active");
    prologueBanner.classList.remove("hidden");
    mode = "prologue";
    prologueTimer = 0;
    prologuePhase = 0;
    enemies = [];
    particles = [];
    effects = [];
    floaters = [];
    prologueTitle.textContent = "Prologue: The Broken Bridge";
    prologueSub.textContent = "King Aurelian and King Vaelgor collide in the eclipse...";
  }

  function openFactionSelect() {
    AudioSFX.click();
    storyOverlay.classList.remove("active");
    prologueBanner.classList.add("hidden");
    endOverlay.classList.remove("active");
    hud.classList.add("hidden");
    factionOverlay.classList.remove("active");
    titleScreen.classList.add("active");
    mode = "title";
    updateSplitHighlight();
    AudioSFX.startTitleMusic();
  }

  function updateSplitHighlight() {
    document.querySelectorAll(".split-side").forEach((el) => {
      el.classList.toggle("selected", el.dataset.side === hoveredSide);
    });
  }

  // SHARED PERMANENT USERNAME & LIVE PRESENCE (Admin Panel)
  const SHARED_NAME_KEY = "rift_warriors_comment_name_v1";
  const SHARED_CID_KEY = "rift_warriors_client_id_v1";
  let pendingUsernameCb = null;
  let presenceTimer = null;
  let adminPollTimer = null;

  function getClientId() {
    try {
      if (typeof localStorage === "undefined") return "local";
      let cid = localStorage.getItem(SHARED_CID_KEY);
      if (!cid) {
        cid = `c_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem(SHARED_CID_KEY, cid);
      }
      return cid;
    } catch (_) { return "local"; }
  }

  function getPlayerUsername() {
    try {
      if (typeof localStorage === "undefined") return "";
      return (localStorage.getItem(SHARED_NAME_KEY) || "").trim();
    } catch (_) { return ""; }
  }

  function setPlayerUsername(name) {
    try {
      if (typeof localStorage === "undefined") return;
      // Truly permanent: never overwrite an already-locked username!
      if ((localStorage.getItem(SHARED_NAME_KEY) || "").trim()) return;
      localStorage.setItem(SHARED_NAME_KEY, name);
    } catch (_) {}
  }

  function ensureUsername(onDone) {
    const existing = getPlayerUsername();
    if (existing) {
      if (onDone) onDone(existing);
      return;
    }
    const ov = document.getElementById("usernameOverlay");
    const inp = document.getElementById("reqUsernameInput");
    const err = document.getElementById("reqUsernameError");
    if (!ov || !inp) {
      if (onDone) onDone("Adventurer");
      return;
    }
    pendingUsernameCb = onDone;
    if (err && err.classList) err.classList.add("hidden");
    inp.value = "";
    ov.classList.add("active");
    if (inp.focus) setTimeout(() => inp.focus(), 60);
  }

  function getLocationLabel() {
    if (!faction) return "Title";
    if (mode === "parkour") return "Parkour";
    if (inVault) return "Treasure Vault";
    const sc = faction.stages[stageIdx];
    if (sc && sc.isVillage) return "Village";
    const exp = EXPEDITIONS[selectedExpIdx];
    return exp ? exp.name : "Dungeon";
  }

  function sendPresence(isJoin = false) {
    if (typeof fetch === "undefined" || !faction) return;
    const username = getPlayerUsername();
    if (!username) return;
    try {
      fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: getClientId(),
          username,
          faction: faction.id,
          level: player ? player.level : 1,
          location: getLocationLabel(),
          isJoin: !!isJoin
        })
      }).then((r) => (r.ok ? r.json() : null)).then((data) => {
        if (!data) return;
        if (data.autoAdmin && !isAdmin) {
          isAdmin = true;
          const sb = document.getElementById("btnAdminSkip");
          if (sb && sb.classList) sb.classList.remove("hidden");
          const ap = document.getElementById("btnAdminPanel");
          if (ap && ap.classList) ap.classList.remove("hidden");
          toast("🛡️ Secret Admin Username recognized — Admin Panel unlocked!");
        }
        if (data.announcement && data.announcement.id && data.announcement.id !== lastBroadcastId) {
          lastBroadcastId = data.announcement.id;
          const b = document.getElementById("broadcastBanner");
          const bt = document.getElementById("broadcastText");
          if (b && bt && b.classList) {
            bt.textContent = data.announcement.text;
            b.classList.remove("hidden");
          }
        }
        if (data.username && data.username !== username) {
          try { if (typeof localStorage !== "undefined") localStorage.setItem(SHARED_NAME_KEY, data.username); } catch (_) {}
          const nm = document.getElementById("hudName");
          if (nm) nm.textContent = data.username;
        }
      }).catch(() => {});
    } catch (_) {}
  }

  function startPresenceLoop() {
    sendPresence(true);
    if (presenceTimer) clearInterval(presenceTimer);
    presenceTimer = setInterval(() => {
      if (faction) sendPresence(false);
    }, 20000);
  }

  function escapeAdminHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatRelTime(ts, now) {
    const diff = Math.max(0, Math.floor((now - ts) / 1000));
    if (diff < 10) return "just now";
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return new Date(ts).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  async function adminRenamePlayer(targetClientId, newName) {
    const clean = String(newName || "").trim().slice(0, 24);
    if (!isAdmin || clean.length < 2) {
      toast("Username must be at least 2 characters.");
      return;
    }
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-admin-pass": "DanCode" },
        body: JSON.stringify({ clientId: targetClientId, newUsername: clean })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (targetClientId === getClientId()) {
        try { if (typeof localStorage !== "undefined") localStorage.setItem(SHARED_NAME_KEY, clean); } catch (_) {}
        const nm = document.getElementById("hudName");
        if (nm) nm.textContent = clean;
      }
      AudioSFX.coin();
      toast(`Renamed player to ${clean}!`);
      fetchAdminPanel();
    } catch (_) {
      toast("Could not rename player (check connection).");
    }
  }

  async function fetchAdminPanel() {
    const countEl = document.getElementById("adminLiveCount");
    const liveList = document.getElementById("adminLiveList");
    const histList = document.getElementById("adminHistoryList");
    const updEl = document.getElementById("adminUpdatedAt");
    if (!liveList || !histList) return;
    try {
      const res = await fetch("/api/admin", { headers: { "x-admin-pass": "DanCode" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const now = data.serverTs || Date.now();
      if (countEl) countEl.textContent = String(data.liveCount || 0);
      const viewsEl = document.getElementById("adminTotalViews");
      if (viewsEl) viewsEl.textContent = String(data.totalViews || 0);
      if (updEl) updEl.textContent = `Updated ${new Date(now).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;

      const live = data.livePlayers || [];
      liveList.innerHTML = live.length
        ? live.map((p) => `
          <div class="admin-row">
            <div class="admin-row-left">
              <span class="admin-user">${escapeAdminHtml(p.username)}</span>
              <span class="admin-tag ${p.faction === "ashbound" ? "ash" : "sun"}">${p.faction === "ashbound" ? "Ash" : "Sun"} Lv.${p.level || 1}</span>
              <span class="admin-tag loc">${escapeAdminHtml(p.location || "Village")}</span>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <button class="admin-edit-btn" data-cid="${escapeAdminHtml(p.client_id)}" data-uname="${escapeAdminHtml(p.username)}" title="Rename player (Admin)">✏️</button>
              <span class="admin-time">${formatRelTime(p.last_seen, now)}</span>
            </div>
          </div>`).join("")
        : `<div class="comment-empty" style="padding:14px;">No active players right now.</div>`;
      if (typeof liveList.querySelectorAll === "function") {
        liveList.querySelectorAll(".admin-edit-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const next = typeof prompt === "function"
              ? prompt(`Rename "${btn.dataset.uname}" to:`, btn.dataset.uname)
              : null;
            if (next && next.trim()) adminRenamePlayer(btn.dataset.cid, next);
          });
        });
      }

      const hist = data.history || [];
      histList.innerHTML = hist.length
        ? hist.map((h) => `
          <div class="admin-row">
            <div class="admin-row-left">
              <span class="admin-user">${escapeAdminHtml(h.username)}</span>
              <span class="admin-tag ${h.faction === "ashbound" ? "ash" : "sun"}">${h.faction === "ashbound" ? "Ash" : "Sun"} Lv.${h.level || 1}</span>
              <span class="admin-tag loc">${escapeAdminHtml(h.location || "Village")}</span>
            </div>
            <span class="admin-time">Joined ${new Date(h.joined_ts).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
          </div>`).join("")
        : `<div class="comment-empty" style="padding:14px;">No recent joins recorded yet.</div>`;
    } catch (_) {
      if (updEl) updEl.textContent = "Offline / unreachable";
      liveList.innerHTML = `<div class="comment-empty" style="padding:14px;">Live data available on rift-warriors.pages.dev</div>`;
    }
  }

  function openAdminPanel() {
    if (!isAdmin) return;
    const ov = document.getElementById("adminOverlay");
    if (!ov) return;
    AudioSFX.click();
    mode = "paused";
    ov.classList.add("active");
    fetchAdminPanel();
    if (adminPollTimer) clearInterval(adminPollTimer);
    adminPollTimer = setInterval(fetchAdminPanel, 10000);
  }

  function closeAdminPanel() {
    const ov = document.getElementById("adminOverlay");
    if (ov && ov.classList) ov.classList.remove("active");
    if (adminPollTimer) { clearInterval(adminPollTimer); adminPollTimer = null; }
    closeModals();
  }

  function startCampaign(factionId) {
    ensureUsername((uname) => {
      AudioSFX.unlock();
      AudioSFX.stopTitleMusic();
      AudioSFX.horn();
      faction = FACTIONS[factionId];
      player = createFreshPlayer(factionId);
      stageIdx = 0;
      totalKills = 0;
      titleScreen.classList.remove("active");
      factionOverlay.classList.remove("active");
      endOverlay.classList.remove("active");
      hud.classList.remove("hidden");
      const port = document.getElementById("hudPortrait");
      port.textContent = faction.crest;
      port.className = "portrait" + (faction.id === "ashbound" ? " ashbound" : "");
      document.getElementById("hudName").textContent = uname || faction.championName;
      loadStage(0);
      mode = "play";
      startPresenceLoop();
      toast(`Welcome, ${uname}! Avenge ${faction.fallenKing}!`);
    });
  }

  function loadStage(idx) {
    stageIdx = idx;
    stageCleared = false;
    killsThisStage = 0;
    enemies = [];
    projectiles = [];
    effects = [];
    zones = [];
    totems = [];
    pickups = [];
    particles = [];
    floaters = [];

    const sc = faction.stages[stageIdx];
    player.x = 240;
    player.y = WORLD.height / 2;
    player.hp = player.maxHp;
    player.energy = player.maxEnergy;
    villageState = null;
    nearElder = false;
    nearChest = false;
    nearPortal = false;

    if (sc.isVillage) {
      inVault = false;
      isRaidMode = false;
      telegraphs = [];
      WORLD.width = 1700;
      WORLD.height = 980;
      stageCleared = true; // Player can march to Stage 1 whenever ready!
      player.x = 220;
      player.y = WORLD.height / 2;
      trainer = { x: 565, y: 355 };
      props = WorldArt.buildStageProps(WORLD.width, WORLD.height, stageIdx, faction.id, true);
      villageState = {
        elder: { x: 415, y: 565, name: sc.elderName, quote: sc.elderQuote },
        chest: { x: 680, y: 615, opened: false },
        dailyChest: { x: 765, y: 615, opened: typeof GameSystems !== "undefined" ? GameSystems.isDailyClaimed() : false },
        portal: { x: WORLD.width - 185, y: WORLD.height / 2 },
        signpost: { x: 545, y: 540 },
        pets: {
          dog: { x: 785, y: 748 },
          chickens: [
            { x: 300, y: 748, seed: 0.4 },
            { x: 505, y: 758, seed: 2.3 }
          ]
        },
        villagers: [
          { x: 885, y: 360, range: 40, speed: 0.65, phase: 0.2, role: "blacksmith", tunic: faction.id === "sunforged" ? "#4e73a3" : "#7a4438", name: "Blacksmith" },
          { x: 895, y: 605, range: 48, speed: 0.6, phase: 1.9, role: "innkeeper", tunic: faction.id === "sunforged" ? "#5d9448" : "#614861", name: "Innkeeper" },
          { x: 1210, y: 445, range: 44, speed: 0.85, phase: 3.1, role: "scout", tunic: faction.id === "sunforged" ? "#a86b3a" : "#8a5230", name: "Scout" },
          { x: 525, y: 495, range: 30, speed: 0.55, phase: 0.8, role: "relic_keeper", tunic: "#2e8b99", name: "Relic Collector" }
        ]
      };
      // Spawn an attackable Cartoon Straw Training Dummy in the Smithy yard!
      enemies.push({
        isDummy: true,
        isBoss: false,
        name: "Training Dummy",
        x: 1005,
        y: 465,
        r: 22,
        hp: 9999,
        maxHp: 9999,
        speed: 0,
        dmg: 0,
        color: "#b88a50",
        atkCd: 999,
        hitFlash: 0
      });
      toast(`Welcome to ${sc.name}! Speak with ${sc.elderName}, loot the chest, and train with ${faction.trainer.name}.`);
      AudioSFX.startVillageMusic();
    } else {
      // FULL-SCREEN themed dungeon combat battleground!
      inVault = false;
      telegraphs = [];
      WORLD.width = Math.max(1000, vw);
      WORLD.height = Math.max(620, vh);
      player.x = Math.min(180, WORLD.width * 0.16);
      player.y = WORLD.height / 2;
      AudioSFX.stopTitleMusic();
      trainer = { x: 105, y: WORLD.height / 2 - 110 };
      const exp = isRaidMode ? EXPEDITIONS[raidBossIdx] : getActiveExp();
      if (typeof AudioSFX.startDungeonMusic === "function") AudioSFX.startDungeonMusic(exp.id);
      props = [];

      // Circular floor spike traps scaled to full-screen arena
      spikeTraps = [
        { x: WORLD.width * 0.36, y: WORLD.height * 0.56, r: 34, timer: 0.4, state: "idle" },
        { x: WORLD.width * 0.54, y: WORLD.height * 0.50, r: 34, timer: 1.8, state: "idle" },
        { x: WORLD.width * 0.72, y: WORLD.height * 0.54, r: 34, timer: 3.0, state: "warn" }
      ];
      crates = [
        { x: WORLD.width * 0.22, y: WORLD.height - 125, broken: false },
        { x: WORLD.width - 140,  y: 205, broken: false },
        { x: WORLD.width - 165,  y: WORLD.height - 135, broken: false }
      ];

      // Spawn enemies scaled to the active Expedition dungeon!
      const isSun = faction.id === "sunforged";
      if (sc.boss || isRaidMode) {
        // Pure 1v1 Boss Duel: ONLY yourself and the Boss!
        const dc = getDiffCfg();
        const am = typeof RiftExtras !== "undefined" && RiftExtras.getAscensionMul ? RiftExtras.getAscensionMul() : { hp: 1, dmg: 1 };
        const bHp = Math.round(exp.bossHp * 1.35 * dc.hpMul * am.hp * (isRaidMode ? 0.9 : 1));
        const bName = isSun ? exp.guardian : (exp.guardianAsh || exp.guardian);
        enemies.push({
          isBoss: true,
          bossId: exp.id,
          name: bName,
          title: isSun ? exp.name : (exp.nameAsh || exp.name),
          x: WORLD.width - Math.min(250, WORLD.width * 0.22),
          y: WORLD.height / 2,
          r: 34,
          hp: bHp,
          maxHp: bHp,
          speed: sc.boss ? sc.boss.speed : 116,
          dmg: Math.round(exp.bossDmg * 1.25 * dc.dmgMul * am.dmg),
          color: exp.bossColor,
          atkCd: 0.9,
          specialCd: 2.8,
          hitFlash: 0
        });
        toast(isRaidMode
          ? `Rift Raid ${raidBossIdx + 1}/5: ${bName}!`
          : `1v1 Duel! ${bName} awaits in ${isSun ? exp.name : (exp.nameAsh || exp.name)}!`);
      } else {
        const count = stageIdx === 1 ? exp.wave1Kills : exp.wave2Kills;
        sc.goalKills = count;
        for (let i = 0; i < count; i++) {
          const ex = WORLD.width * 0.42 + Math.random() * (WORLD.width * 0.46);
          const ey = 145 + Math.random() * (WORLD.height - 250);
          spawnEnemy(ex, ey, sc, false);
        }
      }
      enemies.forEach((e) => WorldArt.resolveWorldCollisions(e, e.r * 0.85, props, WORLD));
    }
    buildActionBar();
    updateHUD();
    syncCompanionPresence();
    if (companion) {
      companion.x = Math.max(60, player.x - 52);
      companion.y = clamp(player.y + 28, 60, WORLD.height - 60);
      companion.hp = companion.maxHp;
    }
    if (mode === "play") saveGame(false);
  }

  function spawnEnemy(x, y, sc, elite) {
    const dc = getDiffCfg();
    const scale = 1 + stageIdx * 0.38;
    const exp = getActiveExp();
    const pool = (exp && Array.isArray(exp.enemies) && exp.enemies.length > 0)
      ? exp.enemies
      : [
          { archetype: "Charger",    ability: "dash",   name: `${sc.enemyLabel} Charger`,    color: sc.enemyColor, hpMul: 0.95, spdMul: 1.05, dmgMul: 1.05, r: 17 },
          { archetype: "Mage",       ability: "ranged", name: `${sc.enemyLabel} Mage`,       color: sc.enemyColor, hpMul: 0.8,  spdMul: 0.88, dmgMul: 0.95, r: 16 },
          { archetype: "Brute",      ability: "slam",   name: `${sc.enemyLabel} Brute`,      color: sc.enemyColor, hpMul: 1.35, spdMul: 0.80, dmgMul: 1.15, r: 20 },
          { archetype: "Skirmisher", ability: "rapid",  name: `${sc.enemyLabel} Skirmisher`, color: sc.enemyColor, hpMul: 0.9,  spdMul: 1.25, dmgMul: 0.85, r: 16 }
        ];
    const kind = pool[Math.floor(Math.random() * pool.length)];
    const am = typeof RiftExtras !== "undefined" && RiftExtras.getAscensionMul ? RiftExtras.getAscensionMul() : { hp: 1, dmg: 1 };
    const hp = Math.round((elite ? 95 : 58) * 1.35 * scale * kind.hpMul * dc.hpMul * am.hp);
    enemies.push({
      isBoss: false,
      name: kind.name || `${sc.enemyLabel} (${kind.archetype})`,
      archetype: kind.archetype,
      ability: kind.ability,
      x, y,
      r: elite ? 20 : kind.r,
      hp,
      maxHp: hp,
      speed: (elite ? 98 : 88 + Math.random() * 14) * kind.spdMul,
      dmg: Math.round((elite ? 14 : 9) * 1.25 * scale * kind.dmgMul * dc.dmgMul * am.dmg),
      color: kind.color || sc.enemyColor,
      atkCd: 0.6 + Math.random() * 0.5,
      specialCd: 1.8 + Math.random() * 1.6,
      hitFlash: 0
    });
  }

  const LOADOUT_KEYS = ["Q", "E", "R", "1", "2", "3"];
  function ensureLoadout() {
    if (!faction || !player) return [];
    if (!Array.isArray(player.loadout)) player.loadout = [];
    // Keep only valid learned abilities
    player.loadout = player.loadout.filter((id) => (player.ranks[id] || 0) > 0).slice(0, 6);
    if (player.loadout.length === 0) {
      faction.abilities.forEach((ab) => {
        if ((player.ranks[ab.id] || 0) > 0 && player.loadout.length < 6 && !player.loadout.includes(ab.id)) {
          player.loadout.push(ab.id);
        }
      });
    }
    return player.loadout;
  }

  // UI: Action Bar (shows up to 6 equipped learned abilities mapped to Q,E,R,1,2,3 + potions!)
  function buildActionBar() {
    const bar = document.getElementById("actionBar");
    bar.innerHTML = "";
    const lo = ensureLoadout();
    lo.forEach((abId, idx) => {
      const ab = faction.abilities.find((a) => a.id === abId);
      if (!ab) return;
      const rank = player.ranks[ab.id] || 0;
      if (rank <= 0) return;
      const hk = LOADOUT_KEYS[idx] || ab.key;
      const slot = document.createElement("div");
      slot.className = "slot";
      slot.dataset.ab = ab.id;
      slot.title = `${ab.name} (Rank ${rank}) — Key ${hk}`;
      slot.innerHTML = `
        <span class="slot-key">${hk}</span>
        <span class="slot-icon">${ab.icon}</span>
        <span class="slot-rank">R${rank}</span>
        <div class="slot-cd hidden" id="cd-${ab.id}"></div>
      `;
      slot.addEventListener("click", () => {
        if (mode === "play") castAbility(ab.id);
      });
      bar.appendChild(slot);
    });

    // Healing Potion slot (H) — only show when carrying potions!
    if (player.potions > 0) {
      const potSlot = document.createElement("div");
      potSlot.className = "slot";
      potSlot.dataset.ab = "potion";
      potSlot.title = `Healing Potion (${player.potions}/${MAX_POTIONS}) — Press H to drink`;
      potSlot.innerHTML = `
        <span class="slot-key">H</span>
        <span class="slot-icon">🧪</span>
        <span class="slot-rank" id="potCount">x${player.potions}</span>
      `;
      potSlot.addEventListener("click", () => {
        if (mode === "play") usePotion();
      });
      bar.appendChild(potSlot);
    }
    if (bar.parentElement && bar.parentElement.classList && bar.children) {
      bar.parentElement.classList.toggle("hidden", bar.children.length === 0);
    }
  }

  function updateHUD() {
    if (!faction) return;
    document.getElementById("hudLevel").textContent = player.level;
    document.getElementById("hpFill").style.width = `${(player.hp / player.maxHp) * 100}%`;
    document.getElementById("hpText").textContent =
      `${Math.ceil(player.hp)} / ${player.maxHp}` + (player.shield > 0 ? ` (+${Math.ceil(player.shield)})` : "");
    document.getElementById("energyFill").style.width = `${(player.energy / player.maxEnergy) * 100}%`;
    document.getElementById("energyText").textContent = `${Math.floor(player.energy)} / ${player.maxEnergy}`;
    document.getElementById("xpFill").style.width = `${Math.min(100, (player.xp / player.xpNext) * 100)}%`;
    document.getElementById("xpText").textContent = `XP ${player.xp} / ${player.xpNext}`;
    document.getElementById("hudGold").textContent = player.gold;

    const buffPill = document.getElementById("buffPill");
    if (buffPill && buffPill.classList) {
      if (player.buff && player.buff.remaining > 0) {
        const m = Math.floor(player.buff.remaining / 60);
        const s = String(Math.floor(player.buff.remaining % 60)).padStart(2, "0");
        buffPill.textContent = `${player.buff.icon} ${player.buff.label} • ${m}:${s}`;
        buffPill.classList.remove("hidden");
      } else {
        buffPill.classList.add("hidden");
      }
    }

    const sc = faction.stages[stageIdx];
    document.getElementById("hudStage").textContent = sc.name;
    document.getElementById("hudQuestTitle").textContent = sc.questTitle;
    if (sc.isVillage) {
      bossBarWrap.classList.add("hidden");
      const rv = document.getElementById("btnReturnVillage");
      if (rv && rv.classList) rv.classList.add("hidden");
      document.getElementById("hudQuestDesc").textContent = sc.questDesc;
    } else if (sc.boss) {
      const rv = document.getElementById("btnReturnVillage");
      if (rv && rv.classList) rv.classList.remove("hidden");
      const boss = enemies.find((e) => e.isBoss);
      document.getElementById("hudQuestDesc").textContent = boss
        ? `Defeat ${boss.name} (${Math.ceil(boss.hp)} HP)`
        : "Victory! Enemy leader slain.";
      if (boss) {
        bossBarWrap.classList.remove("hidden");
        document.getElementById("bossName").textContent = `${boss.name} — ${boss.title}`;
        document.getElementById("bossHpFill").style.width = `${(boss.hp / boss.maxHp) * 100}%`;
        document.getElementById("bossHpText").textContent = `${Math.ceil(boss.hp)} / ${boss.maxHp}`;
      } else {
        bossBarWrap.classList.add("hidden");
      }
    } else {
      bossBarWrap.classList.add("hidden");
      const rv = document.getElementById("btnReturnVillage");
      if (rv && rv.classList) rv.classList.remove("hidden");
      document.getElementById("hudQuestDesc").textContent = stageCleared
        ? "Area cleared! Visit the Trainer or advance."
        : `${sc.enemyLabel}s defeated: ${killsThisStage} / ${sc.goalKills}`;
    }

    const adminSkipBtn = document.getElementById("btnAdminSkip");
    if (adminSkipBtn && adminSkipBtn.classList) {
      adminSkipBtn.classList.toggle("hidden", !isAdmin);
    }
    const adminPanelBtn = document.getElementById("btnAdminPanel");
    if (adminPanelBtn && adminPanelBtn.classList) {
      adminPanelBtn.classList.toggle("hidden", !isAdmin);
    }

    const trainBtn = document.getElementById("btnOpenTrainer");
    if (nearTrainer || hasTrainableAbility()) {
      trainBtn.classList.remove("hidden");
      trainBtn.textContent = hasTrainableAbility()
        ? `📖 Train New! (${nearTrainer ? "F" : "Camp"})`
        : "📖 Train Abilities (F)";
    } else {
      trainBtn.classList.add("hidden");
    }

    // Cooldown overlays
    faction.abilities.forEach((ab) => {
      const cdEl = document.getElementById(`cd-${ab.id}`);
      if (!cdEl) return;
      const cd = player.cooldowns[ab.id];
      if (cd > 0.05) {
        cdEl.classList.remove("hidden");
        cdEl.textContent = cd.toFixed(cd < 1 ? 1 : 0);
      } else {
        cdEl.classList.add("hidden");
      }
    });
  }

  // ABILITY TRAINER MODAL
  function openTrainer() {
    if (!faction) return;
    AudioSFX.click();
    mode = "paused";
    document.getElementById("trainerName").textContent = faction.trainer.name;
    document.getElementById("trainerTitle").textContent = faction.trainer.title;
    document.getElementById("trainerQuote").textContent = `"${faction.trainer.quote}"`;
    trainerOverlay.classList.add("active");
    try {
      renderTrainerList();
    } catch (err) {
      console.error("Trainer render error:", err);
      toast("Could not load trainer list — press Esc to unfreeze.");
    }
  }

  function renderTrainerList() {
    document.getElementById("trainerGold").textContent = player.gold;
    const list = document.getElementById("trainerList");
    list.innerHTML = "";
    faction.abilities.forEach((ab) => {
      const curRank = player.ranks[ab.id] || 0;
      const maxRank = ab.maxRank || (Array.isArray(ab.ranks) ? ab.ranks.length : 1);
      const maxed = curRank >= maxRank;
      const next = maxed ? null : (ab.ranks && ab.ranks[curRank]) || null;
      const reqLvl = next ? (next.level || next.levelReq || ab.tier || 1) : 1;
      const reqCost = next ? (next.cost || 0) : 0;
      const canLvl = next && player.level >= reqLvl;
      const canGold = next && player.gold >= reqCost;
      const canBuy = next && canLvl && canGold;

      const statParts = [];
      if (next) {
        if (next.dmg) statParts.push(`DMG ${next.dmg}`);
        if (next.heal) statParts.push(`HEAL ${next.heal}`);
        if (next.shield) statParts.push(`SHIELD ${next.shield}`);
        if (next.cd) statParts.push(`CD ${next.cd}s`);
      }

      const row = document.createElement("div");
      row.className = "ability-row" + (maxed ? " maxed" : "");
      row.innerHTML = `
        <div class="ability-icon-box">
          <span class="ability-key-tag">${ab.key}</span>
          ${ab.icon}
        </div>
        <div>
          <div class="ability-title-row">
            <span class="ability-name">${ab.name}</span>
            <span class="rank-pill">${curRank === 0 ? "Not Learned" : `Rank ${curRank} / ${maxRank}`}</span>
          </div>
          <div class="ability-desc">${ab.desc}</div>
          <div class="ability-stats">${maxed ? "Mastered at maximum rank." : `Next Rank: ${statParts.join(" • ")}`}</div>
        </div>
        <div class="train-action">
          ${maxed ? `<span class="req-text ok">✓ Max Rank</span>` : `
            <span class="req-text ${canLvl ? "ok" : ""}">Lv ${reqLvl} • ${reqCost}g</span>
            <button class="btn ${canBuy ? "btn-gold" : "btn-ghost"}" style="padding:7px 14px;font-size:12px;" ${canBuy ? "" : "disabled"}>
              ${curRank === 0 ? "Learn" : "Upgrade"}
            </button>
          `}
        </div>
      `;
      if (!maxed && canBuy) {
        row.querySelector("button").addEventListener("click", () => {
          player.gold -= reqCost;
          player.ranks[ab.id] = curRank + 1;
          const lo = ensureLoadout();
          if (curRank === 0 && lo.length < 6 && !lo.includes(ab.id)) {
            player.loadout = [...lo, ab.id];
          }
          AudioSFX.train();
          toast(`${curRank === 0 ? "Learned" : "Upgraded"} ${ab.name} (Rank ${player.ranks[ab.id]})!`);
          spawnParticles(player.x, player.y, faction.primary, 18, 170, 0.6);
          buildActionBar();
          renderTrainerList();
          updateHUD();
        });
      }
      list.appendChild(row);
    });
  }

  function openSpellbook() {
    if (!faction) return;
    AudioSFX.click();
    mode = "paused";
    const lo = ensureLoadout();
    document.getElementById("spellbookTitle").textContent = `${faction.shortName} Spellbook (${lo.length}/6 Equipped)`;
    const list = document.getElementById("spellbookList");
    list.innerHTML = "";

    // Equipped Loadout Bar summary at top of Spellbook
    const barInfo = document.createElement("div");
    barInfo.className = "ability-row maxed";
    barInfo.style.gridTemplateColumns = "1fr";
    const chips = LOADOUT_KEYS.map((hk, i) => {
      const ab = lo[i] ? faction.abilities.find((a) => a.id === lo[i]) : null;
      return `<span class="rank-pill" style="padding:4px 10px;font-size:12px;"><strong>${hk}:</strong> ${ab ? `${ab.icon} ${ab.name}` : "Empty"}</span>`;
    }).join(" ");
    barInfo.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">${chips}</div>`;
    list.appendChild(barInfo);

    faction.abilities.forEach((ab) => {
      const rank = player.ranks[ab.id] || 0;
      const spec = rank > 0 ? ab.ranks[rank - 1] : ab.ranks[0];
      const eqIdx = lo.indexOf(ab.id);
      const isEq = eqIdx !== -1;
      const row = document.createElement("div");
      row.className = "ability-row" + (isEq ? " maxed" : "");
      row.innerHTML = `
        <div class="ability-icon-box">
          <span class="ability-key-tag">${isEq ? LOADOUT_KEYS[eqIdx] : `Lv${ab.tier || 1}`}</span>
          ${ab.icon}
        </div>
        <div>
          <div class="ability-title-row">
            <span class="ability-name">${ab.name}</span>
            <span class="rank-pill">${rank > 0 ? `Rank ${rank}` : `Lv ${ab.tier || 1} • ${spec.cost}g`}</span>
          </div>
          <div class="ability-desc">${ab.desc}</div>
          <div class="ability-stats">Energy: ${ab.energy} • CD: ${spec.cd || ab.cd}s</div>
        </div>
        <div class="train-action">
          ${rank <= 0
            ? `<span class="req-text">Train at ${faction.trainer.name}</span>`
            : isEq
              ? `<button class="btn btn-ghost" style="padding:6px 12px;font-size:11.5px;">Unequip (${LOADOUT_KEYS[eqIdx]})</button>`
              : `<button class="btn btn-gold" style="padding:6px 12px;font-size:11.5px;" ${lo.length >= 6 ? "disabled" : ""}>Equip Slot</button>`}
        </div>
      `;
      if (rank > 0) {
        const btn = row.querySelector && row.querySelector("button");
        if (btn && btn.addEventListener) {
          btn.addEventListener("click", () => {
            if (isEq) {
              player.loadout = lo.filter((id) => id !== ab.id);
            } else if (lo.length < 6) {
              player.loadout = [...lo, ab.id];
            }
            AudioSFX.click();
            buildActionBar();
            saveGame(false);
            openSpellbook();
          });
        }
      }
      list.appendChild(row);
    });
    spellbookOverlay.classList.add("active");
  }

  function closeModals() {
    trainerOverlay.classList.remove("active");
    spellbookOverlay.classList.remove("active");
    if (npcOverlay) npcOverlay.classList.remove("active");
    if (pauseOverlay) pauseOverlay.classList.remove("active");
    if (lobbyOverlay) lobbyOverlay.classList.remove("active");
    if (expeditionsOverlay) expeditionsOverlay.classList.remove("active");
    ["bagOverlay", "achOverlay", "leaderOverlay"].forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.classList) el.classList.remove("active");
    });
    activeNpcRole = null;
    if (mode === "paused") mode = "play";
  }

  function renderExpeditions() {
    if (!faction || typeof EXPEDITIONS === "undefined") return;
    const isSun = faction.id === "sunforged";
    const list = document.getElementById("expZoneList");
    if (list) {
      list.innerHTML = "";
      EXPEDITIONS.forEach((ex, i) => {
        const isOpen = i < unlockedExp;
        const isCleared = i < unlockedExp - 1;
        const name = isSun ? ex.name : (ex.nameAsh || ex.name);
        const icon = isOpen ? (isSun ? ex.icon : (ex.iconAsh || ex.icon)) : "🔒";
        const stateText = isCleared ? "Cleared" : isOpen ? "Open" : "Sealed";
        const row = document.createElement("div");
        row.className = "exp-zone" + (isOpen ? " open" : " locked") + (i === selectedExpIdx ? " selected" : "");
        row.innerHTML = `
          <span class="exp-zone-icon">${icon}</span>
          <div>
            <div class="exp-zone-name">${name}</div>
            <div class="exp-zone-state ${isOpen ? "open" : ""}">${stateText}</div>
          </div>
        `;
        if (isOpen) {
          row.addEventListener("click", () => {
            selectedExpIdx = i;
            AudioSFX.click();
            renderExpeditions();
          });
        }
        list.appendChild(row);
      });
    }

    const exp = getActiveExp();
    const eName = isSun ? exp.name : (exp.nameAsh || exp.name);
    const eTitle = isSun ? exp.title : (exp.titleAsh || exp.title);
    const eGuard = isSun ? exp.guardian : (exp.guardianAsh || exp.guardian);
    const banner = document.getElementById("expBanner");
    if (banner && banner.style) {
      banner.style.background = `linear-gradient(180deg, ${exp.theme.wallTop}aa, ${exp.theme.wall}ee)`;
      banner.style.borderColor = exp.theme.accent;
    }
    const title = document.getElementById("expTitle");
    const guard = document.getElementById("expGuardian");
    const lore = document.getElementById("expLore");
    const btn = document.getElementById("btnStartExpedition");
    if (expTab === "raids") {
      if (title) title.textContent = "Rift Raids: Boss Rush";
      if (guard) guard.textContent = "All 5 Guardians";
      if (lore) lore.textContent = "Battle all 5 Dungeon Guardians back-to-back in pure 1v1 duels for massive gold rewards and Hall of Champions glory!";
      if (btn) btn.textContent = "Start Rift Raid (Boss Rush)";
    } else {
      if (title) title.textContent = eTitle;
      if (guard) guard.textContent = eGuard;
      if (lore) lore.textContent = exp.lore;
      if (btn) btn.textContent = `Travel to ${eName}`;
    }
  }

  function openExpeditions() {
    if (!expeditionsOverlay || !faction) return;
    AudioSFX.click();
    if (selectedExpIdx >= unlockedExp) selectedExpIdx = 0;
    mode = "paused";
    renderExpeditions();
    expeditionsOverlay.classList.add("active");
  }

  function startParkourStage(runIdx) {
    if (typeof Parkour === "undefined") return;
    activeParkourIdx = runIdx;
    mode = "parkour";
    if (parkourHud && parkourHud.classList) parkourHud.classList.remove("hidden");
    const rv = document.getElementById("btnReturnVillage");
    if (rv && rv.classList) rv.classList.remove("hidden");
    AudioSFX.horn();
    Parkour.start(
      runIdx,
      faction.id,
      vw,
      vh,
      (sec, medal) => {
        if (parkourHud && parkourHud.classList) parkourHud.classList.add("hidden");
        mode = "play";
        loadStage(runIdx === 0 ? 2 : 3);
        const mTxt = typeof sec === "number" ? ` (${sec.toFixed(1)}s • ${medal})` : "";
        toast(runIdx === 0
          ? `Parkour Cleared${mTxt}! Wave 2 begins!`
          : `Parkour Cleared${mTxt}! Face the Boss!`);
      },
      (msg) => {
        if (parkourHud && parkourHud.classList) parkourHud.classList.add("hidden");
        mode = "play";
        toast(msg);
        loadStage(runIdx === 0 ? 1 : 2);
      },
      {
        theme: getActiveExp().theme,
        expId: getActiveExp().id,
        wantRelic: !!(player.parkourQuestActive && !player.parkourQuestHasRelic && !player.parkourQuestDone),
        onRelic: () => {
          player.parkourQuestHasRelic = true;
          toast("💎 Found the Starlight Relic! Return to the Relic Collector in town!");
        },
        onLifeLost: (left) => {
          toast(`❤️ Backup Life Used! ${left} life left — respawning at start!`);
        },
        onCoin: (g) => { player.gold += g; },
        onSlimeStomp: () => {
          slimeStomps++;
          if (slimeStomps >= 3 && typeof GameSystems !== "undefined") {
            GameSystems.unlockAch("slime_stomp", toast, (rg) => { player.gold += rg; });
          }
        }
      }
    );
  }

  function enterTreasureVault() {
    inVault = true;
    enemies = [];
    projectiles = [];
    spikeTraps = [];
    telegraphs = [];
    crates = [];
    WORLD.width = Math.max(1000, vw);
    WORLD.height = Math.max(620, vh);
    player.x = 180;
    player.y = WORLD.height / 2;
    const cy = WORLD.height / 2;
    vaultChests = [
      { x: WORLD.width * 0.42, y: cy - 110, rarity: "common", label: "Gold Cache (+80g)", opened: false },
      { x: WORLD.width * 0.56, y: cy,       rarity: "rare",   label: "Rare Gear Chest",   opened: false },
      { x: WORLD.width * 0.42, y: cy + 110, rarity: "epic",   label: "Epic Vault Chest",  opened: false }
    ];
    toast("Treasure Vault Unlocked! Open all 3 chests, then step into the Exit Portal →");
  }

  function returnToVillage() {
    if (typeof Parkour !== "undefined") Parkour.stop();
    if (parkourHud && parkourHud.classList) parkourHud.classList.add("hidden");
    inVault = false;
    isRaidMode = false;
    closeModals();
    mode = "play";
    loadStage(0);
    toast(`Returned to ${faction.stages[0].name}.`);
  }

  function openLobby() {
    if (!lobbyOverlay) return;
    AudioSFX.click();
    if (pauseOverlay) pauseOverlay.classList.remove("active");
    mode = "paused";
    syncPauseUI();
    lobbyOverlay.classList.add("active");
  }

  function usePotion() {
    if (player.potions <= 0) {
      toast("No Healing Potions left! Visit the Innkeeper to buy more.");
      return;
    }
    if (player.hp >= player.maxHp) {
      addFloater(player.x, player.y - 34, "Full HP", "#9ef0b0", 13);
      return;
    }
    player.potions--;
    const healAmt = Math.round(player.maxHp * 0.55);
    player.hp = Math.min(player.maxHp, player.hp + healAmt);
    AudioSFX.heal();
    spawnParticles(player.x, player.y, "#6ef08d", 16, 140, 0.55);
    addFloater(player.x, player.y - 38, `+${healAmt} HP`, "#6ef08d", 16);
    toast(`Drank Healing Potion (+${healAmt} HP). ${player.potions} left.`);
    buildActionBar();
    updateHUD();
    if (mode === "play") saveGame(false);
  }

  // VILLAGE NPC MODALS (Blacksmith / Innkeeper / Scout)
  function openNpcModal(role) {
    if (!faction || !npcOverlay) return;
    AudioSFX.click();
    activeNpcRole = role;
    mode = "paused";
    renderNpcModal();
    npcOverlay.classList.add("active");
  }

  function renderNpcModal() {
    if (!activeNpcRole || !faction) return;
    document.getElementById("npcGold").textContent = player.gold;
    const kicker = document.getElementById("npcKicker");
    const title = document.getElementById("npcTitle");
    const quote = document.getElementById("npcQuote");
    const list = document.getElementById("npcList");
    list.innerHTML = "";
    const isSun = faction.id === "sunforged";

    if (activeNpcRole === "blacksmith") {
      kicker.textContent = "Village Forge";
      title.textContent = "Blacksmith";
      quote.textContent = isSun
        ? `"Good steel keeps a knight breathing. Bring me coin and I'll temper your gear."`
        : `"Obsidian needs heat and gold. Let me forge your weapon and plate stronger."`;

      // Weapon Upgrade row
      const wMax = player.weaponTier >= WEAPON_UPGRADES.length;
      const wNext = wMax ? null : WEAPON_UPGRADES[player.weaponTier];
      const wCanBuy = wNext && player.gold >= wNext.cost;
      const wRow = document.createElement("div");
      wRow.className = "ability-row" + (wMax ? " maxed" : "");
      wRow.innerHTML = `
        <div class="ability-icon-box">⚔️</div>
        <div>
          <div class="ability-title-row">
            <span class="ability-name">${wMax ? "Weapon Mastered" : wNext.label}</span>
            <span class="rank-pill">Tier ${player.weaponTier} / ${WEAPON_UPGRADES.length}</span>
          </div>
          <div class="ability-desc">${wMax ? "Your weapon is forged to perfection." : wNext.desc}</div>
          <div class="ability-stats">Current Bonus: +${getWeaponBonus()} Basic Attack Damage</div>
        </div>
        <div class="train-action">
          ${wMax ? `<span class="req-text ok">✓ Maxed</span>` : `
            <span class="req-text ${wCanBuy ? "ok" : ""}">${wNext.cost}g</span>
            <button class="btn ${wCanBuy ? "btn-gold" : "btn-ghost"}" style="padding:7px 14px;font-size:12px;" ${wCanBuy ? "" : "disabled"}>Forge</button>
          `}
        </div>
      `;
      if (!wMax && wCanBuy) {
        wRow.querySelector("button").addEventListener("click", () => {
          player.gold -= wNext.cost;
          player.weaponTier++;
          AudioSFX.train();
          spawnParticles(player.x, player.y, "#ffb347", 18, 170, 0.55);
          toast(`Forged ${wNext.label}! (+${wNext.bonus} Basic Attack Damage)`);
          renderNpcModal();
          updateHUD();
        });
      }
      list.appendChild(wRow);

      // Armor Upgrade row
      const aMax = player.armorTier >= ARMOR_UPGRADES.length;
      const aNext = aMax ? null : ARMOR_UPGRADES[player.armorTier];
      const aCanBuy = aNext && player.gold >= aNext.cost;
      const aRow = document.createElement("div");
      aRow.className = "ability-row" + (aMax ? " maxed" : "");
      aRow.innerHTML = `
        <div class="ability-icon-box">🛡️</div>
        <div>
          <div class="ability-title-row">
            <span class="ability-name">${aMax ? "Armor Mastered" : aNext.label}</span>
            <span class="rank-pill">Tier ${player.armorTier} / ${ARMOR_UPGRADES.length}</span>
          </div>
          <div class="ability-desc">${aMax ? "Your armor is reinforced to perfection." : aNext.desc}</div>
          <div class="ability-stats">Current Max HP: ${player.maxHp}</div>
        </div>
        <div class="train-action">
          ${aMax ? `<span class="req-text ok">✓ Maxed</span>` : `
            <span class="req-text ${aCanBuy ? "ok" : ""}">${aNext.cost}g</span>
            <button class="btn ${aCanBuy ? "btn-gold" : "btn-ghost"}" style="padding:7px 14px;font-size:12px;" ${aCanBuy ? "" : "disabled"}>Reinforce</button>
          `}
        </div>
      `;
      if (!aMax && aCanBuy) {
        aRow.querySelector("button").addEventListener("click", () => {
          player.gold -= aNext.cost;
          player.armorTier++;
          player.maxHp += aNext.bonus;
          player.hp = Math.min(player.maxHp, player.hp + aNext.bonus);
          AudioSFX.train();
          spawnParticles(player.x, player.y, "#7be8ff", 18, 170, 0.55);
          toast(`Forged ${aNext.label}! (+${aNext.bonus} Max HP)`);
          renderNpcModal();
          updateHUD();
        });
      }
      list.appendChild(aRow);
    } else if (activeNpcRole === "innkeeper") {
      kicker.textContent = "Village Tavern";
      title.textContent = "Innkeeper";
      quote.textContent = `"Pull up a stool, champion! Warm stew restores the body, and potions save lives on the battlefield."`;

      // Free Rest & Feast
      const needsRest = player.hp < player.maxHp || player.energy < player.maxEnergy;
      const restRow = document.createElement("div");
      restRow.className = "ability-row" + (!needsRest ? " maxed" : "");
      restRow.innerHTML = `
        <div class="ability-icon-box">🍲</div>
        <div>
          <div class="ability-title-row">
            <span class="ability-name">Rest &amp; Warm Meal</span>
            <span class="rank-pill">Free</span>
          </div>
          <div class="ability-desc">Restore 100% of your Health and Energy right here in the sanctuary.</div>
          <div class="ability-stats">HP: ${Math.ceil(player.hp)}/${player.maxHp} • Energy: ${Math.floor(player.energy)}/${player.maxEnergy}</div>
        </div>
        <div class="train-action">
          <button class="btn ${needsRest ? "btn-gold" : "btn-ghost"}" style="padding:7px 14px;font-size:12px;" ${needsRest ? "" : "disabled"}>
            ${needsRest ? "Rest" : "Full"}
          </button>
        </div>
      `;
      if (needsRest) {
        restRow.querySelector("button").addEventListener("click", () => {
          player.hp = player.maxHp;
          player.energy = player.maxEnergy;
          AudioSFX.heal();
          spawnParticles(player.x, player.y, "#6ef08d", 16, 130, 0.5);
          toast("Rested at the Inn! Health & Energy fully restored.");
          renderNpcModal();
          updateHUD();
        });
      }
      list.appendChild(restRow);

      // Buy Healing Potion (Press H in combat)
      const potFull = player.potions >= MAX_POTIONS;
      const potCanBuy = !potFull && player.gold >= POTION_COST;
      const potRow = document.createElement("div");
      potRow.className = "ability-row" + (potFull ? " maxed" : "");
      potRow.innerHTML = `
        <div class="ability-icon-box">🧪</div>
        <div>
          <div class="ability-title-row">
            <span class="ability-name">Healing Potion</span>
            <span class="rank-pill">Carried: ${player.potions} / ${MAX_POTIONS}</span>
          </div>
          <div class="ability-desc">Press <strong>H</strong> anytime in battle to restore 55% Max HP immediately.</div>
          <div class="ability-stats">Heals ${Math.round(player.maxHp * 0.55)} HP per potion</div>
        </div>
        <div class="train-action">
          ${potFull ? `<span class="req-text ok">✓ Full</span>` : `
            <span class="req-text ${potCanBuy ? "ok" : ""}">${POTION_COST}g</span>
            <button class="btn ${potCanBuy ? "btn-gold" : "btn-ghost"}" style="padding:7px 14px;font-size:12px;" ${potCanBuy ? "" : "disabled"}>Buy</button>
          `}
        </div>
      `;
      if (potCanBuy) {
        potRow.querySelector("button").addEventListener("click", () => {
          player.gold -= POTION_COST;
          player.potions++;
          AudioSFX.coin();
          toast(`Bought a Healing Potion! (${player.potions}/${MAX_POTIONS}) — Press H in combat.`);
          buildActionBar();
          renderNpcModal();
          updateHUD();
        });
      }
      list.appendChild(potRow);
    } else if (activeNpcRole === "scout") {
      kicker.textContent = "Scout's Dispatch";
      title.textContent = "Scout";
      quote.textContent = `"I've tracked the enemy past the War-Gate. Finish these bounties for bonus gold before you confront their leader."`;

      // Bounty 1: Training Warmup (hit Training Dummy 5 times)
      const dDone = player.dummyHits >= 5;
      const dRow = document.createElement("div");
      dRow.className = "ability-row" + (player.bountyDummyClaimed ? " maxed" : "");
      dRow.innerHTML = `
        <div class="ability-icon-box">🎯</div>
        <div>
          <div class="ability-title-row">
            <span class="ability-name">Bounty: Warmup Strike</span>
            <span class="rank-pill">${Math.min(5, player.dummyHits)} / 5 Hits</span>
          </div>
          <div class="ability-desc">Test your blade on the village Training Dummy 5 times, then claim your pay.</div>
          <div class="ability-stats">Reward: +40g</div>
        </div>
        <div class="train-action">
          ${player.bountyDummyClaimed ? `<span class="req-text ok">✓ Claimed</span>` : `
            <button class="btn ${dDone ? "btn-gold" : "btn-ghost"}" style="padding:7px 14px;font-size:12px;" ${dDone ? "" : "disabled"}>
              ${dDone ? "Claim 40g" : "In Progress"}
            </button>
          `}
        </div>
      `;
      if (!player.bountyDummyClaimed && dDone) {
        dRow.querySelector("button").addEventListener("click", () => {
          player.bountyDummyClaimed = true;
          player.gold += 40;
          AudioSFX.coin();
          spawnParticles(player.x, player.y, "#ffd65c", 18, 160, 0.55);
          toast("Bounty Complete! +40g from the Scout.");
          renderNpcModal();
          updateHUD();
        });
      }
      list.appendChild(dRow);

      // Bounty 2: Vanguard Hunter (auto-paid in combat upon 5 kills!)
      const vRow = document.createElement("div");
      vRow.className = "ability-row" + (player.bountyVanguardClaimed ? " maxed" : "");
      vRow.innerHTML = `
        <div class="ability-icon-box">📜</div>
        <div>
          <div class="ability-title-row">
            <span class="ability-name">Bounty: Clear the Vanguard</span>
            <span class="rank-pill">${player.bountyVanguardClaimed ? "Done" : player.bountyVanguardAccepted ? "Active" : "Available"}</span>
          </div>
          <div class="ability-desc">Accept this contract to earn an automatic +85g bonus once you defeat 5 enemies past the War-Gate.</div>
          <div class="ability-stats">Reward: +85g (auto-delivered on completion)</div>
        </div>
        <div class="train-action">
          ${player.bountyVanguardClaimed ? `<span class="req-text ok">✓ Paid</span>` : player.bountyVanguardAccepted ? `<span class="req-text ok">Accepted</span>` : `
            <button class="btn btn-gold" style="padding:7px 14px;font-size:12px;">Accept</button>
          `}
        </div>
      `;
      if (!player.bountyVanguardAccepted && !player.bountyVanguardClaimed) {
        vRow.querySelector("button").addEventListener("click", () => {
          player.bountyVanguardAccepted = true;
          AudioSFX.train();
          toast("Bounty Accepted! Defeat 5 enemies past the War-Gate for +85g.");
          renderNpcModal();
        });
      }
      list.appendChild(vRow);

      // Campaign Intel card
      const bossStage = faction.stages[3];
      const intelRow = document.createElement("div");
      intelRow.className = "ability-row";
      intelRow.innerHTML = `
        <div class="ability-icon-box">🗺️</div>
        <div>
          <div class="ability-title-row">
            <span class="ability-name">Campaign Intel</span>
            <span class="rank-pill">3 Stages</span>
          </div>
          <div class="ability-desc">
            1) ${faction.stages[1].name} (5 foes) •
            2) ${faction.stages[2].name} (8 foes) •
            3) <strong>${bossStage.boss.name}</strong> (${bossStage.boss.hp} HP, AoE shockwave!)
          </div>
        </div>
        <div class="train-action"><span class="req-text">Intel</span></div>
      `;
      list.appendChild(intelRow);
    } else if (activeNpcRole === "relic_keeper") {
      kicker.textContent = "2D Parkour Quest";
      title.textContent = "Relic Collector";
      quote.textContent = `"My precious Starlight Relic fell high above the 2D dungeon ledges! Bring it back and I'll reward you handsomely."`;

      const row = document.createElement("div");
      const done = !!player.parkourQuestDone;
      const hasRelic = !!player.parkourQuestHasRelic;
      const active = !!player.parkourQuestActive;
      row.className = "ability-row" + (done ? " maxed" : "");
      row.innerHTML = `
        <div class="ability-icon-box">💎</div>
        <div>
          <div class="ability-title-row">
            <span class="ability-name">Retrieve the Starlight Relic</span>
            <span class="rank-pill">${done ? "Completed" : hasRelic ? "Ready!" : active ? "Active" : "Available"}</span>
          </div>
          <div class="ability-desc">Enter any dungeon's <strong>2D Parkour</strong> stage and grab the glowing cyan diamond floating high above the platforms.</div>
          <div class="ability-stats">Reward: +150g + Guaranteed Rare/Epic Loot Drop!</div>
        </div>
        <div class="train-action">
          ${done ? `<span class="req-text ok">✓ Claimed</span>` : hasRelic ? `<button class="btn btn-gold" style="padding:7px 14px;font-size:12px;">Claim Reward</button>` : active ? `<span class="req-text ok">In Progress</span>` : `<button class="btn btn-gold" style="padding:7px 14px;font-size:12px;">Accept Quest</button>`}
        </div>
      `;
      if (!done && !active) {
        row.querySelector("button").addEventListener("click", () => {
          player.parkourQuestActive = true;
          AudioSFX.train();
          toast("Quest Accepted! Find the glowing Starlight Relic inside any 2D Parkour run!");
          renderNpcModal();
        });
      } else if (!done && hasRelic) {
        row.querySelector("button").addEventListener("click", () => {
          player.parkourQuestDone = true;
          player.gold += 150;
          AudioSFX.levelUp();
          spawnParticles(player.x, player.y, "#7cf8ff", 24, 180, 0.65);
          if (typeof GameSystems !== "undefined") {
            const drop = GameSystems.rollLoot("rare");
            if (drop) {
              GameSystems.addItem(drop);
              toast(`Quest Complete! +150g & ${drop.icon} ${drop.name} (${drop.rarity})!`);
            } else toast("Quest Complete! +150g from the Relic Collector!");
          } else {
            toast("Quest Complete! +150g from the Relic Collector!");
          }
          renderNpcModal();
          updateHUD();
        });
      }
      list.appendChild(row);
    }
  }

  // COMBAT & ABILITIES
  function basicAttack() {
    if (player.attackCd > 0) return;
    player.attackCd = frenzyTimer > 0 ? 0.22 : 0.34;
    AudioSFX.swing();
    const ang = player.angle;
    const range = 74;
    const gb = typeof GameSystems !== "undefined" ? GameSystems.getGearBonus() : { dmg: 0 };
    const rawDmg = 16 + (player.level - 1) * 5 + getWeaponBonus() + gb.dmg + (player.buff && player.buff.id === "might" ? 6 : 0);
    const dmg = Math.round(rawDmg * (frenzyTimer > 0 ? 1.3 : 1));
    effects.push({ type: "arc", x: player.x, y: player.y, angle: ang, range, spread: 1.0, color: faction.secondary, life: 0.16, maxLife: 0.16 });
    let hitAny = false;
    enemies.forEach((e) => {
      const d = dist(player.x, player.y, e.x, e.y);
      if (d <= range + e.r) {
        const ea = Math.atan2(e.y - player.y, e.x - player.x);
        const diff = Math.abs(Math.atan2(Math.sin(ea - ang), Math.cos(ea - ang)));
        if (diff <= 0.95) {
          damageEnemy(e, dmg, false);
          hitAny = true;
        }
      }
    });
    if (hitAny) AudioSFX.hit();
    // Smashable dungeon crates (+gold & occasional loot!)
    if (!villageState && crates.length > 0) {
      crates.forEach((c) => {
        if (!c.broken && dist(player.x, player.y, c.x, c.y) <= range + 20) {
          c.broken = true;
          const g = 12;
          player.gold += g;
          AudioSFX.coin();
          spawnParticles(c.x, c.y, "#c98b47", 12, 140, 0.45);
          addFloater(c.x, c.y - 18, `+${g}g`, "#ffd966", 14);
          if (typeof GameSystems !== "undefined") {
            GameSystems.unlockAch("crate_smash", toast, (rg) => { player.gold += rg; });
            if (Math.random() < 0.35) {
              const drop = GameSystems.rollLoot("common");
              if (drop) {
                GameSystems.addItem(drop);
                GameSystems.unlockAch("loot_hunter", toast, (rg) => { player.gold += rg; });
                toast(`Loot Drop: ${drop.icon} ${drop.name} (${drop.rarity}) — Press I!`);
              }
            }
          }
        }
      });
    }
  }

  function castAbility(id) {
    const ab = faction.abilities.find((a) => a.id === id);
    if (!ab) return;
    const rank = player.ranks[id];
    if (rank <= 0) {
      toast(`Train ${ab.name} with ${faction.trainer.name}!`);
      return;
    }
    if (player.cooldowns[id] > 0) return;
    if (player.energy < ab.energy) {
      addFloater(player.x, player.y - 34, "Low Energy", "#6bb3ff", 13);
      return;
    }
    const spec = ab.ranks[rank - 1];
    player.energy -= ab.energy;
    player.cooldowns[id] = spec.cd || ab.cd;

    const worldMx = camX + mouseX;
    const worldMy = camY + mouseY;
    const ang = Math.atan2(worldMy - player.y, worldMx - player.x);
    const isSun = faction.id === "sunforged";

    if (ab.type === "cleave") {
      isSun ? AudioSFX.castSun() : AudioSFX.castAsh();
      effects.push({ type: "arc", x: player.x, y: player.y, angle: ang, range: spec.range, spread: 1.5, color: faction.primary, life: 0.25, maxLife: 0.25 });
      enemies.forEach((e) => {
        if (dist(player.x, player.y, e.x, e.y) <= spec.range + e.r) {
          const ea = Math.atan2(e.y - player.y, e.x - player.x);
          if (Math.abs(Math.atan2(Math.sin(ea - ang), Math.cos(ea - ang))) <= 1.25) {
            damageEnemy(e, spec.dmg, true);
          }
        }
      });
      shake = Math.max(shake, 5);
    } else if (ab.type === "ward") {
      AudioSFX.heal();
      player.hp = Math.min(player.maxHp, player.hp + spec.heal);
      player.shield = Math.max(player.shield, spec.shield);
      addFloater(player.x, player.y - 38, `+${spec.heal} HP`, "#6ef08d", 15);
      effects.push({ type: "ring", x: player.x, y: player.y, r: 68, color: faction.secondary, life: 0.45, maxLife: 0.45 });
      spawnParticles(player.x, player.y, "#ffe896", 14, 120, 0.5);
    } else if (ab.type === "nova") {
      AudioSFX.castAsh();
      player.hp = Math.min(player.maxHp, player.hp + (spec.heal || 0));
      effects.push({ type: "ring", x: player.x, y: player.y, r: spec.radius, color: faction.primary, life: 0.4, maxLife: 0.4 });
      spawnParticles(player.x, player.y, faction.primary, 20, 220, 0.5);
      enemies.forEach((e) => {
        const d = dist(player.x, player.y, e.x, e.y);
        if (d <= spec.radius + e.r) {
          damageEnemy(e, spec.dmg, true);
          const pa = Math.atan2(e.y - player.y, e.x - player.x);
          e.x = clamp(e.x + Math.cos(pa) * 44, 40, WORLD.width - 40);
          e.y = clamp(e.y + Math.sin(pa) * 44, 40, WORLD.height - 40);
          if (!e.isDummy) WorldArt.resolveWorldCollisions(e, e.r * 0.85, props, WORLD);
        }
      });
      shake = Math.max(shake, 7);
    } else if (ab.type === "beam") {
      AudioSFX.castSun();
      const len = 460;
      const x2 = player.x + Math.cos(ang) * len;
      const y2 = player.y + Math.sin(ang) * len;
      effects.push({ type: "beam", x1: player.x, y1: player.y, x2, y2, width: spec.width, color: faction.primary, life: 0.3, maxLife: 0.3 });
      enemies.forEach((e) => {
        const d = pointToSegmentDist(e.x, e.y, player.x, player.y, x2, y2);
        if (d <= spec.width * 0.7 + e.r) damageEnemy(e, spec.dmg, true);
      });
      shake = Math.max(shake, 6);
    } else if (ab.type === "projectile") {
      AudioSFX.castAsh();
      projectiles.push({
        fromPlayer: true,
        x: player.x + Math.cos(ang) * 20,
        y: player.y + Math.sin(ang) * 20,
        vx: Math.cos(ang) * 460,
        vy: Math.sin(ang) * 460,
        r: 12,
        dmg: spec.dmg,
        splash: spec.radius,
        color: faction.primary,
        life: 1.5
      });
    } else if (ab.type === "aoe_dot") {
      AudioSFX.castSun();
      zones.push({ x: player.x, y: player.y, r: spec.radius, dmg: spec.dmg, tick: 0.5, life: 4.0, color: faction.primary });
    } else if (ab.type === "totem") {
      AudioSFX.castAsh();
      totems.push({ x: player.x + Math.cos(ang) * 40, y: player.y + Math.sin(ang) * 40, dmg: spec.dmg, life: spec.duration, fireCd: 0.4 });
      spawnParticles(player.x + Math.cos(ang) * 40, player.y + Math.sin(ang) * 40, faction.primary, 14, 120, 0.4);
    } else if (ab.type === "dash") {
      isSun ? AudioSFX.castSun() : AudioSFX.castAsh();
      player.dashTimer = 0.22;
      player.dashVx = Math.cos(ang) * (spec.dist / 0.22);
      player.dashVy = Math.sin(ang) * (spec.dist / 0.22);
      player.invuln = 0.26;
      player.dashDmg = spec.dmg;
      shake = Math.max(shake, 5);
    } else if (ab.type === "meteor") {
      isSun ? AudioSFX.castSun() : AudioSFX.castAsh();
      const tx = clamp(worldMx, 60, WORLD.width - 60);
      const ty = clamp(worldMy, 60, WORLD.height - 60);
      effects.push({ type: "meteor", x: tx, y: ty, r: spec.radius, color: faction.primary, life: 0.55, maxLife: 0.55 });
      spawnParticles(tx, ty, faction.primary, 32, 260, 0.7);
      enemies.forEach((e) => {
        if (dist(tx, ty, e.x, e.y) <= spec.radius + e.r) damageEnemy(e, spec.dmg, true);
      });
      shake = Math.max(shake, 11);
    } else if (ab.type === "chain") {
      isSun ? AudioSFX.castSun() : AudioSFX.castAsh();
      const targets = enemies.slice().sort((a, b) => dist(player.x, player.y, a.x, a.y) - dist(player.x, player.y, b.x, b.y)).slice(0, spec.targets || 4);
      let prevX = player.x, prevY = player.y;
      targets.forEach((t) => {
        effects.push({ type: "beam", x1: prevX, y1: prevY, x2: t.x, y2: t.y, width: 10, color: faction.secondary, life: 0.28, maxLife: 0.28 });
        damageEnemy(t, spec.dmg, true);
        prevX = t.x; prevY = t.y;
      });
      shake = Math.max(shake, 6);
    } else if (ab.type === "buff_frenzy") {
      AudioSFX.levelUp();
      frenzyTimer = spec.duration || 7;
      player.shield = Math.max(player.shield, spec.shield || 45);
      effects.push({ type: "pillar", x: player.x, y: player.y, color: faction.primary, life: 0.7, maxLife: 0.7 });
      toast(`${ab.name}! +40% Speed & +30% Damage for ${frenzyTimer}s!`);
    } else if (ab.type === "meteor_rain") {
      isSun ? AudioSFX.castSun() : AudioSFX.castAsh();
      const cnt = spec.count || 5;
      for (let i = 0; i < cnt; i++) {
        const ox = (Math.random() - 0.5) * 260;
        const oy = (Math.random() - 0.5) * 180;
        const tx = clamp(worldMx + ox, 80, WORLD.width - 80);
        const ty = clamp(worldMy + oy, 110, WORLD.height - 60);
        effects.push({ type: "meteor", x: tx, y: ty, r: spec.radius, color: faction.primary, life: 0.55, maxLife: 0.55 });
        spawnParticles(tx, ty, faction.primary, 18, 200, 0.55);
        enemies.slice().forEach((e) => {
          if (dist(tx, ty, e.x, e.y) <= spec.radius + e.r) damageEnemy(e, spec.dmg, true);
        });
      }
      shake = Math.max(shake, 12);
    }
  }

  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    if (len2 === 0) return dist(px, py, x1, y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / len2;
    t = clamp(t, 0, 1);
    return dist(px, py, x1 + t * dx, y1 + t * dy);
  }

  let hitstopTimer = 0;
  let combatCombo = 0;
  let combatComboTimer = 0;
  let lastBroadcastId = "";

  function damageEnemy(e, amount, heavy) {
    const gb = typeof GameSystems !== "undefined" ? GameSystems.getGearBonus() : { crit: 0 };
    const pb = typeof GameSystems !== "undefined" && GameSystems.getPerkBonus ? GameSystems.getPerkBonus() : { crit: 0, lifesteal: 0 };
    const isCrit = Math.random() < ((heavy ? 0.24 : 0.14) + (gb.crit || 0) + (pb.crit || 0));
    const dmg = Math.round(amount * (isCrit ? 1.55 : 1));
    e.hp -= dmg;
    e.hitFlash = settings.shakeFlash ? 0.12 : 0;
    if (isCrit) {
      AudioSFX.crit();
      if (settings.shakeFlash) hitstopTimer = Math.max(hitstopTimer, 0.036);
    }
    if (pb.lifesteal > 0 && !e.isDummy) {
      player.hp = Math.min(player.maxHp, player.hp + Math.max(1, Math.round(dmg * pb.lifesteal)));
    }
    if (!e.isDummy) {
      combatCombo++;
      combatComboTimer = 3.5;
      // Elemental status effects on heavy ability hits
      if (heavy) {
        if (faction && faction.id === "sunforged") {
          if (Math.random() < 0.45) e.burnTimer = Math.max(e.burnTimer || 0, 3.0);
          if (Math.random() < 0.22 && !e.isBoss) e.stunTimer = Math.max(e.stunTimer || 0, 1.0);
        } else {
          if (Math.random() < 0.45) e.burnTimer = Math.max(e.burnTimer || 0, 3.4);
          if (Math.random() < 0.35) e.slowTimer = Math.max(e.slowTimer || 0, 2.8);
        }
      }
      // Boss Phase 2 Enrage cut-in at 50% HP!
      if (e.isBoss && !e.phase2 && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
        e.phase2 = true;
        e.speed = Math.round(e.speed * 1.28);
        e.specialCd = Math.min(e.specialCd || 1, 0.6);
        shake = Math.max(shake, 12);
        AudioSFX.horn();
        effects.push({ type: "ring", x: e.x, y: e.y, r: 150, color: "#ff4433", life: 0.65, maxLife: 0.65 });
        spawnParticles(e.x, e.y, "#ff5533", 28, 240, 0.7);
        toast(`🔥 ${e.name} ENRAGED — PHASE 2!`);
      }
    }
    addFloater(e.x + (Math.random() - 0.5) * 18, e.y - e.r - 6, isCrit ? `${dmg}!` : `${dmg}`, isCrit ? "#ffe169" : "#fff", isCrit ? 19 : 14);
    spawnParticles(e.x, e.y, e.color, isCrit ? 10 : 5, 130, 0.35);
    if (e.isDummy) {
      player.dummyHits++;
      dummyCombo++;
      dummyComboDmg += dmg;
      dummyComboTimer = 3.2;
      e.hp = e.maxHp;
      if (player.dummyHits === 5 && !player.bountyDummyClaimed) {
        toast("Scout Bounty Ready! Talk to the Scout to claim +40g.");
      }
      return;
    }
    if (e.hp <= 0) handleEnemyDeath(e);
  }

  function handleEnemyDeath(e) {
    const idx = enemies.indexOf(e);
    if (idx === -1) return;
    enemies.splice(idx, 1);
    totalKills++;
    if (typeof GameSystems !== "undefined") {
      GameSystems.unlockAch("first_blood", toast, (rg) => { player.gold += rg; });
      if (!e.isBoss && Math.random() < 0.22) {
        const drop = GameSystems.rollLoot("common");
        if (drop) {
          GameSystems.addItem(drop);
          GameSystems.unlockAch("loot_hunter", toast, (rg) => { player.gold += rg; });
          toast(`Loot Drop: ${drop.icon} ${drop.name} (${drop.rarity}) — Press I!`);
        }
      }
    }
    if (!e.isBoss) killsThisStage++;
    if (player.bountyVanguardAccepted && !player.bountyVanguardClaimed && totalKills >= 5) {
      player.bountyVanguardClaimed = true;
      player.gold += 85;
      AudioSFX.coin();
      toast("Scout Bounty Complete! +85g Vanguard bonus earned!");
      if (typeof GameSystems !== "undefined") GameSystems.unlockAch("bounty_done", toast, (rg) => { player.gold += rg; });
    }
    const dc = getDiffCfg();
    const xpGain = Math.round((e.isBoss ? 140 : 24 + stageIdx * 10) * dc.rewardMul);
    const goldGain = Math.round((e.isBoss ? 120 : 14 + Math.floor(Math.random() * 10) + stageIdx * 5) * dc.rewardMul);
    gainXP(xpGain);
    pickups.push({ x: e.x, y: e.y, gold: goldGain, life: 16 });
    spawnParticles(e.x, e.y, e.color, e.isBoss ? 40 : 16, 220, 0.6);

    const sc = faction.stages[stageIdx];
    if (e.isBoss) {
      AudioSFX.levelUp();
      player.gold += 150;
      if (typeof GameSystems !== "undefined") {
        GameSystems.unlockAch("first_boss", toast, (rg) => { player.gold += rg; });
        if (isRaidMode) GameSystems.unlockAch("raid_clear", toast, (rg) => { player.gold += rg; });
        if (selectedExpIdx >= 4) GameSystems.unlockAch("citadel_win", toast, (rg) => { player.gold += rg; });
        if (selectedExpIdx >= 5) {
          GameSystems.unlockAch("eclipse_win", toast, (rg) => { player.gold += rg; });
          if (typeof RiftExtras !== "undefined" && RiftExtras.addShards) RiftExtras.addShards(3);
          const mythic = GameSystems.rollLoot("mythic");
          if (mythic) { GameSystems.addItem(mythic); toast(`🌑 MYTHIC DROP: ${mythic.icon} ${mythic.name} + 3 Mythic Shards!`); }
          if (typeof VictoryCutscene !== "undefined") {
            mode = "victory_cutscene";
            hud.classList.add("hidden");
            bossBarWrap.classList.add("hidden");
            VictoryCutscene.start(() => {
              hud.classList.remove("hidden");
              mode = "play";
              returnToVillage();
              toast("👑 VICTORY! You brought peace to the Shattered Reach — Ascension unlocked!");
            }, vw, vh);
            return;
          }
        } else if (typeof RiftExtras !== "undefined" && RiftExtras.getAscensionTier && RiftExtras.getAscensionTier() > 0) {
          RiftExtras.addShards(1);
        }
        GameSystems.submitScore({
          name: getPlayerUsername() || faction.championName,
          faction: faction.id,
          difficulty: settings.difficulty,
          level: player.level,
          kills: totalKills,
          clearMs: Math.max(5000, Date.now() - runStartMs),
          mode: isRaidMode ? "raid" : "campaign"
        });
      }
      if (isRaidMode) {
        if (raidBossIdx < EXPEDITIONS.length - 1) {
          raidBossIdx++;
          toast(`Boss ${raidBossIdx}/5 Cleared! Next Guardian incoming...`);
          setTimeout(() => { if (faction && isRaidMode) loadStage(3); }, 1300);
        } else {
          player.gold += 300;
          toast("RIFT RAIDS CHAMPION! +300g bonus — Entering Treasure Vault!");
          isRaidMode = false;
          setTimeout(() => { if (faction) enterTreasureVault(); }, 1200);
        }
        return;
      }
      if (selectedExpIdx + 1 >= unlockedExp && unlockedExp < EXPEDITIONS.length) {
        unlockedExp = selectedExpIdx + 2;
        settings.unlockedExp = unlockedExp;
        persistSettings();
        const nextName = EXPEDITIONS[unlockedExp - 1].name;
        toast(`Victory! ${e.name} defeated (+150g)! Unlocked: ${nextName}! Entering Treasure Vault...`);
      } else {
        toast(`Victory! ${e.name} defeated (+150g)! Entering Treasure Vault...`);
      }
      saveGame(false);
      setTimeout(() => {
        if (faction) enterTreasureVault();
      }, 1300);
    } else if (!sc.boss && killsThisStage >= sc.goalKills && !stageCleared) {
      stageCleared = true;
      AudioSFX.train();
      if (stageIdx === 1) {
        toast("Wave 1 Cleared! Entering 2D Parkour: Canopy Run...");
        setTimeout(() => {
          if (mode === "play" && stageIdx === 1 && stageCleared) startParkourStage(0);
        }, 900);
      } else if (stageIdx === 2) {
        toast("Wave 2 Cleared! Entering 2D Parkour: Rootbound Trial...");
        setTimeout(() => {
          if (mode === "play" && stageIdx === 2 && stageCleared) startParkourStage(1);
        }, 900);
      } else {
        toast("Stage Cleared! Visit the Trainer or click Advance ➔");
      }
    }
  }

  function gainXP(amount) {
    player.xp += amount;
    addFloater(player.x, player.y - 46, `+${amount} XP`, "#c98bff", 13);
    while (player.xp >= player.xpNext) {
      player.xp -= player.xpNext;
      player.level++;
      player.xpNext = Math.round(player.xpNext * 1.35);
      player.maxHp += 26;
      player.hp = player.maxHp;
      player.maxEnergy += 12;
      player.energy = player.maxEnergy;
      AudioSFX.levelUp();
      effects.push({ type: "pillar", x: player.x, y: player.y, color: "#ffe17d", life: 0.9, maxLife: 0.9 });
      toast(`Level Up! You are now Level ${player.level}! Visit ${faction.trainer.name} for new ranks.`);
      saveGame(false);
    }
  }

  function damagePlayer(amount) {
    if (player.invuln > 0) return;
    let rem = amount;
    if (player.shield > 0) {
      const abs = Math.min(player.shield, rem);
      player.shield -= abs;
      rem -= abs;
    }
    if (rem > 0) {
      player.hp -= rem;
      addFloater(player.x, player.y - 30, `-${Math.round(rem)}`, "#ff6b6b", 15);
      shake = Math.max(shake, 4);
    }
    player.invuln = 0.25;
    if (player.hp <= 0) {
      player.hp = 0;
      mode = "end";
      hud.classList.add("hidden");
      document.getElementById("endEmblem").textContent = "💀";
      document.getElementById("endTitle").textContent = "Fallen in Battle";
      document.getElementById("endSubtitle").textContent =
        `The war for ${faction.fallenKing} is not over. Train harder and return to the fight.`;
      document.getElementById("endStats").innerHTML =
        `<span>Level ${player.level}</span><span>•</span><span>${totalKills} Enemies Defeated</span>`;
      endOverlay.classList.add("active");
    }
  }

  // UPDATE LOOP
  function update(dt) {
    time += dt;
    if (shake > 0) shake = Math.max(0, shake - dt * 28);
    if (combatComboTimer > 0) {
      combatComboTimer -= dt;
      if (combatComboTimer <= 0) combatCombo = 0;
    }
    if (hitstopTimer > 0) {
      hitstopTimer = Math.max(0, hitstopTimer - dt);
      return;
    }
    // Tick elemental status effects (Burn / Slow / Stun) on active enemies
    if (mode === "play" && enemies.length > 0) {
      enemies.slice().forEach((e) => {
        if (e.burnTimer > 0) {
          e.burnTimer -= dt;
          e.burnTick = (e.burnTick || 0) - dt;
          if (e.burnTick <= 0) {
            e.burnTick = 0.6;
            const bDmg = Math.max(4, Math.round(6 + player.level * 1.8));
            e.hp -= bDmg;
            addFloater(e.x, e.y - e.r - 12, `🔥${bDmg}`, "#ff8844", 12);
            if (e.hp <= 0 && !e.isDummy) handleEnemyDeath(e);
          }
        }
        if (e.slowTimer > 0) e.slowTimer -= dt;
        if (e.stunTimer > 0) e.stunTimer -= dt;
      });
    }

    if (mode === "story") {
      Cutscene.update(dt);
      return;
    }

    if (mode === "victory_cutscene") {
      if (typeof VictoryCutscene !== "undefined") VictoryCutscene.update(dt);
      return;
    }

    if (mode === "parkour") {
      if (typeof Parkour !== "undefined") Parkour.update(dt, keys, vw, vh);
      return;
    }

    if (mode === "prologue") {
      prologueTimer += dt;
      if (prologueTimer > 2.2 && prologuePhase === 0) {
        prologuePhase = 1;
        AudioSFX.crit();
        shake = 10;
        spawnParticles(vw / 2, vh / 2, "#ffd970", 28, 260, 0.9);
        spawnParticles(vw / 2, vh / 2, "#ff5c33", 28, 260, 0.9);
        prologueSub.textContent = "With a blinding flash, both King Aurelian and King Vaelgor fall!";
      }
      if (prologueTimer > 4.6) {
        prologueBanner.classList.add("hidden");
        if (pendingFaction) {
          const chosen = pendingFaction;
          pendingFaction = null;
          startCampaign(chosen);
        } else {
          openFactionSelect();
        }
      }
      updateParticles(dt);
      return;
    }

    if (mode !== "play" || !faction) return;

    // Periodic auto-save every 15 seconds while playing
    autoSaveTimer += dt;
    if (autoSaveTimer >= 15) {
      autoSaveTimer = 0;
      saveGame(false);
    }

    // Cooldowns, regen, Dodge Roll, Frenzy & Fountain Blessing timer
    player.attackCd = Math.max(0, player.attackCd - dt);
    player.invuln = Math.max(0, player.invuln - dt);
    dodgeCd = Math.max(0, dodgeCd - dt);
    if (frenzyTimer > 0) frenzyTimer = Math.max(0, frenzyTimer - dt);
    const eRegen = player.buff && player.buff.id === "energy" ? 17.5 : 14;
    player.energy = Math.min(player.maxEnergy, player.energy + eRegen * dt);
    if (player.buff) {
      player.buff.remaining -= dt;
      if (player.buff.remaining <= 0) {
        if (player.buff.id === "vigor") {
          player.maxHp = Math.max(100, player.maxHp - 25);
          player.hp = Math.min(player.hp, player.maxHp);
        }
        toast(`${player.buff.label} blessing has faded.`);
        player.buff = null;
      }
    }
    if (dummyComboTimer > 0) {
      dummyComboTimer -= dt;
      if (dummyComboTimer <= 0) {
        dummyCombo = 0;
        dummyComboDmg = 0;
      }
    }
    Object.keys(player.cooldowns).forEach((k) => {
      if (player.cooldowns[k] > 0) player.cooldowns[k] = Math.max(0, player.cooldowns[k] - dt);
    });

    // Movement & 2.5D solid building/fountain/tree collision
    player.isMoving = false;
    if (dodgeTimer > 0) {
      dodgeTimer -= dt;
      player.isMoving = true;
      player.x = clamp(player.x + dodgeVx * dt, 40, WORLD.width - 40);
      player.y = clamp(player.y + dodgeVy * dt, 40, WORLD.height - 40);
      WorldArt.resolveWorldCollisions(player, 16, props, WORLD);
      if (Math.random() < 0.6) spawnParticles(player.x, player.y + 14, "#e8dfc8", 1, 50, 0.25);
    } else if (player.dashTimer > 0) {
      player.dashTimer -= dt;
      player.isMoving = true;
      player.x = clamp(player.x + player.dashVx * dt, 40, WORLD.width - 40);
      player.y = clamp(player.y + player.dashVy * dt, 40, WORLD.height - 40);
      WorldArt.resolveWorldCollisions(player, 16, props, WORLD);
      enemies.forEach((e) => {
        if (dist(player.x, player.y, e.x, e.y) < player.r + e.r + 12 && e.hitFlash <= 0) {
          damageEnemy(e, player.dashDmg || 40, true);
        }
      });
    } else {
      let mx = 0, my = 0;
      if (keys["w"] || (settings.playMode !== "shared" && keys["arrowup"])) my -= 1;
      if (keys["s"] || (settings.playMode !== "shared" && keys["arrowdown"])) my += 1;
      if (keys["a"] || (settings.playMode !== "shared" && keys["arrowleft"])) mx -= 1;
      if (keys["d"] || (settings.playMode !== "shared" && keys["arrowright"])) mx += 1;
      if (mx !== 0 || my !== 0) {
        player.isMoving = true;
        const len = Math.hypot(mx, my);
        const gb = typeof GameSystems !== "undefined" ? GameSystems.getGearBonus() : { spd: 0 };
        const effSpeed = (player.speed + (gb.spd || 0)) * (player.buff && player.buff.id === "speed" ? 1.15 : 1) * (frenzyTimer > 0 ? 1.3 : 1);
        player.x = clamp(player.x + (mx / len) * effSpeed * dt, 40, WORLD.width - 40);
        player.y = clamp(player.y + (my / len) * effSpeed * dt, 40, WORLD.height - 40);
        WorldArt.resolveWorldCollisions(player, 16, props, WORLD);
      }
    }

    // Aim
    player.angle = Math.atan2(camY + mouseY - player.y, camX + mouseX - player.x);
    if (mouseDown || keys[" "]) basicAttack();

    // Companion AI Bot or Shared-Keyboard Player 2 update
    syncCompanionPresence();
    if (companion) {
      companion.attackCd = Math.max(0, companion.attackCd - dt);
      companion.isMoving = false;
      const compAttack = (ang) => {
        if (companion.attackCd > 0) return;
        companion.attackCd = 0.42;
        companion.angle = ang;
        const range = 76;
        const dmg = 14 + (player.level - 1) * 4;
        effects.push({ type: "arc", x: companion.x, y: companion.y, angle: ang, range, spread: 1.0, color: "#7ee3ff", life: 0.16, maxLife: 0.16 });
        enemies.slice().forEach((e) => {
          if (dist(companion.x, companion.y, e.x, e.y) <= range + e.r) {
            const ea = Math.atan2(e.y - companion.y, e.x - companion.x);
            if (Math.abs(Math.atan2(Math.sin(ea - ang), Math.cos(ea - ang))) <= 1.05) {
              damageEnemy(e, dmg, false);
            }
          }
        });
      };

      if (settings.playMode === "shared") {
        let pmx = 0, pmy = 0;
        if (keys["arrowup"]) pmy -= 1;
        if (keys["arrowdown"]) pmy += 1;
        if (keys["arrowleft"]) pmx -= 1;
        if (keys["arrowright"]) pmx += 1;
        if (pmx !== 0 || pmy !== 0) {
          companion.isMoving = true;
          const plen = Math.hypot(pmx, pmy);
          companion.x = clamp(companion.x + (pmx / plen) * companion.speed * dt, 40, WORLD.width - 40);
          companion.y = clamp(companion.y + (pmy / plen) * companion.speed * dt, 40, WORLD.height - 40);
          companion.angle = Math.atan2(pmy, pmx);
          WorldArt.resolveWorldCollisions(companion, 16, props, WORLD);
        }
        if (keys["enter"] || keys["/"]) compAttack(companion.angle);
      } else if (settings.playMode === "bot") {
        // Smart AI Bot: fight nearest combat enemy, otherwise follow hero smoothly in village!
        let target = null, bestD = 360;
        if (!villageState) {
          enemies.forEach((e) => {
            if (e.isDummy) return;
            const d = dist(companion.x, companion.y, e.x, e.y);
            if (d < bestD) { bestD = d; target = e; }
          });
        }
        if (target) {
          const ang = Math.atan2(target.y - companion.y, target.x - companion.x);
          companion.angle = ang;
          if (bestD > 62) {
            companion.isMoving = true;
            companion.x = clamp(companion.x + Math.cos(ang) * companion.speed * dt, 40, WORLD.width - 40);
            companion.y = clamp(companion.y + Math.sin(ang) * companion.speed * dt, 40, WORLD.height - 40);
            WorldArt.resolveWorldCollisions(companion, 16, props, WORLD);
          } else {
            compAttack(ang);
          }
        } else {
          const fx = player.x - 58;
          const fy = player.y + 30;
          const df = dist(companion.x, companion.y, fx, fy);
          if (df > 24) {
            const fa = Math.atan2(fy - companion.y, fx - companion.x);
            companion.angle = fa;
            companion.isMoving = true;
            companion.x = clamp(companion.x + Math.cos(fa) * companion.speed * dt, 40, WORLD.width - 40);
            companion.y = clamp(companion.y + Math.sin(fa) * companion.speed * dt, 40, WORLD.height - 40);
            WorldArt.resolveWorldCollisions(companion, 16, props, WORLD);
          }
        }
      }
    }

    // Camera smooth follow
    const targetCamX = clamp(player.x - vw / 2, 0, Math.max(0, WORLD.width - vw));
    const targetCamY = clamp(player.y - vh / 2, 0, Math.max(0, WORLD.height - vh));
    camX += (targetCamX - camX) * Math.min(1, dt * 8);
    camY += (targetCamY - camY) * Math.min(1, dt * 8);

    // Trainer & village object proximity
    nearTrainer = dist(player.x, player.y, trainer.x, trainer.y) < 92;
    nearElder = villageState ? dist(player.x, player.y, villageState.elder.x, villageState.elder.y) < 88 : false;
    nearChest = villageState && !villageState.chest.opened
      ? dist(player.x, player.y, villageState.chest.x, villageState.chest.y) < 72
      : false;
    nearPortal = villageState ? dist(player.x, player.y, villageState.portal.x, villageState.portal.y) < 70 : false;
    nearDailyChest = villageState && villageState.dailyChest && !villageState.dailyChest.opened
      ? dist(player.x, player.y, villageState.dailyChest.x, villageState.dailyChest.y) < 68
      : false;
    nearVaultChest = null;
    if (inVault) {
      for (const vc of vaultChests) {
        if (!vc.opened && dist(player.x, player.y, vc.x, vc.y) < 68) {
          nearVaultChest = vc;
          break;
        }
      }
      if (dist(player.x, player.y, WORLD.width - 140, WORLD.height / 2) < 68) {
        returnToVillage();
        return;
      }
    }
    nearFountain = villageState ? dist(player.x, player.y, 680, WORLD.height / 2) < 92 : false;
    nearSign = villageState && villageState.signpost ? dist(player.x, player.y, villageState.signpost.x, villageState.signpost.y) < 64 : false;
    nearDoor = null;
    if (villageState) {
      const doors = [
        { x: 565, y: 300, label: "Trainer's Sanctum", action: "trainer" },
        { x: 900, y: 315, label: "Blacksmith's Forge", action: "blacksmith" },
        { x: 905, y: 785, label: "Village Tavern", action: "innkeeper" }
      ];
      for (const dr of doors) {
        if (dist(player.x, player.y, dr.x, dr.y) < 62) {
          nearDoor = dr;
          break;
        }
      }
    }
    nearVillager = null;
    if (villageState) {
      for (const v of villageState.villagers) {
        const vx = v.x + Math.sin(time * v.speed + v.phase) * v.range;
        if (dist(player.x, player.y, vx, v.y) < 78) {
          nearVillager = v;
          break;
        }
      }
    }

    if (nearPortal) {
      // Nudge player slightly left so closing the Expeditions modal doesn't immediately reopen it
      player.x = villageState.portal.x - 95;
      openExpeditions();
      return;
    }

    if (nearVaultChest) {
      interactPrompt.textContent = `Press F to open ${nearVaultChest.label}`;
      interactPrompt.classList.remove("hidden");
    } else if (nearDailyChest) {
      interactPrompt.textContent = "Press F to open Daily Login Chest (+100g & Gear!)";
      interactPrompt.classList.remove("hidden");
    } else if (nearChest) {
      interactPrompt.textContent = "Press F to open Supply Chest (+50g)";
      interactPrompt.classList.remove("hidden");
    } else if (nearSign) {
      interactPrompt.textContent = "Press F to read town notice";
      interactPrompt.classList.remove("hidden");
    } else if (nearElder) {
      interactPrompt.textContent = `Press F to speak with ${villageState.elder.name}`;
      interactPrompt.classList.remove("hidden");
    } else if (nearTrainer) {
      interactPrompt.textContent = `Press F to train with ${faction.trainer.name}`;
      interactPrompt.classList.remove("hidden");
    } else if (nearVillager) {
      const hint = nearVillager.role === "blacksmith"
        ? "upgrade gear at Blacksmith"
        : nearVillager.role === "innkeeper"
          ? "rest & buy potions at Innkeeper"
          : "view bounties & intel at Scout";
      interactPrompt.textContent = `Press F to ${hint}`;
      interactPrompt.classList.remove("hidden");
    } else if (nearDoor) {
      interactPrompt.textContent = `Press F to enter ${nearDoor.label}`;
      interactPrompt.classList.remove("hidden");
    } else if (nearFountain) {
      interactPrompt.textContent = "Press F to toss a coin in Fountain (10g • 10–20 min buff)";
      interactPrompt.classList.remove("hidden");
    } else {
      interactPrompt.classList.add("hidden");
    }

    // Active red telegraph execution (Charger lunge, Brute slam, Boss meteors!)
    for (let i = telegraphs.length - 1; i >= 0; i--) {
      const tg = telegraphs[i];
      tg.life -= dt;
      if (tg.life <= 0) {
        if (tg.onFire) tg.onFire();
        telegraphs.splice(i, 1);
      }
    }

    // PeerJS online co-op sync
    if (typeof RiftNet !== "undefined" && RiftNet.isConnected()) {
      RiftNet.sendState({
        x: player.x, y: player.y, angle: player.angle,
        isMoving: !!player.isMoving, attackCd: player.attackCd,
        weaponTier: player.weaponTier, armorTier: player.armorTier
      });
    }

    // Enemies AI with Randomized Archetype Abilities (skip harmless Training Dummy!)
    // Dungeon Floor Spike Traps cycle: idle -> warn (red pulse) -> active (spikes hurt!)
    if (!villageState && spikeTraps.length > 0) {
      for (const tr of spikeTraps) {
        tr.timer = (tr.timer + dt) % 4.6;
        if (tr.timer < 2.2) tr.state = "idle";
        else if (tr.timer < 3.4) tr.state = "warn";
        else {
          tr.state = "active";
          if (dist(player.x, player.y, tr.x, tr.y) < tr.r * 0.85) {
            damagePlayer(8);
          }
        }
      }
    }

    enemies.forEach((e) => {
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.isDummy) {
        e.hp = e.maxHp;
        return;
      }
      e.atkCd -= dt;
      if (typeof e.specialCd === "number") e.specialCd -= dt;
      const d = dist(e.x, e.y, player.x, player.y);
      const a = Math.atan2(player.y - e.y, player.x - e.x);

      if (e.ability === "ranged") {
        // Mage: keep mid-range & fire glowing bolts!
        if (d > 260) {
          e.x = clamp(e.x + Math.cos(a) * e.speed * dt, 40, WORLD.width - 40);
          e.y = clamp(e.y + Math.sin(a) * e.speed * dt, 40, WORLD.height - 40);
        } else if (d < 140) {
          e.x = clamp(e.x - Math.cos(a) * e.speed * 0.7 * dt, 40, WORLD.width - 40);
          e.y = clamp(e.y - Math.sin(a) * e.speed * 0.7 * dt, 40, WORLD.height - 40);
        }
        if (e.specialCd <= 0) {
          e.specialCd = 2.6;
          projectiles.push({
            fromPlayer: false,
            x: e.x + Math.cos(a) * 18,
            y: e.y + Math.sin(a) * 18,
            vx: Math.cos(a) * 285,
            vy: Math.sin(a) * 285,
            r: 8,
            dmg: e.dmg,
            color: faction.id === "sunforged" ? "#ff7738" : "#ffe066",
            life: 2.2
          });
        }
      } else if (e.ability === "archer") {
        // Archer: 3-arrow rapid fan spread!
        if (d > 280) {
          e.x = clamp(e.x + Math.cos(a) * e.speed * dt, 40, WORLD.width - 40);
          e.y = clamp(e.y + Math.sin(a) * e.speed * dt, 40, WORLD.height - 40);
        }
        if (e.specialCd <= 0) {
          e.specialCd = 2.9;
          for (const off of [-0.22, 0, 0.22]) {
            projectiles.push({
              fromPlayer: false,
              x: e.x + Math.cos(a + off) * 18,
              y: e.y + Math.sin(a + off) * 18,
              vx: Math.cos(a + off) * 320,
              vy: Math.sin(a + off) * 320,
              r: 6,
              dmg: Math.round(e.dmg * 0.85),
              color: "#ffe26a",
              life: 2.0
            });
          }
        }
      } else if (e.ability === "healer") {
        // Warlock: heal nearby wounded allies (or fire dark orb if solo)!
        if (d < 190) {
          e.x = clamp(e.x - Math.cos(a) * e.speed * 0.65 * dt, 40, WORLD.width - 40);
          e.y = clamp(e.y - Math.sin(a) * e.speed * 0.65 * dt, 40, WORLD.height - 40);
        }
        if (e.specialCd <= 0) {
          e.specialCd = 3.6;
          const ally = enemies.find((al) => al !== e && !al.isDummy && al.hp < al.maxHp);
          if (ally) {
            ally.hp = Math.min(ally.maxHp, ally.hp + 26);
            effects.push({ type: "ring", x: ally.x, y: ally.y, r: 44, color: "#d580ff", life: 0.4, maxLife: 0.4 });
            addFloater(ally.x, ally.y - 24, "+26", "#e2a8ff", 12);
          } else {
            projectiles.push({
              fromPlayer: false, x: e.x, y: e.y,
              vx: Math.cos(a) * 260, vy: Math.sin(a) * 260,
              r: 8, dmg: e.dmg, color: "#d580ff", life: 2.2
            });
          }
        }
      } else {
        // Melee / Boss / Charger / Brute / Skirmisher
        if (d > e.r + player.r + 6) {
          e.x = clamp(e.x + Math.cos(a) * e.speed * dt, 40, WORLD.width - 40);
          e.y = clamp(e.y + Math.sin(a) * e.speed * dt, 40, WORLD.height - 40);
          WorldArt.resolveWorldCollisions(e, e.r * 0.85, props, WORLD);
        } else if (e.atkCd <= 0) {
          e.atkCd = e.isBoss ? 1.05 : (e.ability === "rapid" ? 0.65 : 1.05);
          damagePlayer(e.dmg);
        }

        if (e.ability === "dash" && e.specialCd <= 0 && d > 85 && d < 360) {
          // Charger: telegraphed red line BEFORE lunging!
          e.specialCd = 3.8;
          const tx = clamp(e.x + Math.cos(a) * 145, 70, WORLD.width - 70);
          const ty = clamp(e.y + Math.sin(a) * 145, 120, WORLD.height - 60);
          telegraphs.push({
            kind: "line", x1: e.x, y1: e.y, x2: tx, y2: ty, width: 26, life: 0.55, maxLife: 0.55,
            onFire: () => {
              if (!enemies.includes(e)) return;
              e.x = tx; e.y = ty;
              spawnParticles(e.x, e.y, e.color, 10, 140, 0.35);
              if (dist(e.x, e.y, player.x, player.y) < e.r + player.r + 22) damagePlayer(Math.round(e.dmg * 1.2));
            }
          });
        } else if (e.ability === "slam" && e.specialCd <= 0 && d < 170) {
          // Brute: telegraphed red circle BEFORE smashing!
          e.specialCd = 4.2;
          const sx = e.x, sy = e.y;
          telegraphs.push({
            kind: "circle", x: sx, y: sy, r: 98, life: 0.65, maxLife: 0.65,
            onFire: () => {
              effects.push({ type: "ring", x: sx, y: sy, r: 98, color: e.color, life: 0.4, maxLife: 0.4 });
              if (dist(sx, sy, player.x, player.y) < 98 + player.r) damagePlayer(Math.round(e.dmg * 1.25));
            }
          });
        }
      }

      if (e.isBoss && e.specialCd <= 0) {
        // 5 Unique Guardian Boss Signature Attack Patterns!
        e.specialCd = 3.4;
        const bx = e.x, by = e.y, bid = e.bossId || "greenwood";
        if (bid === "prism_caverns") {
          // 4-way rotating crystal laser cross!
          for (let k = 0; k < 4; k++) {
            const ang = (k * Math.PI) / 2 + time;
            const lx = bx + Math.cos(ang) * 340;
            const ly = by + Math.sin(ang) * 340;
            telegraphs.push({
              kind: "line", x1: bx, y1: by, x2: lx, y2: ly, width: 22, life: 0.65, maxLife: 0.65,
              onFire: () => {
                effects.push({ type: "beam", x1: bx, y1: by, x2: lx, y2: ly, width: 18, color: "#c582ff", life: 0.35, maxLife: 0.35 });
                if (pointToSegmentDist(player.x, player.y, bx, by, lx, ly) <= 18 + player.r) damagePlayer(Math.round(e.dmg * 1.15));
              }
            });
          }
        } else if (bid === "cinder_mines") {
          // 3 falling molten meteor telegraph circles near player!
          for (let k = 0; k < 3; k++) {
            const mx = clamp(player.x + (Math.random() - 0.5) * 180, 90, WORLD.width - 90);
            const my = clamp(player.y + (Math.random() - 0.5) * 140, 120, WORLD.height - 60);
            telegraphs.push({
              kind: "circle", x: mx, y: my, r: 76, life: 0.78, maxLife: 0.78,
              onFire: () => {
                effects.push({ type: "meteor", x: mx, y: my, r: 76, color: "#ff6629", life: 0.45, maxLife: 0.45 });
                AudioSFX.castAsh();
                if (dist(mx, my, player.x, player.y) < 76 + player.r) damagePlayer(Math.round(e.dmg * 1.2));
              }
            });
          }
        } else if (bid === "skyfall_ruins") {
          // 8-direction lightning bolt nova!
          for (let k = 0; k < 8; k++) {
            const ang = (k / 8) * Math.PI * 2 + time * 0.4;
            projectiles.push({
              fromPlayer: false, x: bx, y: by,
              vx: Math.cos(ang) * 290, vy: Math.sin(ang) * 290,
              r: 9, dmg: Math.round(e.dmg * 0.9), color: "#7be8ff", life: 2.6
            });
          }
          AudioSFX.castSun();
        } else if (bid === "royal_citadel") {
          // Rapid eclipse barrage + shockwave slam!
          for (let k = 0; k < 10; k++) {
            const ang = (k / 10) * Math.PI * 2 + time;
            projectiles.push({
              fromPlayer: false, x: bx, y: by,
              vx: Math.cos(ang) * 260, vy: Math.sin(ang) * 260,
              r: 9, dmg: Math.round(e.dmg * 0.85), color: "#ffd24d", life: 2.8
            });
          }
          telegraphs.push({
            kind: "circle", x: bx, y: by, r: 155, life: 0.72, maxLife: 0.72,
            onFire: () => {
              effects.push({ type: "ring", x: bx, y: by, r: 155, color: "#ffd24d", life: 0.45, maxLife: 0.45 });
              AudioSFX.castAsh();
              if (dist(bx, by, player.x, player.y) < 155 + player.r) damagePlayer(Math.round(e.dmg * 1.3));
            }
          });
        } else {
          // Greenwood / Emberwood: telegraphed shockwave ring!
          telegraphs.push({
            kind: "circle", x: bx, y: by, r: 140, life: 0.7, maxLife: 0.7,
            onFire: () => {
              effects.push({ type: "ring", x: bx, y: by, r: 140, color: e.color, life: 0.45, maxLife: 0.45 });
              AudioSFX.castAsh();
              if (dist(bx, by, player.x, player.y) < 140 + player.r) damagePlayer(Math.round(e.dmg * 1.25));
            }
          });
        }
      }
    });

    // Zones (Consecration)
    for (let i = zones.length - 1; i >= 0; i--) {
      const z = zones[i];
      z.life -= dt;
      z.tick -= dt;
      if (z.tick <= 0) {
        z.tick = 0.55;
        enemies.slice().forEach((e) => {
          if (dist(z.x, z.y, e.x, e.y) <= z.r + e.r) damageEnemy(e, z.dmg, false);
        });
      }
      if (z.life <= 0) zones.splice(i, 1);
    }

    // Totems
    for (let i = totems.length - 1; i >= 0; i--) {
      const t = totems[i];
      t.life -= dt;
      t.fireCd -= dt;
      if (t.fireCd <= 0 && enemies.length > 0) {
        let best = null, bestD = 320;
        enemies.forEach((e) => {
          const d = dist(t.x, t.y, e.x, e.y);
          if (d < bestD) { bestD = d; best = e; }
        });
        if (best) {
          t.fireCd = 0.9;
          const a = Math.atan2(best.y - t.y, best.x - t.x);
          projectiles.push({
            fromPlayer: true, x: t.x, y: t.y,
            vx: Math.cos(a) * 400, vy: Math.sin(a) * 400,
            r: 8, dmg: t.dmg, splash: 26, color: faction.primary, life: 1.0
          });
        }
      }
      if (t.life <= 0) totems.splice(i, 1);
    }

    // Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      let hit = false;
      if (p.fromPlayer) {
        for (const e of enemies.slice()) {
          if (dist(p.x, p.y, e.x, e.y) <= p.r + e.r) {
            hit = true;
            if (p.splash) {
              effects.push({ type: "ring", x: p.x, y: p.y, r: p.splash, color: p.color, life: 0.3, maxLife: 0.3 });
              enemies.slice().forEach((se) => {
                if (dist(p.x, p.y, se.x, se.y) <= p.splash + se.r) damageEnemy(se, p.dmg, true);
              });
            } else {
              damageEnemy(e, p.dmg, true);
            }
            break;
          }
        }
      } else {
        // Enemy ranged projectile check against player
        if (dist(p.x, p.y, player.x, player.y) <= p.r + player.r) {
          hit = true;
          damagePlayer(p.dmg);
        }
      }
      if (hit || p.life <= 0) projectiles.splice(i, 1);
    }

    // Pickups (Gold)
    for (let i = pickups.length - 1; i >= 0; i--) {
      const g = pickups[i];
      g.life -= dt;
      const d = dist(player.x, player.y, g.x, g.y);
      if (d < 95) {
        const a = Math.atan2(player.y - g.y, player.x - g.x);
        g.x += Math.cos(a) * 260 * dt;
        g.y += Math.sin(a) * 260 * dt;
      }
      if (d < player.r + 16) {
        player.gold += g.gold;
        AudioSFX.coin();
        addFloater(g.x, g.y - 16, `+${g.gold}g`, "#ffd966", 13);
        pickups.splice(i, 1);
      } else if (g.life <= 0) {
        pickups.splice(i, 1);
      }
    }

    // Effects, particles, floaters
    for (let i = effects.length - 1; i >= 0; i--) {
      effects[i].life -= dt;
      if (effects[i].life <= 0) effects.splice(i, 1);
    }
    updateParticles(dt);
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.life -= dt;
      f.y += f.vy * dt;
      if (f.life <= 0) floaters.splice(i, 1);
    }

    updateHUD();
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  // RENDER LOOP
  function render() {
    ctx.clearRect(0, 0, vw, vh);
    if (mode === "story") {
      Cutscene.render(ctx, vw, vh);
      return;
    }

    if (mode === "victory_cutscene") {
      if (typeof VictoryCutscene !== "undefined") VictoryCutscene.render(ctx, vw, vh);
      return;
    }
    if (mode === "parkour") {
      if (typeof Parkour !== "undefined" && faction) Parkour.render(ctx, vw, vh, faction);
      return;
    }
    if (mode === "title") {
      TitleScene.draw(ctx, vw, vh, time, hoveredSide);
      return;
    }
    if (mode === "prologue") {
      renderPrologue();
      return;
    }
    if (!faction) {
      TitleScene.draw(ctx, vw, vh, time, hoveredSide);
      return;
    }

    const sc = faction.stages[stageIdx];
    const effShake = settings.shakeFlash ? shake : 0;
    const sx = effShake > 0 ? (Math.random() - 0.5) * effShake : 0;
    const sy = effShake > 0 ? (Math.random() - 0.5) * effShake : 0;

    ctx.save();
    ctx.translate(-camX + sx, -camY + sy);

    if (villageState) {
      WorldArt.drawGround(ctx, WORLD, camX, camY, vw, vh, sc, time);
    } else if (inVault) {
      WorldArt.drawDungeonArena(ctx, WORLD, getActiveExp(), faction.id, time);
      vaultChests.forEach((vc) => WorldArt.drawVaultChest(ctx, vc, time, nearVaultChest === vc));
      WorldArt.drawWarGate(ctx, { x: WORLD.width - 140, y: WORLD.height / 2 }, faction, time, false);
    } else {
      WorldArt.drawDungeonArena(ctx, WORLD, getActiveExp(), faction.id, time);
      telegraphs.forEach((tg) => WorldArt.drawTelegraph(ctx, tg));
      spikeTraps.forEach((tr) => WorldArt.drawSpikeTrap(ctx, tr, time));
      crates.forEach((c) => WorldArt.drawCrate(ctx, c));
    }

    // Consecration floor zones (flat beneath characters & buildings)
    zones.forEach((z) => {
      ctx.save();
      ctx.globalAlpha = Math.min(0.42, z.life * 0.25);
      ctx.fillStyle = z.color;
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff1b8";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    });

    // 2.5D Y-Sorted Draw Queue: Buildings, Trees, Fountain, NPCs, Enemies & Hero!
    const drawables = [];

    props.forEach((p) => {
      drawables.push({
        sortY: WorldArt.getPropSortY(p),
        draw: () => WorldArt.drawSingleProp(ctx, p, faction.primary, faction.accent, time)
      });
    });

    pickups.forEach((g) => {
      drawables.push({
        sortY: g.y + 8,
        draw: () => CartoonSprites.drawCoin(ctx, g, time)
      });
    });

    if (villageState) {
      drawables.push({
        sortY: villageState.chest.y + 12,
        draw: () => WorldArt.drawChest(ctx, villageState.chest, time, nearChest)
      });
      if (villageState.dailyChest) {
        drawables.push({
          sortY: villageState.dailyChest.y + 12,
          draw: () => WorldArt.drawVaultChest(ctx, {
            ...villageState.dailyChest, rarity: "epic", label: "Daily Chest"
          }, time, nearDailyChest)
        });
      }
      drawables.push({
        sortY: villageState.portal.y + 24,
        draw: () => WorldArt.drawWarGate(ctx, villageState.portal, faction, time, nearPortal)
      });
      drawables.push({
        sortY: villageState.elder.y + 18,
        draw: () => CartoonSprites.drawElder(ctx, villageState.elder, faction, time, nearElder)
      });
      if (villageState.signpost) {
        drawables.push({
          sortY: villageState.signpost.y + 18,
          draw: () => WorldArt.drawSignpost(ctx, villageState.signpost, faction, time, nearSign)
        });
      }
      if (villageState.pets) {
        const dog = villageState.pets.dog;
        drawables.push({
          sortY: dog.y + 8,
          draw: () => CartoonSprites.drawDog(ctx, dog.x, dog.y, faction.id, time)
        });
        villageState.pets.chickens.forEach((ch) => {
          drawables.push({
            sortY: ch.y + 6,
            draw: () => CartoonSprites.drawChicken(ctx, ch.x, ch.y, faction.id, time, ch.seed)
          });
        });
      }
      villageState.villagers.forEach((v) => {
        const vx = v.x + Math.sin(time * v.speed + v.phase) * v.range;
        const vel = Math.cos(time * v.speed + v.phase) * v.speed * v.range;
        const facing = vel >= -0.01 ? 1 : -1;
        const vMoving = Math.abs(vel) > 3.5;
        drawables.push({
          sortY: v.y + 17,
          draw: () => CartoonSprites.drawVillagerNPC(ctx, v, vx, v.y, facing, vMoving, faction, time)
        });
      });
    }

    drawables.push({
      sortY: trainer.y + 19,
      draw: () => CartoonSprites.drawTrainerNPC(ctx, trainer, faction, time, hasTrainableAbility(), nearTrainer)
    });

    totems.forEach((t) => {
      drawables.push({
        sortY: t.y + 15,
        draw: () => CartoonSprites.drawTotem(ctx, t, faction, time)
      });
    });

    enemies.forEach((e) => {
      drawables.push({
        sortY: e.y + (e.isBoss ? 26 : 18),
        draw: () => CartoonSprites.drawEnemy(ctx, e, player, faction, time)
      });
    });

    drawables.push({
      sortY: player.y + 19,
      draw: () => CartoonSprites.drawHero(ctx, player, faction, time, !!player.isMoving)
    });

    if (companion) {
      drawables.push({
        sortY: companion.y + 19,
        draw: () => {
          CartoonSprites.drawHero(ctx, companion, faction, time + 0.6, !!companion.isMoving);
          const tag = settings.playMode === "bot" ? "BOT" : "P2";
          ctx.save();
          ctx.font = "bold 10px 'Segoe UI', sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = "rgba(12, 16, 26, 0.78)";
          ctx.fillRect(companion.x - 16, companion.y - 52, 32, 14);
          ctx.fillStyle = settings.playMode === "bot" ? "#7ee3a2" : "#7be8ff";
          ctx.fillText(tag, companion.x, companion.y - 41);
          ctx.restore();
        }
      });
    }

    // Remote PeerJS Online Co-Op Partner
    if (typeof RiftNet !== "undefined" && RiftNet.isConnected()) {
      const rem = RiftNet.getRemote();
      if (rem) {
        drawables.push({
          sortY: rem.y + 19,
          draw: () => {
            CartoonSprites.drawHero(ctx, rem, faction, time + 0.4, !!rem.isMoving);
            ctx.save();
            ctx.font = "bold 10px 'Segoe UI', sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = "rgba(12, 16, 26, 0.8)";
            ctx.fillRect(rem.x - 20, rem.y - 52, 40, 14);
            ctx.fillStyle = "#ffe270";
            ctx.fillText("CO-OP", rem.x, rem.y - 41);
            ctx.restore();
          }
        });
      }
    }

    drawables.sort((a, b) => a.sortY - b.sortY);
    for (let i = 0; i < drawables.length; i++) {
      drawables[i].draw();
    }

    // Projectiles
    projectiles.forEach((p) => {
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Effects
    effects.forEach((ef) => {
      const a = ef.life / ef.maxLife;
      ctx.save();
      ctx.globalAlpha = a;
      if (ef.type === "arc") {
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 10 * a;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.range * 0.8, ef.angle - ef.spread / 2, ef.angle + ef.spread / 2);
        ctx.stroke();
      } else if (ef.type === "ring") {
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 8 * a;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r * (1.05 - a * 0.35), 0, Math.PI * 2);
        ctx.stroke();
      } else if (ef.type === "beam") {
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = ef.width * a;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ef.x1, ef.y1);
        ctx.lineTo(ef.x2, ef.y2);
        ctx.stroke();
      } else if (ef.type === "meteor") {
        ctx.fillStyle = ef.color;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r * (1.1 - a * 0.3), 0, Math.PI * 2);
        ctx.fill();
      } else if (ef.type === "pillar") {
        const pg = ctx.createLinearGradient(ef.x, ef.y - 260, ef.x, ef.y + 40);
        pg.addColorStop(0, "rgba(255,230,130,0)");
        pg.addColorStop(0.5, ef.color);
        pg.addColorStop(1, "rgba(255,230,130,0)");
        ctx.fillStyle = pg;
        ctx.fillRect(ef.x - 32, ef.y - 260, 64, 300);
      }
      ctx.restore();
    });

    // Particles
    particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Floating combat text
    floaters.forEach((f) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.font = `bold ${f.size}px Segoe UI, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = f.color;
      ctx.shadowColor = "#000";
      ctx.shadowBlur = 4;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    });

    // Ambient village life (pollen/embers, butterflies/fireflies, birds)
    if (villageState) {
      WorldArt.drawVillageAtmosphere(ctx, WORLD, faction.id, time);

      // Training Dummy Combo & Damage readout
      if (dummyCombo > 0) {
        const dum = enemies.find((e) => e.isDummy);
        if (dum) {
          ctx.save();
          ctx.font = "bold 12px 'Segoe UI', sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = "#ffe270";
          ctx.shadowColor = "#000";
          ctx.shadowBlur = 5;
          ctx.fillText(`Combo x${dummyCombo} • ${dummyComboDmg} dmg`, dum.x, dum.y - 54);
          ctx.restore();
        }
      }

      // Gentle floating wayfinding guide arrow toward next village milestone
      let target = null;
      if (!villageState.chest.opened) target = villageState.chest;
      else if (hasTrainableAbility()) target = trainer;
      else target = villageState.portal;
      if (target) {
        const dd = dist(player.x, player.y, target.x, target.y);
        if (dd > 110) {
          const ga = Math.atan2(target.y - player.y, target.x - player.x);
          const ax = player.x + Math.cos(ga) * (46 + Math.sin(time * 5) * 4);
          const ay = player.y + Math.sin(ga) * (46 + Math.sin(time * 5) * 4);
          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(ga);
          ctx.fillStyle = "#ffe270";
          ctx.strokeStyle = "#1c1310";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(9, 0);
          ctx.lineTo(-6, -6);
          ctx.lineTo(-3, 0);
          ctx.lineTo(-6, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    ctx.restore();

    // Screen-space circular cartoon Mini-Map in bottom-right corner
    if (villageState) {
      // Dynamic Village Day / Night ambient cycle (dawn -> bright day -> golden sunset -> starry night!)
      const cycle = (Math.sin(time * 0.035) + 1) / 2; // 0 = night, 1 = sunny day
      if (cycle < 0.55) {
        const darkness = (0.55 - cycle) * 0.52;
        ctx.fillStyle = `rgba(14, 18, 46, ${darkness.toFixed(3)})`;
        ctx.fillRect(0, 0, vw, vh);
      } else if (cycle < 0.72) {
        ctx.fillStyle = "rgba(255, 160, 70, 0.07)";
        ctx.fillRect(0, 0, vw, vh);
      }
      WorldArt.drawMinimap(ctx, vw, vh, WORLD, props, villageState, trainer, player, faction, time);
    }

    // Floating Pet Companion & Hero Cosmetic Skin Aura/Crown!
    if (faction && mode === "play" && typeof RiftExtras !== "undefined") {
      ctx.save();
      ctx.translate(-camX, -camY);
      RiftExtras.drawPetAndSkin(ctx, player, time);
      ctx.restore();
    }

    // Combat polish overlays: Status icons above enemies, Boss Phase 2 aura, Low-HP red vignette & COMBO counter
    if (faction && mode === "play") {
      ctx.save();
      ctx.translate(-camX, -camY);
      enemies.forEach((e) => {
        if (e.isBoss && e.phase2) {
          ctx.strokeStyle = "#ff4422";
          ctx.globalAlpha = 0.45 + Math.sin(time * 9) * 0.25;
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 12 + Math.sin(time * 8) * 3, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 1;
        }
        const icons = (e.burnTimer > 0 ? "🔥" : "") + (e.slowTimer > 0 ? "❄️" : "") + (e.stunTimer > 0 ? "⚡" : "");
        if (icons) {
          ctx.font = "15px Segoe UI Emoji, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(icons, e.x, e.y - e.r - 22);
        }
      });
      ctx.restore();

      if (player.hp > 0 && player.hp / player.maxHp < 0.25) {
        const pulse = 0.18 + Math.sin(time * 6) * 0.10;
        const lv = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.3, vw / 2, vh / 2, Math.max(vw, vh) * 0.65);
        lv.addColorStop(0, "rgba(180, 0, 0, 0)");
        lv.addColorStop(1, `rgba(210, 20, 20, ${pulse})`);
        ctx.fillStyle = lv;
        ctx.fillRect(0, 0, vw, vh);
      }

      if (combatCombo >= 3 && !villageState) {
        ctx.save();
        ctx.font = "900 22px Segoe UI, sans-serif";
        ctx.textAlign = "left";
        ctx.fillStyle = "#ffe169";
        ctx.strokeStyle = "#1c1310";
        ctx.lineWidth = 4;
        const txt = `COMBO x${combatCombo}!`;
        ctx.strokeText(txt, 22, 178);
        ctx.fillText(txt, 22, 178);
        ctx.restore();
      }
    }
  }

  function renderPrologue() {
    const bg = ctx.createLinearGradient(0, 0, vw, vh);
    bg.addColorStop(0, "#3b2c12");
    bg.addColorStop(0.5, "#190c10");
    bg.addColorStop(1, "#451910");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, vw, vh);

    const cx = vw / 2;
    const cy = vh / 2 + 20;
    const spread = prologuePhase === 0 ? Math.max(36, 260 - prologueTimer * 105) : 140;

    // Stone bridge
    ctx.fillStyle = "#2f282a";
    ctx.fillRect(0, cy - 85, vw, 170);
    ctx.strokeStyle = "rgba(255,215,120,0.25)";
    ctx.lineWidth = 4;
    ctx.strokeRect(0, cy - 85, vw, 170);

    // King Aurelian (Cartoon Solar Monarch)
    ctx.save();
    ctx.globalAlpha = prologuePhase === 0 ? 1 : Math.max(0.25, 1 - (prologueTimer - 2.2) * 0.45);
    CartoonSprites.drawBoss(
      ctx,
      { x: cx - spread, y: cy, hitFlash: 0 },
      { x: cx + spread, y: cy },
      FACTIONS.ashbound,
      time
    );
    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe89e";
    ctx.fillText("King Aurelian", cx - spread, cy + 54);
    ctx.restore();

    // King Vaelgor (Cartoon Volcanic Monarch)
    ctx.save();
    ctx.globalAlpha = prologuePhase === 0 ? 1 : Math.max(0.25, 1 - (prologueTimer - 2.2) * 0.45);
    CartoonSprites.drawBoss(
      ctx,
      { x: cx + spread, y: cy, hitFlash: 0 },
      { x: cx - spread, y: cy },
      FACTIONS.sunforged,
      time
    );
    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffbaa0";
    ctx.fillText("King Vaelgor", cx + spread, cy + 54);
    ctx.restore();

    particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // EVENT LISTENERS
  const btnToggleMusic = document.getElementById("btnToggleMusic");
  function syncMusicLabel() {
    btnToggleMusic.textContent = AudioSFX.isMusicOn() ? "🔊 Music On" : "🔇 Music Off";
  }
  btnToggleMusic.addEventListener("click", () => {
    AudioSFX.unlock();
    AudioSFX.toggleTitleMusic();
    syncMusicLabel();
  });
  // Attempt immediate title music start, and guarantee start on first user gesture
  AudioSFX.startTitleMusic();
  const unlockMusicOnce = () => {
    if (mode === "title" && AudioSFX.isMusicOn()) {
      AudioSFX.startTitleMusic();
    }
    window.removeEventListener("pointerdown", unlockMusicOnce);
    window.removeEventListener("keydown", unlockMusicOnce);
  };
  window.addEventListener("pointerdown", unlockMusicOnce);
  window.addEventListener("keydown", unlockMusicOnce);

  document.getElementById("btnStartStory").addEventListener("click", () => openStory(null));
  document.querySelectorAll(".split-side").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      hoveredSide = el.dataset.side;
      updateSplitHighlight();
    });
    el.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      openStory(el.dataset.side);
    });
  });
  updateSplitHighlight();
  function toggleCutscenePause() {
    const p = Cutscene.togglePause();
    btnCutscenePause.innerHTML = p ? `Resume <kbd>Space</kbd>` : `Pause <kbd>Space</kbd>`;
  }
  const btnCutsceneVoice = document.getElementById("btnCutsceneVoice");
  if (btnCutsceneVoice) {
    btnCutsceneVoice.addEventListener("click", () => {
      const on = AudioSFX.toggleVoice();
      btnCutsceneVoice.textContent = on ? "🔊 Voice On" : "🔇 Voice Off";
    });
  }
  btnCutscenePause.addEventListener("click", toggleCutscenePause);
  document.getElementById("btnStorySkip").addEventListener("click", () => {
    Cutscene.stop(true);
    storyOverlay.classList.remove("active");
    if (pendingFaction) {
      const chosen = pendingFaction;
      pendingFaction = null;
      startCampaign(chosen);
    } else {
      openFactionSelect();
    }
  });
  document.querySelectorAll("[data-pick]").forEach((btn) => {
    btn.addEventListener("click", () => openStory(btn.dataset.pick));
  });
  document.getElementById("btnOpenTrainer").addEventListener("click", openTrainer);
  document.getElementById("btnCloseTrainer").addEventListener("click", closeModals);
  document.getElementById("btnOpenSpellbook").addEventListener("click", openSpellbook);
  document.getElementById("btnCloseSpellbook").addEventListener("click", closeModals);
  document.getElementById("btnCloseNpc").addEventListener("click", closeModals);

  // Title Continue button + Auto-load last save straight away on startup
  const btnContinueSave = document.getElementById("btnContinueSave");
  if (btnContinueSave) btnContinueSave.addEventListener("click", loadGame);
  syncContinueButton();
  applySettings();
  if (getSavedData()) {
    loadGame();
  }

  // AUTO-UPDATE WATCHER (checks /version.json every 30s + on tab focus, 10s warning countdown, auto-save at 1s left, force reload!)
  let currentBuildVersion = null;
  let updateCountdownTimer = null;
  let updateTargetVersion = null;

  function forceSaveAndReload() {
    try { if (faction) saveGame(false); } catch (_) {}
    try {
      const base = window.location.pathname || "/";
      window.location.href = `${base}?v=${encodeURIComponent(updateTargetVersion || Date.now())}`;
    } catch (_) {
      window.location.reload();
    }
  }

  function startUpdateCountdown(newVersion) {
    if (updateCountdownTimer) return;
    updateTargetVersion = newVersion;
    let secs = 10;
    const banner = document.getElementById("updateBanner");
    const sub = document.getElementById("updateBannerSub");
    const cdEl = document.getElementById("updateCountdown");
    if (banner && banner.classList) banner.classList.remove("hidden");
    if (cdEl) cdEl.textContent = String(secs);
    const btnNow = document.getElementById("btnUpdateNow");
    if (btnNow && btnNow.addEventListener) {
      btnNow.addEventListener("click", () => {
        if (updateCountdownTimer) clearInterval(updateCountdownTimer);
        forceSaveAndReload();
      }, { once: true });
    }
    updateCountdownTimer = setInterval(() => {
      secs--;
      if (secs === 1) {
        try { if (faction) saveGame(false); } catch (_) {}
        if (sub) sub.innerHTML = `✅ Game saved! Reloading in <strong>1</strong>s...`;
      } else if (secs > 1) {
        if (cdEl) cdEl.textContent = String(secs);
      } else {
        clearInterval(updateCountdownTimer);
        forceSaveAndReload();
      }
    }, 1000);
  }

  async function checkAppVersion() {
    if (typeof fetch === "undefined" || updateCountdownTimer) return;
    try {
      const res = await fetch(`/version.json?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.version) return;
      if (!currentBuildVersion) {
        currentBuildVersion = data.version;
      } else if (data.version !== currentBuildVersion) {
        startUpdateCountdown(data.version);
      }
    } catch (_) {}
  }
  checkAppVersion();
  // Count every page load as a view in D1 (visible in Admin Panel)
  if (typeof fetch === "function") {
    try {
      fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "pageview" })
      }).catch(() => {});
    } catch (_) {}
  }
  setInterval(checkAppVersion, 30000);
  if (typeof document.addEventListener === "function") {
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) checkAppVersion();
    });
  }

  // Pause & Settings Menu event listeners
  const addClick = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", fn);
  };
  addClick("btnClosePause", closeModals);
  addClick("btnHudSettings", () => { if (faction) openPauseMenu(); });
  addClick("btnPauseResume", closeModals);
  addClick("btnPauseControls", () => {
    document.getElementById("pauseMainView").classList.add("hidden");
    document.getElementById("pauseControlsView").classList.remove("hidden");
  });
  addClick("btnControlsBack", () => {
    document.getElementById("pauseControlsView").classList.add("hidden");
    document.getElementById("pauseMainView").classList.remove("hidden");
  });

  // HUD Customizer (Toggle widgets, Resize 70%–130%, Drag-to-Move, Reset)
  const HUD_KEY = "rift_warriors_hud_v1";
  const DEFAULT_HUD = {
    scale: 100,
    visible: { quest: true, spellbook: true, bag: true, trophies: true, ranks: true, comments: true },
    offsets: {}
  };
  let hudCfg = JSON.parse(JSON.stringify(DEFAULT_HUD));
  let hudEditMode = false;

  function loadHudConfig() {
    try {
      const raw = localStorage.getItem(HUD_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.scale === "number") hudCfg.scale = clamp(parsed.scale, 70, 130);
        if (parsed.visible) hudCfg.visible = { ...DEFAULT_HUD.visible, ...parsed.visible };
        if (parsed.offsets) hudCfg.offsets = { ...parsed.offsets };
      }
    } catch (_) {}
  }

  function saveHudConfig() {
    try { localStorage.setItem(HUD_KEY, JSON.stringify(hudCfg)); } catch (_) {}
  }

  const HUD_WIDGETS = [
    { key: "playerFrame", sel: ".player-frame", baseTransform: "" },
    { key: "topRight", sel: "#hudTopRight", baseTransform: "" },
    { key: "actionWrap", sel: "#hudActionWrap", baseTransform: "translateX(-50%) " },
    { key: "dock", sel: "#hudDock", baseTransform: "" }
  ];

  const qs = (sel) => (typeof document.querySelector === "function" ? document.querySelector(sel) : null);

  function applyHudConfig() {
    const s = (hudCfg.scale || 100) / 100;
    const questEl = document.getElementById("hudQuestBanner");
    if (questEl && questEl.classList) questEl.classList.toggle("hidden", !hudCfg.visible.quest);

    let anyDock = false;
    ["spellbook", "bag", "trophies", "ranks", "comments"].forEach((w) => {
      const btn = qs(`.dock-btn[data-widget="${w}"]`);
      const show = hudCfg.visible[w] !== false;
      if (btn && btn.classList) btn.classList.toggle("hidden", !show);
      if (show) anyDock = true;
    });
    const dockEl = document.getElementById("hudDock");
    if (dockEl && dockEl.classList) dockEl.classList.toggle("hidden", !anyDock);

    HUD_WIDGETS.forEach((w) => {
      const el = qs(w.sel);
      if (!el || !el.style) return;
      const off = hudCfg.offsets[w.key] || { x: 0, y: 0 };
      el.style.transform = `translate(${off.x}px, ${off.y}px) ${w.baseTransform}scale(${s})`.trim();
    });

    const scaleVal = document.getElementById("hudScaleVal");
    if (scaleVal) scaleVal.textContent = `${hudCfg.scale}%`;
    const filled = Math.round(((hudCfg.scale - 70) / 60) * 20);
    renderSegmentedBars("hudScaleBars", filled, (i) => {
      hudCfg.scale = 70 + i * 3;
      saveHudConfig();
      applyHudConfig();
    });
    const mapChk = {
      chkQuest: "quest", chkSpellbook: "spellbook", chkBag: "bag",
      chkTrophies: "trophies", chkRanks: "ranks", chkComments: "comments"
    };
    Object.keys(mapChk).forEach((id) => {
      const cb = document.getElementById(id);
      if (cb) cb.checked = hudCfg.visible[mapChk[id]] !== false;
    });
  }

  function setHudEditMode(on) {
    hudEditMode = !!on;
    const banner = document.getElementById("hudEditBanner");
    if (banner && banner.classList) banner.classList.toggle("hidden", !hudEditMode);
    HUD_WIDGETS.forEach((w) => {
      const el = qs(w.sel);
      if (el && el.classList) el.classList.toggle("hud-draggable", hudEditMode);
    });
  }

  let dragTarget = null;
  HUD_WIDGETS.forEach((w) => {
    const el = qs(w.sel);
    if (!el || !el.addEventListener) return;
    el.addEventListener("pointerdown", (e) => {
      if (!hudEditMode) return;
      e.preventDefault();
      e.stopPropagation();
      const off = hudCfg.offsets[w.key] || { x: 0, y: 0 };
      dragTarget = { key: w.key, startX: e.clientX, startY: e.clientY, origX: off.x, origY: off.y };
      if (el.setPointerCapture) try { el.setPointerCapture(e.pointerId); } catch (_) {}
    });
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragTarget) return;
    hudCfg.offsets[dragTarget.key] = {
      x: Math.round(dragTarget.origX + (e.clientX - dragTarget.startX)),
      y: Math.round(dragTarget.origY + (e.clientY - dragTarget.startY))
    };
    applyHudConfig();
  });
  window.addEventListener("pointerup", () => {
    if (!dragTarget) return;
    dragTarget = null;
    saveHudConfig();
  });

  addClick("btnPauseHudEdit", () => {
    document.getElementById("pauseMainView").classList.add("hidden");
    document.getElementById("pauseHudView").classList.remove("hidden");
    applyHudConfig();
  });
  addClick("btnHudBack", () => {
    document.getElementById("pauseHudView").classList.add("hidden");
    document.getElementById("pauseMainView").classList.remove("hidden");
  });
  [
    ["chkQuest", "quest"], ["chkSpellbook", "spellbook"], ["chkBag", "bag"],
    ["chkTrophies", "trophies"], ["chkRanks", "ranks"], ["chkComments", "comments"]
  ].forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", () => {
      hudCfg.visible[key] = el.checked;
      saveHudConfig();
      applyHudConfig();
    });
  });
  addClick("btnHudScaleMinus", () => { hudCfg.scale = clamp(hudCfg.scale - 5, 70, 130); saveHudConfig(); applyHudConfig(); });
  addClick("btnHudScalePlus", () => { hudCfg.scale = clamp(hudCfg.scale + 5, 70, 130); saveHudConfig(); applyHudConfig(); });
  addClick("btnHudDragStart", () => {
    closeModals();
    setHudEditMode(true);
    toast("Drag any dashed HUD widget to reposition it!");
  });
  addClick("btnFinishHudEdit", () => {
    setHudEditMode(false);
    saveHudConfig();
    toast("HUD layout saved!");
  });
  addClick("btnHudReset", () => {
    hudCfg = JSON.parse(JSON.stringify(DEFAULT_HUD));
    saveHudConfig();
    applyHudConfig();
    AudioSFX.click();
    toast("HUD layout reset to default.");
  });
  loadHudConfig();
  applyHudConfig();
  addClick("btnPauseSave", () => saveGame(true));
  addClick("btnPauseLoad", () => loadGame());
  addClick("btnBrightMinus", () => { settings.brightness = clamp(settings.brightness - 5, 20, 120); persistSettings(); applySettings(); });
  addClick("btnBrightPlus", () => { settings.brightness = clamp(settings.brightness + 5, 20, 120); persistSettings(); applySettings(); });
  addClick("btnMusicMinus", () => { settings.music = clamp(settings.music - 5, 0, 100); persistSettings(); applySettings(); });
  addClick("btnMusicPlus", () => { settings.music = clamp(settings.music + 5, 0, 100); persistSettings(); applySettings(); });
  addClick("btnSfxMinus", () => { settings.sfx = clamp(settings.sfx - 5, 0, 100); persistSettings(); applySettings(); AudioSFX.click(); });
  addClick("btnSfxPlus", () => { settings.sfx = clamp(settings.sfx + 5, 0, 100); persistSettings(); applySettings(); AudioSFX.click(); });
  addClick("btnToggleShake", () => { settings.shakeFlash = !settings.shakeFlash; persistSettings(); applySettings(); AudioSFX.click(); });
  addClick("btnPauseMute", () => { settings.muted = !settings.muted; persistSettings(); applySettings(); syncMusicLabel(); });
  addClick("btnPauseNew", () => {
    const ok = typeof confirm === "function"
      ? confirm("Start a New Game? This will clear your saved progress.")
      : true;
    if (!ok) return;
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem(SAVE_KEY);
    } catch (_) {}
    if (presenceTimer) { clearInterval(presenceTimer); presenceTimer = null; }
    syncContinueButton();
    closeModals();
    openFactionSelect();
    toast("Save cleared — choose your faction to start fresh!");
  });
  addClick("btnPauseFullscreen", toggleFullscreen);

  // Adventure Lobby event listeners
  addClick("btnOpenLobby", openLobby);
  addClick("btnCloseLobby", () => {
    if (lobbyOverlay) lobbyOverlay.classList.remove("active");
    openPauseMenu();
  });
  document.querySelectorAll(".lobby-diff-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      settings.difficulty = btn.dataset.diff;
      persistSettings();
      syncPauseUI();
      AudioSFX.click();
      toast(`Difficulty set to ${getDiffCfg().label}.`);
    });
  });
  addClick("btnLobbySolo", () => {
    settings.playMode = "solo";
    persistSettings();
    syncCompanionPresence();
    syncPauseUI();
    AudioSFX.click();
    toast("Mode: Play solo (1 / 2 players).");
  });
  addClick("btnLobbyShared", () => {
    settings.playMode = "shared";
    persistSettings();
    syncCompanionPresence();
    syncPauseUI();
    AudioSFX.train();
    toast("Mode: Shared keyboard (2 / 2)! P2 uses Arrow keys + Enter.");
  });
  addClick("btnLobbyBot", () => {
    settings.playMode = "bot";
    persistSettings();
    syncCompanionPresence();
    syncPauseUI();
    AudioSFX.train();
    toast("Mode: AI Bot Ally joined your party (2 / 2)!");
  });
  const soonMsg = () => {
    AudioSFX.click();
    const note = document.getElementById("lobbyNote");
    if (note) note.textContent = "Matching online players uses PeerJS rooms — click Host online or Join by code!";
  };
  if (typeof RiftNet !== "undefined") {
    RiftNet.init({
      onStatus: (txt) => {
        const note = document.getElementById("lobbyNote");
        if (note) note.textContent = txt;
      }
    });
  }
  addClick("btnLobbyHost", () => { if (typeof RiftNet !== "undefined") RiftNet.hostRoom(); });
  addClick("btnLobbyJoin", () => {
    const row = document.getElementById("lobbyJoinRow");
    if (row && row.classList) row.classList.toggle("hidden");
  });
  addClick("btnLobbyJoinGo", () => {
    const inp = document.getElementById("lobbyCodeInput");
    if (typeof RiftNet !== "undefined" && inp) RiftNet.joinRoom(inp.value);
  });
  addClick("btnLobbyQueue", soonMsg);

  // Inventory / Achievements / Leaderboard modals
  const applyGearHp = () => {
    const gb = typeof GameSystems !== "undefined" ? GameSystems.getGearBonus() : { hp: 0 };
    const pb = typeof GameSystems !== "undefined" && GameSystems.getPerkBonus ? GameSystems.getPerkBonus() : { hp: 0 };
    const base = 130 + (player.level - 1) * 26 + (player.armorTier === 1 ? 35 : player.armorTier === 2 ? 90 : player.armorTier >= 3 ? 175 : 0) + (player.buff && player.buff.id === "vigor" ? 25 : 0);
    player.maxHp = base + (gb.hp || 0) + (pb.hp || 0);
    player.hp = Math.min(player.maxHp, player.hp);
    updateHUD();
  };
  addClick("btnOpenPerks", () => {
    if (typeof GameSystems === "undefined" || !GameSystems.renderPerks) return;
    mode = "paused";
    GameSystems.renderPerks(player.level, (pd) => {
      AudioSFX.train();
      applyGearHp();
      toast(`Upgraded ${pd.icon} ${pd.name}!`);
    });
    const ov = document.getElementById("perksOverlay");
    if (ov && ov.classList) ov.classList.add("active");
  });
  addClick("btnClosePerks", () => {
    const ov = document.getElementById("perksOverlay");
    if (ov && ov.classList) ov.classList.remove("active");
    closeModals();
  });
  addClick("btnCloseProfile", () => {
    const ov = document.getElementById("profileOverlay");
    if (ov && ov.classList) ov.classList.remove("active");
  });
  addClick("btnCloseBroadcast", () => {
    const b = document.getElementById("broadcastBanner");
    if (b && b.classList) b.classList.add("hidden");
  });
  addClick("btnAdminBroadcast", async () => {
    const inp = document.getElementById("adminBroadcastInput");
    if (!inp || !isAdmin) return;
    const text = String(inp.value || "").trim();
    if (!text) return;
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-pass": "DanCode" },
        body: JSON.stringify({ action: "broadcast", text })
      });
      if (res.ok) {
        inp.value = "";
        AudioSFX.horn();
        toast("📢 Broadcast sent to ALL online players!");
        const b = document.getElementById("broadcastBanner");
        const bt = document.getElementById("broadcastText");
        if (b && bt && b.classList) { bt.textContent = text; b.classList.remove("hidden"); }
      }
    } catch (_) { toast("Could not send broadcast."); }
  });
  addClick("btnOpenPets", () => {
    if (typeof RiftExtras === "undefined") return;
    mode = "paused";
    RiftExtras.renderPetShop(() => player.gold, (g) => { player.gold -= g; updateHUD(); }, toast);
    const ov = document.getElementById("petOverlay");
    if (ov && ov.classList) ov.classList.add("active");
  });
  addClick("btnClosePets", () => {
    const ov = document.getElementById("petOverlay");
    if (ov && ov.classList) ov.classList.remove("active");
    closeModals();
  });
  addClick("btnOpenSanctuary", () => {
    if (typeof RiftExtras === "undefined" || !RiftExtras.renderSanctuary) return;
    mode = "paused";
    RiftExtras.renderSanctuary(() => player.gold, (g) => { player.gold -= g; updateHUD(); }, toast);
    const ov = document.getElementById("sanctuaryOverlay");
    if (ov && ov.classList) ov.classList.add("active");
  });
  addClick("btnCloseSanctuary", () => {
    const ov = document.getElementById("sanctuaryOverlay");
    if (ov && ov.classList) ov.classList.remove("active");
    closeModals();
  });
  addClick("btnStartMythicRift", () => {
    if (typeof RiftExtras === "undefined") return;
    closeModals();
    const mut = RiftExtras.cycleMutator();
    selectedExpIdx = Math.floor(Math.random() * Math.min(EXPEDITIONS.length, Math.max(1, unlockedExp)));
    isRaidMode = false;
    AudioSFX.horn();
    loadStage(1);
    const best = RiftExtras.getBestRiftFloor();
    toast(`🌀 Mythic Rift (${mut.label})! Best Floor: ${best}`);
  });
  addClick("btnAscend", () => {
    if (typeof RiftExtras === "undefined" || !RiftExtras.ascend) return;
    if (unlockedExp < 5) {
      toast("Clear all 5 dungeons (Royal Citadel) first to unlock Ascension!");
      return;
    }
    const tier = RiftExtras.ascend();
    unlockedExp = 1;
    settings.unlockedExp = 1;
    persistSettings();
    closeModals();
    AudioSFX.levelUp();
    toast(`⬆️ ASCENDED TO TIER ${tier}! +2 Mythic Shards — All gear, abilities & level kept!`);
  });
  addClick("btnOpenDaily", () => {
    if (typeof RiftExtras === "undefined") return;
    mode = "paused";
    RiftExtras.renderDailyQuests((g) => { player.gold += g; AudioSFX.coin(); updateHUD(); }, toast);
    const ov = document.getElementById("dailyOverlay");
    if (ov && ov.classList) ov.classList.add("active");
  });
  addClick("btnCloseDaily", () => {
    const ov = document.getElementById("dailyOverlay");
    if (ov && ov.classList) ov.classList.remove("active");
    closeModals();
  });
  addClick("btnStartBossPractice", () => {
    closeModals();
    isRaidMode = false;
    AudioSFX.horn();
    loadStage(3);
    toast("⚔️ 1v1 Boss Practice Duel — Beat them as fast as you can!");
  });
  addClick("btnStartEndless", () => {
    closeModals();
    isRaidMode = false;
    AudioSFX.horn();
    loadStage(1);
    const best = typeof RiftExtras !== "undefined" ? RiftExtras.getBestEndlessWave() : 0;
    toast(`♾️ Endless Horde Mode! Best Wave: ${best}`);
  });
  addClick("btnCycleMutator", () => {
    if (typeof RiftExtras === "undefined") return;
    const m = RiftExtras.cycleMutator();
    const b = document.getElementById("btnCycleMutator");
    if (b) b.textContent = `🎲 Mutator: ${m.label}`;
    toast(`Dungeon Mutator: ${m.label} — ${m.desc}`);
  });
  addClick("btnToggleMiniChat", () => {
    const dr = document.getElementById("miniChatDrawer");
    if (dr && dr.classList) dr.classList.toggle("hidden");
  });
  const sendMiniChat = () => {
    const inp = document.getElementById("miniChatInput");
    const log = document.getElementById("miniChatLog");
    if (!inp || !log) return;
    const txt = String(inp.value || "").trim();
    if (!txt) return;
    inp.value = "";
    const nm = getPlayerUsername() || (faction ? faction.championName : "Hero");
    const row = document.createElement("div");
    row.innerHTML = `<strong style="color:#f6d584;">${escapeAdminHtml(nm)}:</strong> ${escapeAdminHtml(txt)}`;
    log.appendChild(row);
    if (log.scrollHeight) log.scrollTop = log.scrollHeight;
  };
  addClick("btnMiniChatSend", sendMiniChat);
  const mcInp = document.getElementById("miniChatInput");
  if (mcInp && mcInp.addEventListener) mcInp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); sendMiniChat(); } });
  addClick("btnOpenBag", () => {
    if (typeof GameSystems === "undefined") return;
    mode = "paused";
    GameSystems.renderBag((it, action) => {
      if (action === "enchant") {
        if (player.gold < 120) { toast("Need 120g to enchant gear!"); return; }
        player.gold -= 120;
        it.plus = (it.plus || 0) + 1;
        if (it.dmg) it.dmg = Math.round(it.dmg * 1.2 + 1);
        if (it.hp) it.hp = Math.round(it.hp * 1.2 + 4);
        AudioSFX.train();
        updateHUD();
        toast(`✨ Enchanted ${it.name} to +${it.plus}!`);
        GameSystems.renderBag((it2, a2) => { applyGearHp(); if (!a2) toast(`Equipped ${it2.icon} ${it2.name}!`); });
        return;
      }
      applyGearHp();
      toast(`Equipped ${it.icon} ${it.name}!`);
    });
    document.getElementById("bagOverlay").classList.add("active");
  });
  addClick("btnCloseBag", () => { document.getElementById("bagOverlay").classList.remove("active"); closeModals(); });
  addClick("btnOpenAch", () => {
    if (typeof GameSystems === "undefined") return;
    mode = "paused";
    GameSystems.renderAch();
    document.getElementById("achOverlay").classList.add("active");
  });
  addClick("btnCloseAch", () => { document.getElementById("achOverlay").classList.remove("active"); closeModals(); });
  addClick("btnOpenLeader", () => {
    if (typeof GameSystems === "undefined") return;
    mode = "paused";
    GameSystems.renderLeaderboard();
    document.getElementById("leaderOverlay").classList.add("active");
  });
  addClick("btnCloseLeader", () => { document.getElementById("leaderOverlay").classList.remove("active"); closeModals(); });

  // Expeditions modal & Return to Village wiring
  addClick("btnCloseExp", closeModals);
  addClick("btnStartExpedition", () => {
    closeModals();
    AudioSFX.horn();
    runStartMs = Date.now();
    if (expTab === "raids") {
      isRaidMode = true;
      raidBossIdx = 0;
      loadStage(3);
    } else {
      isRaidMode = false;
      loadStage(1);
      toast("Wave 1: Clear all enemies to unlock the 2D Parkour run!");
    }
  });
  addClick("btnReturnVillage", returnToVillage);
  addClick("btnAdminPanel", openAdminPanel);
  addClick("btnCloseAdmin", closeAdminPanel);
  addClick("btnAdminRefresh", () => { AudioSFX.click(); fetchAdminPanel(); });
  addClick("btnAdminRenameSelf", () => {
    const inp = document.getElementById("adminSelfNameInput");
    if (!inp) return;
    adminRenamePlayer(getClientId(), inp.value);
    inp.value = "";
  });
  const submitRequiredUsername = () => {
    const inp = document.getElementById("reqUsernameInput");
    const err = document.getElementById("reqUsernameError");
    const ov = document.getElementById("usernameOverlay");
    if (!inp) return;
    let clean = String(inp.value || "").trim().slice(0, 24);
    if (clean.length < 2) {
      if (err) { err.textContent = "Please enter a username (at least 2 characters)."; err.classList.remove("hidden"); }
      return;
    }
    setPlayerUsername(clean);
    if (ov && ov.classList) ov.classList.remove("active");
    if (err && err.classList) err.classList.add("hidden");
    const cb = pendingUsernameCb;
    pendingUsernameCb = null;
    if (cb) cb(clean);
  };
  addClick("btnConfirmUsername", submitRequiredUsername);
  const reqUInp = document.getElementById("reqUsernameInput");
  if (reqUInp && reqUInp.addEventListener) {
    reqUInp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); submitRequiredUsername(); }
    });
  }
  addClick("btnAdminSkip", () => {
    if (!isAdmin || !faction) return;
    AudioSFX.train();
    if (mode === "parkour") {
      Parkour.stop();
      if (parkourHud && parkourHud.classList) parkourHud.classList.add("hidden");
      mode = "play";
      loadStage(activeParkourIdx === 0 ? 2 : 3);
      toast("⚡ Admin Skipped Parkour!");
    } else if (stageIdx === 0) {
      loadStage(1);
      toast("⚡ Admin Skipped to Wave 1!");
    } else if (stageIdx === 1) {
      startParkourStage(0);
      toast("⚡ Admin Skipped to Parkour 1!");
    } else if (stageIdx === 2) {
      startParkourStage(1);
      toast("⚡ Admin Skipped to Parkour 2!");
    } else {
      if (selectedExpIdx + 1 >= unlockedExp && unlockedExp < EXPEDITIONS.length) {
        unlockedExp = selectedExpIdx + 2;
        settings.unlockedExp = unlockedExp;
        persistSettings();
      }
      if (selectedExpIdx >= 5 && typeof VictoryCutscene !== "undefined") {
        mode = "victory_cutscene";
        hud.classList.add("hidden");
        bossBarWrap.classList.add("hidden");
        VictoryCutscene.start(() => {
          hud.classList.remove("hidden");
          mode = "play";
          returnToVillage();
          toast("👑 VICTORY! You brought peace to the Shattered Reach — Ascension unlocked!");
        }, vw, vh);
        return;
      }
      returnToVillage();
      toast("⚡ Admin Skipped Boss — unlocked next dungeon & returned to town!");
    }
  });
  document.querySelectorAll(".exp-tab").forEach((t) => {
    t.addEventListener("click", () => {
      AudioSFX.click();
      expTab = t.dataset.exptab === "raids" ? "raids" : "story";
      document.querySelectorAll(".exp-tab").forEach((b) => b.classList.toggle("accent", b === t));
      renderExpeditions();
    });
  });

  // On-screen 2D Parkour touch/mouse buttons
  const bindHold = (id, keyName) => {
    const el = document.getElementById(id);
    if (!el) return;
    const on = (e) => { e.preventDefault(); keys[keyName] = true; };
    const off = (e) => { e.preventDefault(); keys[keyName] = false; };
    el.addEventListener("mousedown", on);
    el.addEventListener("mouseup", off);
    el.addEventListener("mouseleave", off);
    el.addEventListener("touchstart", on, { passive: false });
    el.addEventListener("touchend", off, { passive: false });
  };
  bindHold("btnParkourLeft", "_pLeft");
  bindHold("btnParkourRight", "_pRight");
  bindHold("btnParkourJump", "_pJump");

  // 3-Page Comment Section wiring (General Chat / Suggestions / Report)
  let preCommentsMode = "title";
  if (typeof CommentsBoard !== "undefined") {
    CommentsBoard.init({
      getDefaultName: () => (faction ? faction.championName : "Adventurer"),
      onAdminUnlock: () => {
        isAdmin = true;
        const sb = document.getElementById("btnAdminSkip");
        if (sb && sb.classList) sb.classList.remove("hidden");
        const ap = document.getElementById("btnAdminPanel");
        if (ap && ap.classList) ap.classList.remove("hidden");
        toast("⚡ Admin Mode Unlocked! Panel & Skip enabled in top-right HUD.");
      },
      onOpen: () => {
        preCommentsMode = mode;
        if (pauseOverlay) pauseOverlay.classList.remove("active");
        if (mode === "play") mode = "paused";
      },
      onClose: () => {
        if (mode === "paused" && preCommentsMode === "play") mode = "play";
      }
    });
    addClick("btnOpenCommentsTitle", () => CommentsBoard.open("general"));
    addClick("btnOpenCommentsHud", () => CommentsBoard.open("general"));
    addClick("btnPauseComments", () => CommentsBoard.open("report"));
  }
  document.getElementById("btnRetry").addEventListener("click", () => startCampaign(faction.id));
  document.getElementById("btnSwitchFaction").addEventListener("click", openFactionSelect);

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (isTyping) {
      if (k === "escape" && typeof CommentsBoard !== "undefined" && CommentsBoard.isOpen()) {
        CommentsBoard.close();
      }
      return;
    }
    keys[k] = true;
    if (mode === "title") {
      if (k === "arrowleft" || k === "a") {
        hoveredSide = "sunforged";
        updateSplitHighlight();
        AudioSFX.click();
      } else if (k === "arrowright" || k === "d") {
        hoveredSide = "ashbound";
        updateSplitHighlight();
        AudioSFX.click();
      } else if (k === "enter") {
        openStory(hoveredSide);
      }
      return;
    }
    if (mode === "victory_cutscene" && typeof VictoryCutscene !== "undefined") {
      if (k === "escape") VictoryCutscene.finish();
      else if (k === " " || k === "arrowright" || k === "enter") { e.preventDefault(); VictoryCutscene.next(); }
      return;
    }
    if (mode === "story") {
      if (k === " ") {
        e.preventDefault();
        toggleCutscenePause();
      } else if (k === "arrowright" || k === "d") {
        Cutscene.nextPanel();
      } else if (k === "arrowleft" || k === "a") {
        Cutscene.prevPanel();
      } else if (k === "escape") {
        document.getElementById("btnStorySkip").click();
      }
      return;
    }
    if (e.shiftKey && k === "f") {
      e.preventDefault();
      toggleFullscreen();
      return;
    }
    if (k === "escape") {
      const admOv = document.getElementById("adminOverlay");
      if (admOv && admOv.classList && admOv.classList.contains("active")) {
        closeAdminPanel();
      } else if (typeof CommentsBoard !== "undefined" && CommentsBoard.isOpen()) {
        CommentsBoard.close();
      } else if (lobbyOverlay && lobbyOverlay.classList && lobbyOverlay.classList.contains("active")) {
        lobbyOverlay.classList.remove("active");
        openPauseMenu();
      } else if (mode === "paused") {
        closeModals();
      } else if (mode === "play" && faction) {
        openPauseMenu();
      } else {
        closeModals();
      }
      return;
    }
    if (mode !== "play" || !faction) return;
    if (k === "f") {
      if (nearVaultChest && inVault) {
        nearVaultChest.opened = true;
        AudioSFX.coin();
        if (nearVaultChest.rarity === "common") {
          player.gold += 80;
          toast("Vault Chest: +80g!");
        } else if (typeof GameSystems !== "undefined") {
          const drop = GameSystems.rollLoot(nearVaultChest.rarity);
          if (drop) {
            GameSystems.addItem(drop);
            GameSystems.unlockAch("loot_hunter", toast, (rg) => { player.gold += rg; });
            toast(`Vault Loot: ${drop.icon} ${drop.name} (${drop.rarity}) — Press I to equip!`);
          }
        }
        updateHUD();
      } else if (nearDailyChest && villageState && !villageState.dailyChest.opened) {
        villageState.dailyChest.opened = true;
        player.gold += 100;
        AudioSFX.levelUp();
        if (typeof GameSystems !== "undefined") {
          GameSystems.markDailyClaimed();
          GameSystems.unlockAch("daily_claim", toast, (rg) => { player.gold += rg; });
          const drop = GameSystems.rollLoot("rare");
          if (drop) {
            GameSystems.addItem(drop);
            toast(`Daily Chest: +100g & ${drop.icon} ${drop.name} (${drop.rarity})!`);
          } else toast("Daily Chest: +100g!");
        }
        updateHUD();
        saveGame(false);
      } else if (nearChest && villageState && !villageState.chest.opened) {
        villageState.chest.opened = true;
        player.gold += 50;
        AudioSFX.coin();
        spawnParticles(villageState.chest.x, villageState.chest.y, "#ffd65c", 22, 180, 0.55);
        addFloater(villageState.chest.x, villageState.chest.y - 26, "+50g", "#ffd966", 18);
        toast("Opened Supply Chest! +50g — Visit the Trainer to learn a new ability!");
        updateHUD();
        saveGame(false);
      } else if (nearSign && villageState) {
        const notes = getLoreNotes();
        AudioSFX.click();
        toast(notes[signIdx % notes.length]);
        signIdx++;
      } else if (nearElder && villageState) {
        AudioSFX.click();
        toast(`${villageState.elder.name}: "${villageState.elder.quote}"`);
      } else if (nearTrainer) {
        openTrainer();
      } else if (nearVillager) {
        openNpcModal(nearVillager.role);
      } else if (nearDoor) {
        if (nearDoor.action === "trainer") openTrainer();
        else openNpcModal(nearDoor.action);
      } else if (nearFountain) {
        applyFountainWish();
      } else if (hasTrainableAbility()) {
        openTrainer();
      } else {
        toast(`Walk to ${faction.trainer.name} or a village NPC to interact!`);
      }
    } else if (k === "shift") {
      if (dodgeCd <= 0) {
        dodgeCd = 2.0;
        dodgeTimer = 0.28;
        player.invuln = 0.34;
        const dx = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);
        const dy = (keys["s"] || keys["arrowdown"] ? 1 : 0) - (keys["w"] || keys["arrowup"] ? 1 : 0);
        const ang = (dx !== 0 || dy !== 0) ? Math.atan2(dy, dx) : player.angle;
        dodgeVx = Math.cos(ang) * 540;
        dodgeVy = Math.sin(ang) * 540;
        AudioSFX.swing();
        spawnParticles(player.x, player.y + 12, "#fff2c9", 8, 120, 0.3);
      }
    } else if (k === "i") {
      const b = document.getElementById("btnOpenBag");
      if (b) b.click();
    } else if (k === "p") {
      const b = document.getElementById("btnOpenPerks");
      if (b) b.click();
    } else if (k === "h") {
      usePotion();
    } else if (k === "k") {
      openSpellbook();
    } else {
      const lo = ensureLoadout();
      const idx = LOADOUT_KEYS.map((x) => x.toLowerCase()).indexOf(k);
      if (idx !== -1 && lo[idx]) {
        castAbility(lo[idx]);
      } else {
        const ab = faction.abilities.find((a) => a.key.toLowerCase() === k);
        if (ab) castAbility(ab.id);
      }
    }
  });
  window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

  canvas.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });
  canvas.addEventListener("mousedown", () => {
    AudioSFX.unlock();
    if (mode === "victory_cutscene" && typeof VictoryCutscene !== "undefined") {
      VictoryCutscene.next();
      return;
    }
    if (mode === "story") {
      Cutscene.nextPanel();
      return;
    }
    mouseDown = true;
  });
  window.addEventListener("mouseup", () => { mouseDown = false; });

  requestAnimationFrame(loop);
})();
