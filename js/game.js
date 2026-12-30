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
  window.addEventListener("resize", resize);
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
          ranks: { ...player.ranks }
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
    document.getElementById("hudName").textContent = faction.championName;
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
    toast(`Loaded ${faction.shortName} • ${faction.stages[stageIdx].name} (Lv ${player.level})`);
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
    if (mainV && mainV.classList) mainV.classList.remove("hidden");
    if (ctrlV && ctrlV.classList) ctrlV.classList.add("hidden");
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

  function startCampaign(factionId) {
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
    document.getElementById("hudName").textContent = faction.championName;
    loadStage(0);
    mode = "play";
    toast(`Avenge ${faction.fallenKing}! Visit ${faction.trainer.name} to train abilities.`);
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
          { x: 1210, y: 445, range: 44, speed: 0.85, phase: 3.1, role: "scout", tunic: faction.id === "sunforged" ? "#a86b3a" : "#8a5230", name: "Scout" }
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
      // Tighter, punchier themed dungeon combat arena!
      WORLD.width = 1100;
      WORLD.height = 680;
      player.x = 180;
      player.y = WORLD.height / 2;
      AudioSFX.stopTitleMusic();
      trainer = { x: 110, y: WORLD.height / 2 - 110 };
      const exp = getActiveExp();
      props = []; // Clean dungeon floor framed by WorldArt.drawDungeonArena!

      // Circular floor spike traps (just like Prism Caverns!)
      spikeTraps = [
        { x: 360, y: WORLD.height / 2 + 40, r: 34, timer: 0.4, state: "idle" },
        { x: 560, y: WORLD.height / 2 + 10, r: 34, timer: 1.8, state: "idle" },
        { x: 780, y: WORLD.height / 2 + 30, r: 34, timer: 3.0, state: "warn" }
      ];
      // Smashable wooden supply crates (+gold!)
      crates = [
        { x: 220, y: WORLD.height - 135, broken: false },
        { x: WORLD.width - 150, y: 215, broken: false },
        { x: WORLD.width - 180, y: WORLD.height - 155, broken: false }
      ];

      // Spawn enemies scaled to the active Expedition dungeon!
      const isSun = faction.id === "sunforged";
      if (sc.boss) {
        // Pure 1v1 Boss Duel: ONLY yourself and the Boss!
        const dc = getDiffCfg();
        const bHp = Math.round(exp.bossHp * dc.hpMul);
        const bName = isSun ? exp.guardian : (exp.guardianAsh || exp.guardian);
        enemies.push({
          isBoss: true,
          name: bName,
          title: isSun ? exp.name : (exp.nameAsh || exp.name),
          x: WORLD.width - 240,
          y: WORLD.height / 2,
          r: 34,
          hp: bHp,
          maxHp: bHp,
          speed: sc.boss.speed,
          dmg: Math.round(exp.bossDmg * dc.dmgMul),
          color: exp.bossColor,
          atkCd: 0.9,
          specialCd: 3.6,
          hitFlash: 0
        });
        toast(`1v1 Duel! ${bName} awaits in ${isSun ? exp.name : (exp.nameAsh || exp.name)}!`);
      } else {
        const count = stageIdx === 1 ? exp.wave1Kills : exp.wave2Kills;
        sc.goalKills = count;
        for (let i = 0; i < count; i++) {
          const ex = 460 + Math.random() * (WORLD.width - 560);
          const ey = 155 + Math.random() * (WORLD.height - 260);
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
    const pool = [
      { archetype: "Charger",    ability: "dash",   hpMul: 0.95, spdMul: 1.05, dmgMul: 1.05, r: 17 },
      { archetype: "Mage",       ability: "ranged", hpMul: 0.8,  spdMul: 0.88, dmgMul: 0.95, r: 16 },
      { archetype: "Brute",      ability: "slam",   hpMul: 1.3,  spdMul: 0.82, dmgMul: 1.15, r: 20 },
      { archetype: "Skirmisher", ability: "rapid",  hpMul: 0.9,  spdMul: 1.22, dmgMul: 0.85, r: 16 }
    ];
    const kind = pool[Math.floor(Math.random() * pool.length)];
    const hp = Math.round((elite ? 95 : 58) * scale * kind.hpMul * dc.hpMul);
    enemies.push({
      isBoss: false,
      name: `${sc.enemyLabel} (${kind.archetype})`,
      archetype: kind.archetype,
      ability: kind.ability,
      x, y,
      r: elite ? 20 : kind.r,
      hp,
      maxHp: hp,
      speed: (elite ? 98 : 88 + Math.random() * 14) * kind.spdMul,
      dmg: Math.round((elite ? 14 : 9) * scale * kind.dmgMul * dc.dmgMul),
      color: sc.enemyColor,
      atkCd: 0.6 + Math.random() * 0.5,
      specialCd: 2.0 + Math.random() * 1.8,
      hitFlash: 0
    });
  }

  // UI: Action Bar
  function buildActionBar() {
    const bar = document.getElementById("actionBar");
    bar.innerHTML = "";
    faction.abilities.forEach((ab) => {
      const rank = player.ranks[ab.id];
      const slot = document.createElement("div");
      slot.className = "slot" + (rank === 0 ? " locked" : "");
      slot.dataset.ab = ab.id;
      slot.title = `${ab.name}${rank > 0 ? ` (Rank ${rank})` : " — Train at Trainer"}`;
      slot.innerHTML = `
        <span class="slot-key">${ab.key}</span>
        <span class="slot-icon">${ab.icon}</span>
        ${rank > 0 ? `<span class="slot-rank">R${rank}</span>` : ""}
        <div class="slot-cd hidden" id="cd-${ab.id}"></div>
      `;
      slot.addEventListener("click", () => {
        if (mode === "play" && rank > 0) castAbility(ab.id);
      });
      bar.appendChild(slot);
    });

    // Healing Potion slot (H) — restock at the Innkeeper!
    const potSlot = document.createElement("div");
    potSlot.className = "slot" + (player.potions <= 0 ? " locked" : "");
    potSlot.dataset.ab = "potion";
    potSlot.title = `Healing Potion (${player.potions}/${MAX_POTIONS}) — Press H to drink • Buy at Innkeeper`;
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
    renderTrainerList();
    trainerOverlay.classList.add("active");
  }

  function renderTrainerList() {
    document.getElementById("trainerGold").textContent = player.gold;
    const list = document.getElementById("trainerList");
    list.innerHTML = "";
    faction.abilities.forEach((ab) => {
      const curRank = player.ranks[ab.id];
      const maxed = curRank >= ab.maxRank;
      const next = maxed ? null : ab.ranks[curRank];
      const canLvl = next && player.level >= next.level;
      const canGold = next && player.gold >= next.cost;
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
            <span class="rank-pill">${curRank === 0 ? "Not Learned" : `Rank ${curRank} / ${ab.maxRank}`}</span>
          </div>
          <div class="ability-desc">${ab.desc}</div>
          <div class="ability-stats">${maxed ? "Mastered at maximum rank." : `Next Rank: ${statParts.join(" • ")}`}</div>
        </div>
        <div class="train-action">
          ${maxed ? `<span class="req-text ok">✓ Max Rank</span>` : `
            <span class="req-text ${canLvl ? "ok" : ""}">Lv ${next.level} • ${next.cost}g</span>
            <button class="btn ${canBuy ? "btn-gold" : "btn-ghost"}" style="padding:7px 14px;font-size:12px;" ${canBuy ? "" : "disabled"}>
              ${curRank === 0 ? "Learn" : "Upgrade"}
            </button>
          `}
        </div>
      `;
      if (!maxed && canBuy) {
        row.querySelector("button").addEventListener("click", () => {
          player.gold -= next.cost;
          player.ranks[ab.id] = curRank + 1;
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
    document.getElementById("spellbookTitle").textContent = `${faction.shortName} Spellbook`;
    const list = document.getElementById("spellbookList");
    list.innerHTML = "";
    faction.abilities.forEach((ab) => {
      const rank = player.ranks[ab.id];
      const spec = rank > 0 ? ab.ranks[rank - 1] : ab.ranks[0];
      const row = document.createElement("div");
      row.className = "ability-row" + (rank > 0 ? " maxed" : "");
      row.innerHTML = `
        <div class="ability-icon-box">
          <span class="ability-key-tag">${ab.key}</span>
          ${ab.icon}
        </div>
        <div>
          <div class="ability-title-row">
            <span class="ability-name">${ab.name}</span>
            <span class="rank-pill">${rank > 0 ? `Rank ${rank}` : "Untrained"}</span>
          </div>
          <div class="ability-desc">${ab.desc}</div>
          <div class="ability-stats">Energy: ${ab.energy} • CD: ${spec.cd || ab.cd}s</div>
        </div>
        <div class="train-action">
          <span class="req-text ${rank > 0 ? "ok" : ""}">${rank > 0 ? "Active" : `Visit ${faction.trainer.name}`}</span>
        </div>
      `;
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
    if (title) title.textContent = eTitle;
    if (guard) guard.textContent = eGuard;
    if (lore) lore.textContent = exp.lore;
    if (btn) btn.textContent = `Travel to ${eName}`;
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
      () => {
        // Completed parkour run -> advance to next combat wave / Boss!
        if (parkourHud && parkourHud.classList) parkourHud.classList.add("hidden");
        mode = "play";
        loadStage(runIdx === 0 ? 2 : 3);
        toast(runIdx === 0
          ? "Parkour Cleared! Wave 2 begins — stronger enemies ahead!"
          : `Parkour Cleared! Face the Boss: ${faction.stages[3].boss.name}!`);
      },
      (msg) => {
        // Fall or spike -> redo previous combat wave, keeping ALL gold, XP, and gear!
        if (parkourHud && parkourHud.classList) parkourHud.classList.add("hidden");
        mode = "play";
        toast(msg);
        loadStage(runIdx === 0 ? 1 : 2);
      }
    );
  }

  function returnToVillage() {
    if (typeof Parkour !== "undefined") Parkour.stop();
    if (parkourHud && parkourHud.classList) parkourHud.classList.add("hidden");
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
    }
  }

  // COMBAT & ABILITIES
  function basicAttack() {
    if (player.attackCd > 0) return;
    player.attackCd = 0.34;
    AudioSFX.swing();
    const ang = player.angle;
    const range = 74;
    const dmg = 16 + (player.level - 1) * 5 + getWeaponBonus() + (player.buff && player.buff.id === "might" ? 6 : 0);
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
    // Smashable dungeon crates (+gold!)
    if (!villageState && crates.length > 0) {
      crates.forEach((c) => {
        if (!c.broken && dist(player.x, player.y, c.x, c.y) <= range + 20) {
          c.broken = true;
          const g = 12;
          player.gold += g;
          AudioSFX.coin();
          spawnParticles(c.x, c.y, "#c98b47", 12, 140, 0.45);
          addFloater(c.x, c.y - 18, `+${g}g`, "#ffd966", 14);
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

  function damageEnemy(e, amount, heavy) {
    const isCrit = Math.random() < (heavy ? 0.24 : 0.14);
    const dmg = Math.round(amount * (isCrit ? 1.55 : 1));
    e.hp -= dmg;
    e.hitFlash = settings.shakeFlash ? 0.12 : 0;
    if (isCrit) AudioSFX.crit();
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
    if (!e.isBoss) killsThisStage++;
    if (player.bountyVanguardAccepted && !player.bountyVanguardClaimed && totalKills >= 5) {
      player.bountyVanguardClaimed = true;
      player.gold += 85;
      AudioSFX.coin();
      toast("Scout Bounty Complete! +85g Vanguard bonus earned!");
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
      if (selectedExpIdx + 1 >= unlockedExp && unlockedExp < 5) {
        unlockedExp = selectedExpIdx + 2;
        settings.unlockedExp = unlockedExp;
        persistSettings();
        const nextName = EXPEDITIONS[unlockedExp - 1].name;
        toast(`Victory! ${e.name} defeated (+150g)! Unlocked: ${nextName}!`);
      } else {
        toast(`Victory! ${e.name} defeated (+150g bonus)! Returning to town...`);
      }
      saveGame(false);
      setTimeout(() => {
        if (faction) returnToVillage();
      }, 1800);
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

    if (mode === "story") {
      Cutscene.update(dt);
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

    // Cooldowns, regen & Fountain Blessing timer
    player.attackCd = Math.max(0, player.attackCd - dt);
    player.invuln = Math.max(0, player.invuln - dt);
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
    if (player.dashTimer > 0) {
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
        const effSpeed = player.speed * (player.buff && player.buff.id === "speed" ? 1.15 : 1);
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

    if (nearChest) {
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
          // Charger: quick lunge toward hero!
          e.specialCd = 3.5;
          e.x = clamp(e.x + Math.cos(a) * 115, 40, WORLD.width - 40);
          e.y = clamp(e.y + Math.sin(a) * 115, 40, WORLD.height - 40);
          spawnParticles(e.x, e.y, e.color, 10, 140, 0.35);
          if (dist(e.x, e.y, player.x, player.y) < e.r + player.r + 22) {
            damagePlayer(Math.round(e.dmg * 1.2));
          }
        } else if (e.ability === "slam" && e.specialCd <= 0 && d < 160) {
          // Brute: mini AoE shockwave ring!
          e.specialCd = 4.0;
          effects.push({ type: "ring", x: e.x, y: e.y, r: 98, color: e.color, life: 0.4, maxLife: 0.4 });
          if (d < 98 + player.r) damagePlayer(Math.round(e.dmg * 1.25));
        }
      }

      if (e.isBoss && e.specialCd <= 0) {
        e.specialCd = 3.8;
        effects.push({ type: "ring", x: e.x, y: e.y, r: 140, color: e.color, life: 0.45, maxLife: 0.45 });
        AudioSFX.castAsh();
        if (d < 140 + player.r) damagePlayer(Math.round(e.dmg * 1.25));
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
    } else {
      WorldArt.drawDungeonArena(ctx, WORLD, getActiveExp(), faction.id, time);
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
      WorldArt.drawMinimap(ctx, vw, vh, WORLD, props, villageState, trainer, player, faction, time);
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

  // Title Continue button
  const btnContinueSave = document.getElementById("btnContinueSave");
  if (btnContinueSave) btnContinueSave.addEventListener("click", loadGame);
  syncContinueButton();
  applySettings();

  // Pause & Settings Menu event listeners
  const addClick = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", fn);
  };
  addClick("btnClosePause", closeModals);
  addClick("btnPauseResume", closeModals);
  addClick("btnPauseControls", () => {
    document.getElementById("pauseMainView").classList.add("hidden");
    document.getElementById("pauseControlsView").classList.remove("hidden");
  });
  addClick("btnControlsBack", () => {
    document.getElementById("pauseControlsView").classList.add("hidden");
    document.getElementById("pauseMainView").classList.remove("hidden");
  });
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
  addClick("btnPauseNew", () => { closeModals(); openFactionSelect(); });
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
    if (note) note.textContent = "Online PeerJS co-op is coming soon! Try Play with AI Bot or Shared keyboard right now.";
    toast("Online PeerJS rooms coming soon — try AI Bot or Shared Keyboard!");
  };
  addClick("btnLobbyHost", soonMsg);
  addClick("btnLobbyJoin", soonMsg);
  addClick("btnLobbyQueue", soonMsg);

  // Expeditions modal & Return to Village wiring
  addClick("btnCloseExp", closeModals);
  addClick("btnStartExpedition", () => {
    closeModals();
    AudioSFX.horn();
    loadStage(1);
    toast("Wave 1: Clear all enemies to unlock the 2D Parkour run!");
  });
  addClick("btnReturnVillage", returnToVillage);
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
      if (selectedExpIdx + 1 >= unlockedExp && unlockedExp < 5) {
        unlockedExp = selectedExpIdx + 2;
        settings.unlockedExp = unlockedExp;
        persistSettings();
      }
      returnToVillage();
      toast("⚡ Admin Skipped Boss — unlocked next dungeon & returned to town!");
    }
  });
  document.querySelectorAll(".exp-tab").forEach((t) => {
    t.addEventListener("click", () => {
      AudioSFX.click();
      if (t.dataset.exptab === "raids") {
        toast("Rift raids unlock after clearing Story Expeditions!");
      }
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
        toast("⚡ Admin Mode Unlocked! Skip button enabled in top-right HUD.");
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
      if (typeof CommentsBoard !== "undefined" && CommentsBoard.isOpen()) {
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
      if (nearChest && villageState && !villageState.chest.opened) {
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
    } else if (k === "h") {
      usePotion();
    } else if (k === "k") {
      openSpellbook();
    } else {
      const ab = faction.abilities.find((a) => a.key.toLowerCase() === k);
      if (ab) castAbility(ab.id);
    }
  });
  window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

  canvas.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });
  canvas.addEventListener("mousedown", () => {
    AudioSFX.unlock();
    if (mode === "story") {
      Cutscene.nextPanel();
      return;
    }
    mouseDown = true;
  });
  window.addEventListener("mouseup", () => { mouseDown = false; });

  requestAnimationFrame(loop);
})();
