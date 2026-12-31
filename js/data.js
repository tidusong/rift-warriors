// Rift Warriors — Story slides, civilizations, trainable abilities, campaign stages, and 5 themed Expeditions

const EXPEDITIONS = [
  {
    id: "greenwood",
    name: "Greenwood",
    nameAsh: "Emberwood",
    icon: "🌿",
    iconAsh: "🔥",
    title: "Shadow over Greenwood",
    titleAsh: "Ashes of Emberwood",
    guardian: "General Malkor",
    guardianAsh: "Commander Seraphis",
    wave1Kills: 5,
    wave2Kills: 7,
    bossHp: 680,
    bossDmg: 22,
    bossColor: "#ff552b",
    lore: "Ancient woodland ruins overgrown with glowing moss and sunbeams. Clear both ambush waves, leap the canopy parkour, and defeat the Guardian.",
    enemies: [
      { archetype: "Charger",    ability: "dash",   name: "Briar Stalker", color: "#4fa84d", hpMul: 0.95, spdMul: 1.08, dmgMul: 1.05, r: 17 },
      { archetype: "Mage",       ability: "ranged", name: "Thorn Druid",   color: "#7fd15e", hpMul: 0.85, spdMul: 0.90, dmgMul: 1.00, r: 16 },
      { archetype: "Brute",      ability: "slam",   name: "Bark Golem",    color: "#6e5438", hpMul: 1.40, spdMul: 0.78, dmgMul: 1.18, r: 22 },
      { archetype: "Archer",     ability: "archer", name: "Moss Archer",   color: "#3e8e5c", hpMul: 0.85, spdMul: 0.98, dmgMul: 0.88, r: 16 }
    ],
    theme: {
      floor: "#4e6141",
      floorAlt: "#455639",
      wall: "#2e2c26",
      wallTop: "#4d783d",
      accent: "#7ee3a2",
      glow: "#ffe484",
      water: "#3eb0cc",
      crystal: "#63c95b"
    }
  },
  {
    id: "prism_caverns",
    name: "Prism Caverns",
    icon: "💎",
    title: "Echoing Hollow",
    guardian: "Crystal Weaver Vex",
    wave1Kills: 6,
    wave2Kills: 8,
    bossHp: 820,
    bossDmg: 26,
    bossColor: "#b86eff",
    lore: "Deep amethyst caverns where glowing crystal pillars and cerulean waterfalls echo every footstep. Watch for armed floor spike traps!",
    enemies: [
      { archetype: "Charger",    ability: "dash",   name: "Shard Charger",   color: "#a86eff", hpMul: 1.00, spdMul: 1.12, dmgMul: 1.08, r: 17 },
      { archetype: "Mage",       ability: "ranged", name: "Amethyst Weaver", color: "#d296ff", hpMul: 0.88, spdMul: 0.92, dmgMul: 1.05, r: 16 },
      { archetype: "Brute",      ability: "slam",   name: "Crystal Brute",   color: "#5ee0ff", hpMul: 1.42, spdMul: 0.82, dmgMul: 1.20, r: 22 },
      { archetype: "Warlock",    ability: "healer", name: "Echo Sentinel",   color: "#7f59d9", hpMul: 0.95, spdMul: 0.88, dmgMul: 0.92, r: 17 }
    ],
    theme: {
      floor: "#4a4361",
      floorAlt: "#403956",
      wall: "#2d2240",
      wallTop: "#4a3366",
      accent: "#c582ff",
      glow: "#73e8ff",
      water: "#36b8e8",
      crystal: "#b569ff"
    }
  },
  {
    id: "cinder_mines",
    name: "Cinder Mines",
    icon: "⛏️",
    title: "Molten Shaft",
    guardian: "Forge Tyrant Karg",
    wave1Kills: 6,
    wave2Kills: 9,
    bossHp: 960,
    bossDmg: 30,
    bossColor: "#ff6629",
    lore: "Scorching basalt tunnels lit by rivers of magma and iron braziers. Brave the mines and claim the tyrant's ember core.",
    enemies: [
      { archetype: "Charger",    ability: "dash",   name: "Magma Hound",   color: "#ff5a1f", hpMul: 0.98, spdMul: 1.16, dmgMul: 1.12, r: 17 },
      { archetype: "Brute",      ability: "slam",   name: "Cinder Brute",  color: "#b8341c", hpMul: 1.48, spdMul: 0.80, dmgMul: 1.24, r: 22 },
      { archetype: "Warlock",    ability: "healer", name: "Slag Warlock",  color: "#ff9c38", hpMul: 0.92, spdMul: 0.88, dmgMul: 1.00, r: 17 },
      { archetype: "Skirmisher", ability: "rapid",  name: "Iron Pickman",  color: "#806e68", hpMul: 0.96, spdMul: 1.22, dmgMul: 0.98, r: 17 }
    ],
    theme: {
      floor: "#4a3833",
      floorAlt: "#3f2f2b",
      wall: "#291c1a",
      wallTop: "#472c26",
      accent: "#ff8c42",
      glow: "#ffbb4a",
      water: "#ff5a1f",
      crystal: "#ff7733"
    }
  },
  {
    id: "skyfall_ruins",
    name: "Skyfall Ruins",
    icon: "⚡",
    title: "Tempest Spire",
    guardian: "Storm Warden Aera",
    wave1Kills: 7,
    wave2Kills: 9,
    bossHp: 1120,
    bossDmg: 34,
    bossColor: "#63c8ff",
    lore: "Shattered marble halls suspended among crackling clouds. Outmaneuver fast skirmishers and weather the Warden's lightning shockwaves.",
    enemies: [
      { archetype: "Skirmisher", ability: "rapid",  name: "Gale Skirmisher", color: "#5ec8ff", hpMul: 0.95, spdMul: 1.30, dmgMul: 1.00, r: 16 },
      { archetype: "Archer",     ability: "archer", name: "Tempest Archer",  color: "#a3e8ff", hpMul: 0.88, spdMul: 1.02, dmgMul: 1.02, r: 16 },
      { archetype: "Brute",      ability: "slam",   name: "Cloud Golem",     color: "#8fa7c2", hpMul: 1.44, spdMul: 0.85, dmgMul: 1.22, r: 22 },
      { archetype: "Mage",       ability: "ranged", name: "Storm Caller",    color: "#fff08a", hpMul: 0.86, spdMul: 0.96, dmgMul: 1.10, r: 16 }
    ],
    theme: {
      floor: "#4b596e",
      floorAlt: "#414e61",
      wall: "#263042",
      wallTop: "#526582",
      accent: "#7be8ff",
      glow: "#fff0a8",
      water: "#5ed0ff",
      crystal: "#7ee8ff"
    }
  },
  {
    id: "royal_citadel",
    name: "Royal Citadel",
    icon: "👑",
    title: "Throne of Reckoning",
    guardian: "Crownbreaker Sovereign",
    wave1Kills: 7,
    wave2Kills: 10,
    bossHp: 1320,
    bossDmg: 38,
    bossColor: "#ffd24d",
    lore: "The grand gilded courtyard where both empires' fate will be decided. Vanquish the Sovereign to end the war forever!",
    enemies: [
      { archetype: "Charger",    ability: "dash",   name: "Gilded Lancer",  color: "#f5c84c", hpMul: 1.06, spdMul: 1.18, dmgMul: 1.15, r: 18 },
      { archetype: "Skirmisher", ability: "rapid",  name: "Crimson Guard",  color: "#c92e36", hpMul: 1.00, spdMul: 1.26, dmgMul: 1.08, r: 17 },
      { archetype: "Warlock",    ability: "healer", name: "Royal Warlock",  color: "#e0b3ff", hpMul: 0.98, spdMul: 0.92, dmgMul: 1.05, r: 17 },
      { archetype: "Brute",      ability: "slam",   name: "Crown Brute",    color: "#9e7331", hpMul: 1.54, spdMul: 0.84, dmgMul: 1.28, r: 23 }
    ],
    theme: {
      floor: "#594842",
      floorAlt: "#4c3d37",
      wall: "#2e1f1c",
      wallTop: "#6e4b2c",
      accent: "#f5c84c",
      glow: "#ffe484",
      water: "#b8292f",
      crystal: "#ffd24d"
    }
  },
  {
    id: "shattered_eclipse",
    name: "Shattered Eclipse",
    nameAsh: "Shattered Eclipse",
    icon: "🌑",
    title: "The Fallen King's Echo",
    guardian: "King Vaelgor's Echo",
    guardianAsh: "King Aurelian's Echo",
    wave1Kills: 8,
    wave2Kills: 11,
    bossHp: 1650,
    bossDmg: 46,
    bossColor: "#ff3366",
    isFinale: true,
    lore: "Beyond the Royal Citadel lies the fractured eclipse where both kings fell. Vanquish your rival king's echo to restore peace and unlock Ascension!",
    enemies: [
      { archetype: "Charger",    ability: "dash",   name: "Eclipse Stalker", color: "#9b2dff", hpMul: 1.15, spdMul: 1.24, dmgMul: 1.22, r: 18 },
      { archetype: "Skirmisher", ability: "rapid",  name: "Void Blade",      color: "#ff3366", hpMul: 1.10, spdMul: 1.32, dmgMul: 1.16, r: 17 },
      { archetype: "Warlock",    ability: "healer", name: "Rift Sovereign",  color: "#ffd166", hpMul: 1.08, spdMul: 0.96, dmgMul: 1.15, r: 18 },
      { archetype: "Brute",      ability: "slam",   name: "Titan Shard",     color: "#4a1942", hpMul: 1.65, spdMul: 0.88, dmgMul: 1.36, r: 24 }
    ],
    theme: {
      floor: "#2d1f3d",
      floorAlt: "#241833",
      wall: "#140b20",
      wallTop: "#491d42",
      accent: "#ff477e",
      glow: "#ffd166",
      water: "#7b2cbf",
      crystal: "#ff3366"
    }
  }
];

const STORY_SLIDES = [
  {
    chapter: "Chapter I • The Two Kingdoms",
    title: "Dawnspire & Emberfall",
    scene: "two_kingdoms",
    text: "Long before the war, two proud civilizations shared the Shattered Reach: the Sunforged Knights beneath King Aurelian's golden Dawnspire, and the Ashbound Clan forged in King Vaelgor's volcanic Emberfall Citadel."
  },
  {
    chapter: "Chapter II • The Night of Broken Crowns",
    title: "Two Kings Fall at Once",
    scene: "kings_clash",
    text: "When a fragile truce fractured, each kingdom sent its finest strike force under cover of eclipse. On the same blood-red night, Ashbound blades slew King Aurelian—while Sunforged steel brought down King Vaelgor."
  },
  {
    chapter: "Chapter III • The Oath of Vengeance",
    title: "No Crown Left Unavenged",
    scene: "oath_fire",
    text: "Dawn broke over two kingless empires, burning with grief and fury. Each civilization vowed to avenge its fallen ruler. Now, you must march onto the Broken Bridge—and choose whose vengeance you will carry."
  }
];

const FACTIONS = {
  sunforged: {
    id: "sunforged",
    name: "Sunforged Knights",
    shortName: "Sunforged",
    championName: "Dawn Champion",
    fallenKing: "King Aurelian",
    rivalName: "Ashbound Clan",
    crest: "☀",
    primary: "#f2c14e",
    secondary: "#fff0b3",
    accent: "#ff9e2c",
    glow: "rgba(242, 193, 78, 0.45)",
    theme: "sun",
    trainer: {
      name: "Master Halden",
      title: "Sunforged Ability Trainer",
      quote: "Gold buys steel, champion, but training sharpens the light. Return to me as you grow stronger."
    },
    abilities: [
      {
        id: "solar_cleave",
        key: "Q",
        name: "Solar Cleave",
        icon: "🗡️",
        type: "cleave",
        starter: true,
        maxRank: 3,
        energy: 14,
        cd: 2.0,
        range: 105,
        desc: "Swing a blazing arc of sunlight, striking all foes in front of you.",
        ranks: [
          { level: 1, cost: 0, dmg: 26, cd: 2.0, range: 105 },
          { level: 2, cost: 40, dmg: 42, cd: 1.7, range: 120 },
          { level: 4, cost: 95, dmg: 64, cd: 1.4, range: 138 }
        ]
      },
      {
        id: "dawn_ward",
        key: "E",
        name: "Dawn Ward",
        icon: "🛡️",
        type: "ward",
        starter: true,
        maxRank: 3,
        energy: 24,
        cd: 7.0,
        desc: "Wrap yourself in radiant armor that absorbs damage and restores health.",
        ranks: [
          { level: 1, cost: 0, heal: 30, shield: 32, cd: 7.0 },
          { level: 2, cost: 45, heal: 50, shield: 52, cd: 6.0 },
          { level: 4, cost: 100, heal: 78, shield: 82, cd: 5.0 }
        ]
      },
      {
        id: "judgment_lance",
        key: "R",
        name: "Judgment Lance",
        icon: "✨",
        type: "beam",
        starter: false,
        maxRank: 3,
        energy: 26,
        cd: 4.5,
        desc: "Fire a piercing lance of sunlight that cuts through every enemy in a line.",
        ranks: [
          { level: 1, cost: 35, dmg: 44, width: 22, cd: 4.5 },
          { level: 3, cost: 75, dmg: 68, width: 28, cd: 3.8 },
          { level: 5, cost: 130, dmg: 98, width: 34, cd: 3.1 }
        ]
      },
      {
        id: "consecration",
        key: "1",
        name: "Consecration",
        icon: "🔆",
        type: "aoe_dot",
        starter: false,
        maxRank: 3,
        energy: 32,
        cd: 8.5,
        desc: "Sanctify the ground around you, searing enemies over 4 seconds.",
        ranks: [
          { level: 2, cost: 55, dmg: 14, radius: 118, cd: 8.5 },
          { level: 3, cost: 90, dmg: 22, radius: 136, cd: 7.5 },
          { level: 5, cost: 140, dmg: 32, radius: 156, cd: 6.5 }
        ]
      },
      {
        id: "aegis_charge",
        key: "2",
        name: "Aegis Charge",
        icon: "⚡",
        type: "dash",
        starter: false,
        maxRank: 3,
        energy: 22,
        cd: 6.0,
        desc: "Dash toward your cursor, slamming enemies aside and dealing radiant damage.",
        ranks: [
          { level: 2, cost: 65, dmg: 38, dist: 190, cd: 6.0 },
          { level: 4, cost: 110, dmg: 60, dist: 220, cd: 5.0 },
          { level: 5, cost: 155, dmg: 85, dist: 245, cd: 4.2 }
        ]
      },
      {
        id: "dawnspire_wrath",
        key: "3",
        name: "Dawnspire Wrath",
        icon: "☀️",
        type: "meteor",
        starter: false,
        maxRank: 2,
        energy: 44,
        cd: 12.0,
        desc: "Call down a colossal star of golden light at your cursor for massive area damage.",
        ranks: [
          { level: 3, cost: 115, dmg: 115, radius: 145, cd: 12.0 },
          { level: 5, cost: 185, dmg: 180, radius: 175, cd: 9.5 }
        ]
      },
      {
        id: "radiant_nova",
        key: "4",
        name: "Radiant Nova",
        icon: "🌟",
        type: "nova",
        starter: false,
        maxRank: 3,
        energy: 28,
        cd: 6.5,
        desc: "Burst outward in a ring of blinding light that knocks enemies back and heals you.",
        ranks: [
          { level: 1, cost: 40, dmg: 38, radius: 130, heal: 22, cd: 6.5 },
          { level: 3, cost: 85, dmg: 60, radius: 150, heal: 34, cd: 5.5 },
          { level: 5, cost: 140, dmg: 88, radius: 170, heal: 50, cd: 4.5 }
        ]
      },
      {
        id: "sunburst_chain",
        key: "5",
        name: "Sunburst Chain",
        icon: "🔗",
        type: "chain",
        starter: false,
        maxRank: 3,
        energy: 26,
        cd: 5.5,
        desc: "Arc golden lightning between up to 4 nearby enemies at once.",
        ranks: [
          { level: 2, cost: 60, dmg: 42, targets: 4, cd: 5.5 },
          { level: 4, cost: 105, dmg: 66, targets: 5, cd: 4.6 },
          { level: 5, cost: 150, dmg: 94, targets: 6, cd: 3.9 }
        ]
      },
      {
        id: "solar_frenzy",
        key: "6",
        name: "Solar Ascendance",
        icon: "👼",
        type: "buff_frenzy",
        starter: false,
        maxRank: 2,
        energy: 30,
        cd: 13.0,
        desc: "Ascend in golden light for 7s: +40% Attack & Move Speed, +30% Damage, and instant shield.",
        ranks: [
          { level: 2, cost: 70, shield: 45, duration: 7, cd: 13.0 },
          { level: 4, cost: 135, shield: 80, duration: 9, cd: 11.0 }
        ]
      },
      {
        id: "divine_smite",
        key: "7",
        name: "Heaven's Barrage",
        icon: "🌠",
        type: "meteor_rain",
        starter: false,
        maxRank: 2,
        energy: 48,
        cd: 14.0,
        desc: "Rain 5 pillars of sacred sunlight across the battlefield around your cursor.",
        ranks: [
          { level: 3, cost: 125, dmg: 68, radius: 92, count: 5, cd: 14.0 },
          { level: 5, cost: 195, dmg: 102, radius: 106, count: 6, cd: 11.5 }
        ]
      }
    ],
    stages: [
      {
        isVillage: true,
        name: "Dawnwatch Haven",
        questTitle: "SURVIVOR • Prepare for Vengeance",
        questDesc: "You lived. King Aurelian made sure of that. Loot the chest, visit Master Halden, test your blade, then step into the War-Gate.",
        elderName: "Elder Rowan",
        elderQuote: "Dawnwatch stands because King Aurelian bought us one last dawn. Take the chest gold, train with Master Halden, and march east when you are ready!",
        goalKills: 0,
        ground: "#4f7041",
        groundAlt: "#466539",
        accent: "#e8c468"
      },
      {
        name: "Stage 1: Dawnspire Outpost",
        questTitle: "Answer the Call & Clear the Scouts",
        questDesc: "Train with Master Halden and defeat 5 Ashbound Raiders.",
        goalKills: 5,
        ground: "#4f6842",
        groundAlt: "#455c39",
        accent: "#d9b355",
        enemyLabel: "Ashbound Raider",
        enemyColor: "#c8462c"
      },
      {
        name: "Stage 2: The Ashen Pass",
        questTitle: "Break the Enemy Line",
        questDesc: "Defeat 8 Ashbound Warriors to reach Emberfall Citadel.",
        goalKills: 8,
        ground: "#57483f",
        groundAlt: "#4a3d35",
        accent: "#d47d3a",
        enemyLabel: "Ashbound Brute",
        enemyColor: "#a8321e"
      },
      {
        name: "Stage 3: Emberfall Citadel",
        questTitle: "Avenge King Aurelian",
        questDesc: "Defeat General Malkor, killer of King Aurelian!",
        goalKills: 0,
        boss: {
          name: "General Malkor",
          title: "Slayer of King Aurelian",
          hp: 680,
          speed: 112,
          dmg: 22,
          color: "#ff552b"
        },
        ground: "#3b2c2a",
        groundAlt: "#2e211f",
        accent: "#ff6633",
        enemyLabel: "Ember Guard",
        enemyColor: "#cc3d22"
      }
    ]
  },

  ashbound: {
    id: "ashbound",
    name: "Ashbound Clan",
    shortName: "Ashbound",
    championName: "Ember Warlord",
    fallenKing: "King Vaelgor",
    rivalName: "Sunforged Knights",
    crest: "🔥",
    primary: "#f05a32",
    secondary: "#ffbc8c",
    accent: "#ffb347",
    glow: "rgba(240, 90, 50, 0.45)",
    theme: "ash",
    trainer: {
      name: "Warden Korr",
      title: "Ashbound Ability Trainer",
      quote: "The sun took our king. Bring me coin from their fallen and I will teach you fire."
    },
    abilities: [
      {
        id: "cinder_slash",
        key: "Q",
        name: "Cinder Slash",
        icon: "🪓",
        type: "cleave",
        starter: true,
        maxRank: 3,
        energy: 14,
        cd: 1.9,
        range: 108,
        desc: "Carve through enemies with an obsidian blade wreathed in roaring fire.",
        ranks: [
          { level: 1, cost: 0, dmg: 29, cd: 1.9, range: 108 },
          { level: 2, cost: 40, dmg: 46, cd: 1.6, range: 124 },
          { level: 4, cost: 95, dmg: 70, cd: 1.3, range: 140 }
        ]
      },
      {
        id: "magma_pulse",
        key: "E",
        name: "Magma Pulse",
        icon: "💥",
        type: "nova",
        starter: true,
        maxRank: 3,
        energy: 22,
        cd: 5.5,
        desc: "Release a volcanic shockwave that knocks back and burns nearby foes.",
        ranks: [
          { level: 1, cost: 0, dmg: 30, radius: 115, heal: 14, cd: 5.5 },
          { level: 2, cost: 45, dmg: 48, radius: 132, heal: 22, cd: 4.7 },
          { level: 4, cost: 100, dmg: 72, radius: 150, heal: 34, cd: 4.0 }
        ]
      },
      {
        id: "ember_bolt",
        key: "R",
        name: "Ember Bolt",
        icon: "🔥",
        type: "projectile",
        starter: false,
        maxRank: 3,
        energy: 24,
        cd: 3.6,
        desc: "Hurl a blazing magma orb that explodes on impact.",
        ranks: [
          { level: 1, cost: 35, dmg: 46, radius: 66, cd: 3.6 },
          { level: 3, cost: 75, dmg: 72, radius: 80, cd: 3.0 },
          { level: 5, cost: 130, dmg: 104, radius: 96, cd: 2.5 }
        ]
      },
      {
        id: "flame_totem",
        key: "1",
        name: "Flame Totem",
        icon: "🗿",
        type: "totem",
        starter: false,
        maxRank: 3,
        energy: 32,
        cd: 9.0,
        desc: "Summon an obsidian totem that blasts nearby enemies with firebolts for 8s.",
        ranks: [
          { level: 2, cost: 55, dmg: 20, duration: 8, cd: 9.0 },
          { level: 3, cost: 90, dmg: 32, duration: 9, cd: 8.0 },
          { level: 5, cost: 140, dmg: 46, duration: 10, cd: 7.0 }
        ]
      },
      {
        id: "obsidian_leap",
        key: "2",
        name: "Obsidian Leap",
        icon: "🌋",
        type: "dash",
        starter: false,
        maxRank: 3,
        energy: 24,
        cd: 6.0,
        desc: "Vault forward and slam the earth, scorching every foe in your path.",
        ranks: [
          { level: 2, cost: 65, dmg: 44, dist: 195, cd: 6.0 },
          { level: 4, cost: 110, dmg: 68, dist: 225, cd: 5.0 },
          { level: 5, cost: 155, dmg: 94, dist: 250, cd: 4.2 }
        ]
      },
      {
        id: "cataclysm",
        key: "3",
        name: "Cataclysm",
        icon: "☄️",
        type: "meteor",
        starter: false,
        maxRank: 2,
        energy: 44,
        cd: 11.5,
        desc: "Erupt a molten crater at your cursor, obliterating rival forces.",
        ranks: [
          { level: 3, cost: 115, dmg: 125, radius: 150, cd: 11.5 },
          { level: 5, cost: 185, dmg: 195, radius: 180, cd: 9.0 }
        ]
      },
      {
        id: "inferno_wave",
        key: "4",
        name: "Inferno Wave",
        icon: "🌊",
        type: "beam",
        starter: false,
        maxRank: 3,
        energy: 28,
        cd: 5.0,
        desc: "Blast a roaring torrent of magma forward, scorching every foe in its line.",
        ranks: [
          { level: 1, cost: 40, dmg: 46, width: 30, cd: 5.0 },
          { level: 3, cost: 85, dmg: 74, width: 38, cd: 4.2 },
          { level: 5, cost: 140, dmg: 108, width: 46, cd: 3.4 }
        ]
      },
      {
        id: "searing_chains",
        key: "5",
        name: "Searing Chains",
        icon: "⛓️",
        type: "chain",
        starter: false,
        maxRank: 3,
        energy: 26,
        cd: 5.5,
        desc: "Whip fiery chains through up to 4 nearby enemies at once.",
        ranks: [
          { level: 2, cost: 60, dmg: 45, targets: 4, cd: 5.5 },
          { level: 4, cost: 105, dmg: 70, targets: 5, cd: 4.6 },
          { level: 5, cost: 150, dmg: 98, targets: 6, cd: 3.9 }
        ]
      },
      {
        id: "blood_frenzy",
        key: "6",
        name: "Blood Frenzy",
        icon: "😡",
        type: "buff_frenzy",
        starter: false,
        maxRank: 2,
        energy: 30,
        cd: 12.5,
        desc: "Ignite your rage for 7s: +40% Attack & Move Speed, +30% Damage, and instant shield.",
        ranks: [
          { level: 2, cost: 70, shield: 45, duration: 7, cd: 12.5 },
          { level: 4, cost: 135, shield: 80, duration: 9, cd: 10.5 }
        ]
      },
      {
        id: "meteor_shower",
        key: "7",
        name: "Meteor Shower",
        icon: "🔥",
        type: "meteor_rain",
        starter: false,
        maxRank: 2,
        energy: 48,
        cd: 13.5,
        desc: "Call down 5 volcanic meteors raining around your cursor.",
        ranks: [
          { level: 3, cost: 125, dmg: 74, radius: 96, count: 5, cd: 13.5 },
          { level: 5, cost: 195, dmg: 112, radius: 112, count: 6, cd: 11.0 }
        ]
      }
    ],
    stages: [
      {
        isVillage: true,
        name: "Emberbrook Refuge",
        questTitle: "SURVIVOR • Prepare for Vengeance",
        questDesc: "You lived. King Vaelgor made sure of that. Loot the chest, visit Warden Korr, test your blade, then step into the War-Gate.",
        elderName: "Elder Ashra",
        elderQuote: "Emberbrook endures by King Vaelgor's sacrifice. Take the gold from the chest, learn Warden Korr's fire, and enter the War-Gate to avenge him!",
        goalKills: 0,
        ground: "#3b3438",
        groundAlt: "#322c30",
        accent: "#ff7e47"
      },
      {
        name: "Stage 1: Emberfall Camp",
        questTitle: "Prepare for Vengeance",
        questDesc: "Train with Warden Korr and defeat 5 Sunforged Scouts.",
        goalKills: 5,
        ground: "#483631",
        groundAlt: "#3b2c27",
        accent: "#ff6b3d",
        enemyLabel: "Sunforged Scout",
        enemyColor: "#d9a938"
      },
      {
        name: "Stage 2: Sunlit Causeway",
        questTitle: "Burn Through the Vanguard",
        questDesc: "Defeat 8 Sunforged Knights guarding the Dawnspire.",
        goalKills: 8,
        ground: "#575542",
        groundAlt: "#484737",
        accent: "#e5c158",
        enemyLabel: "Sunforged Knight",
        enemyColor: "#e6b83e"
      },
      {
        name: "Stage 3: Dawnspire Sanctum",
        questTitle: "Avenge King Vaelgor",
        questDesc: "Defeat Commander Seraphis, slayer of King Vaelgor!",
        goalKills: 0,
        boss: {
          name: "Commander Seraphis",
          title: "Slayer of King Vaelgor",
          hp: 680,
          speed: 118,
          dmg: 22,
          color: "#ffd059"
        },
        ground: "#4e4738",
        groundAlt: "#3f392d",
        accent: "#ffe07a",
        enemyLabel: "Dawn Guard",
        enemyColor: "#e8be4a"
      }
    ]
  }
};

// Expand both factions to 25 unique abilities (5 per Level Tier 1–5, escalating gold costs!)
(function expandAbilityTiers() {
  const EXTRA = {
    sunforged: [
      // Level 3 (5 new expensive abilities)
      { id: "sun_halo",       key: "L3", tier: 3, icon: "😇", name: "Halo of Dawn",       type: "ward",        energy: 28, cd: 8,  desc: "Restore a large burst of Health & summon a golden barrier.", ranks: [{ levelReq: 3, cost: 280, heal: 58, shield: 68, cd: 8 },  { levelReq: 4, cost: 480, heal: 92, shield: 105, cd: 7 }] },
      { id: "sun_spear",      key: "L3", tier: 3, icon: "🔱", name: "Golden Spear",       type: "projectile",  energy: 24, cd: 3.5, desc: "Hurl a piercing spear of sunlight that explodes on impact.", ranks: [{ levelReq: 3, cost: 310, dmg: 68, radius: 75, cd: 3.5 }, { levelReq: 4, cost: 520, dmg: 102, radius: 92, cd: 3.0 }] },
      { id: "sun_arc",        key: "L3", tier: 3, icon: "🌙", name: "Crescent Flare", type: "cleave",     energy: 22, cd: 3.0, desc: "Wide sweeping blade of solar radiance.", ranks: [{ levelReq: 3, cost: 340, dmg: 76, range: 118, cd: 3.0 }, { levelReq: 4, cost: 560, dmg: 112, range: 132, cd: 2.6 }] },
      { id: "sun_flare_ring", key: "L3", tier: 3, icon: "💫", name: "Solar Pulse",        type: "nova",        energy: 30, cd: 5.5, desc: "Shockwave of light blasting foes outward.", ranks: [{ levelReq: 3, cost: 370, dmg: 82, radius: 135, heal: 18, cd: 5.5 }, { levelReq: 4, cost: 600, dmg: 118, radius: 155, heal: 28, cd: 4.8 }] },
      { id: "sun_beacon",     key: "L3", tier: 3, icon: "🕯️", name: "Radiant Beacon",     type: "totem",       energy: 32, cd: 9,   desc: "Plant a holy beacon that blasts nearby enemies.", ranks: [{ levelReq: 3, cost: 420, dmg: 34, duration: 8, cd: 9 }, { levelReq: 4, cost: 640, dmg: 52, duration: 10, cd: 8 }] },
      // Level 4 (5 new expensive abilities)
      { id: "sun_lance2",     key: "L4", tier: 4, icon: "🌠", name: "Heavenly Lance",     type: "beam",        energy: 34, cd: 5.5, desc: "Wide blinding beam of pure starlight.", ranks: [{ levelReq: 4, cost: 500, dmg: 118, width: 42, cd: 5.5 }, { levelReq: 5, cost: 760, dmg: 162, width: 52, cd: 4.8 }] },
      { id: "sun_vortex",     key: "L4", tier: 4, icon: "🌻", name: "Consecrated Ground", type: "aoe_dot",     energy: 32, cd: 7.5, desc: "Ignite a blazing sanctuary beneath your feet.", ranks: [{ levelReq: 4, cost: 550, dmg: 38, radius: 140, cd: 7.5 }, { levelReq: 5, cost: 820, dmg: 58, radius: 165, cd: 6.5 }] },
      { id: "sun_glide",      key: "L4", tier: 4, icon: "🕊️", name: "Winged Charge",      type: "dash",        energy: 26, cd: 4.5, desc: "Soar forward in golden light, striking enemies.", ranks: [{ levelReq: 4, cost: 600, dmg: 96, dist: 230, cd: 4.5 }, { levelReq: 5, cost: 860, dmg: 140, dist: 260, cd: 4.0 }] },
      { id: "sun_chain2",     key: "L4", tier: 4, icon: "✨", name: "Judgement Arcs",     type: "chain",       energy: 35, cd: 6.5, desc: "Chain golden lightning across up to 6 enemies.", ranks: [{ levelReq: 4, cost: 660, dmg: 92, targets: 6, cd: 6.5 }, { levelReq: 5, cost: 920, dmg: 132, targets: 7, cd: 5.8 }] },
      { id: "sun_zeal",       key: "L4", tier: 4, icon: "👑", name: "Royal Zeal",         type: "buff_frenzy", energy: 36, cd: 12,  desc: "Channel Aurelian's spirit for massive speed & power.", ranks: [{ levelReq: 4, cost: 720, duration: 8, shield: 85, cd: 12 }, { levelReq: 5, cost: 980, duration: 10, shield: 125, cd: 10 }] },
      // Level 5 (5 ultimate expensive abilities)
      { id: "sun_supernova",  key: "L5", tier: 5, icon: "☀️", name: "Dawn Supernova",     type: "meteor",      energy: 40, cd: 8.5, desc: "Call down a miniature sun onto your cursor.", ranks: [{ levelReq: 5, cost: 850, dmg: 185, radius: 145, cd: 8.5 }, { levelReq: 6, cost: 1200, dmg: 250, radius: 170, cd: 7.2 }] },
      { id: "sun_rain",       key: "L5", tier: 5, icon: "🌟", name: "Starfall Decree",    type: "meteor_rain", energy: 46, cd: 11,  desc: "Rain 7 blazing solar comets across the arena.", ranks: [{ levelReq: 5, cost: 940, dmg: 115, count: 7, radius: 85, cd: 11 }, { levelReq: 6, cost: 1300, dmg: 158, count: 9, radius: 95, cd: 9.5 }] },
      { id: "sun_aegis_ult",  key: "L5", tier: 5, icon: "🛡️", name: "Aegis of Dawnspire", type: "ward",        energy: 36, cd: 10,  desc: "Massive divine heal and nearly unbreakable ward.", ranks: [{ levelReq: 5, cost: 1020, heal: 140, shield: 165, cd: 10 }, { levelReq: 6, cost: 1400, heal: 210, shield: 230, cd: 9 }] },
      { id: "sun_tempest",    key: "L5", tier: 5, icon: "⚡", name: "Solar Tempest",      type: "nova",        energy: 42, cd: 7.5, desc: "Colossal blast that heals & obliterates waves.", ranks: [{ levelReq: 5, cost: 1100, dmg: 175, radius: 195, heal: 42, cd: 7.5 }, { levelReq: 6, cost: 1480, dmg: 240, radius: 225, heal: 65, cd: 6.5 }] },
      { id: "sun_decree",     key: "L5", tier: 5, icon: "⚔️", name: "King's Verdict",     type: "beam",        energy: 44, cd: 7.0, desc: "Sunforged ultimate beam scorching everything ahead.", ranks: [{ levelReq: 5, cost: 1200, dmg: 220, width: 64, cd: 7.0 }, { levelReq: 6, cost: 1600, dmg: 300, width: 76, cd: 6.0 }] }
    ],
    ashbound: [
      // Level 3 (5 new expensive abilities)
      { id: "ash_shell",      key: "L3", tier: 3, icon: "🪨", name: "Obsidian Shell",     type: "ward",        energy: 28, cd: 8,   desc: "Harden your armor with molten obsidian plating.", ranks: [{ levelReq: 3, cost: 280, heal: 54, shield: 74, cd: 8 },  { levelReq: 4, cost: 480, heal: 88, shield: 115, cd: 7 }] },
      { id: "ash_lance",      key: "L3", tier: 3, icon: "🔥", name: "Cinder Javelin",     type: "projectile",  energy: 24, cd: 3.5, desc: "Launch a blazing magma javelin that detonates.", ranks: [{ levelReq: 3, cost: 310, dmg: 74, radius: 80, cd: 3.5 }, { levelReq: 4, cost: 520, dmg: 110, radius: 95, cd: 3.0 }] },
      { id: "ash_reap",       key: "L3", tier: 3, icon: "🪓", name: "Ember Cleaver",      type: "cleave",      energy: 22, cd: 3.0, desc: "Brutal sweeping axe arc dripping with lava.", ranks: [{ levelReq: 3, cost: 340, dmg: 84, range: 120, cd: 3.0 }, { levelReq: 4, cost: 560, dmg: 122, range: 135, cd: 2.6 }] },
      { id: "ash_quake",      key: "L3", tier: 3, icon: "🌋", name: "Magma Tremor",       type: "nova",        energy: 30, cd: 5.5, desc: "Crack the earth beneath enemies for heavy damage.", ranks: [{ levelReq: 3, cost: 370, dmg: 88, radius: 138, heal: 14, cd: 5.5 }, { levelReq: 4, cost: 600, dmg: 128, radius: 158, heal: 22, cd: 4.8 }] },
      { id: "ash_pyre",       key: "L3", tier: 3, icon: "🕯️", name: "Ashbound Pyre",      type: "totem",       energy: 32, cd: 9,   desc: "Summon a roaring forge totem firing embers.", ranks: [{ levelReq: 3, cost: 420, dmg: 38, duration: 8, cd: 9 }, { levelReq: 4, cost: 640, dmg: 56, duration: 10, cd: 8 }] },
      // Level 4 (5 new expensive abilities)
      { id: "ash_ray",        key: "L4", tier: 4, icon: "💥", name: "Hellfire Ray",       type: "beam",        energy: 34, cd: 5.5, desc: "Seering beam of volcanic plasma.", ranks: [{ levelReq: 4, cost: 500, dmg: 126, width: 44, cd: 5.5 }, { levelReq: 5, cost: 760, dmg: 174, width: 54, cd: 4.8 }] },
      { id: "ash_pool",       key: "L4", tier: 4, icon: "♨️", name: "Lava Fissure",       type: "aoe_dot",     energy: 32, cd: 7.5, desc: "Turn the ground beneath you into boiling magma.", ranks: [{ levelReq: 4, cost: 550, dmg: 42, radius: 145, cd: 7.5 }, { levelReq: 5, cost: 820, dmg: 64, radius: 170, cd: 6.5 }] },
      { id: "ash_slam",       key: "L4", tier: 4, icon: "☄️", name: "Meteor Rush",        type: "dash",        energy: 26, cd: 4.5, desc: "Blast forward like a burning comet.", ranks: [{ levelReq: 4, cost: 600, dmg: 104, dist: 235, cd: 4.5 }, { levelReq: 5, cost: 860, dmg: 150, dist: 265, cd: 4.0 }] },
      { id: "ash_whip",       key: "L4", tier: 4, icon: "⛓️", name: "Infernal Chains",    type: "chain",       energy: 35, cd: 6.5, desc: "Scorching chains lash up to 6 nearby foes.", ranks: [{ levelReq: 4, cost: 660, dmg: 98, targets: 6, cd: 6.5 }, { levelReq: 5, cost: 920, dmg: 142, targets: 7, cd: 5.8 }] },
      { id: "ash_rage",       key: "L4", tier: 4, icon: "👹", name: "Vaelgor's Fury",     type: "buff_frenzy", energy: 36, cd: 12,  desc: "Ignite your blood for terrifying speed & damage.", ranks: [{ levelReq: 4, cost: 720, duration: 8, shield: 90, cd: 12 }, { levelReq: 5, cost: 980, duration: 10, shield: 130, cd: 10 }] },
      // Level 5 (5 ultimate expensive abilities)
      { id: "ash_eruption",   key: "L5", tier: 5, icon: "🌋", name: "Core Eruption",      type: "meteor",      energy: 40, cd: 8.5, desc: "Detonate the crust beneath your cursor.", ranks: [{ levelReq: 5, cost: 850, dmg: 198, radius: 150, cd: 8.5 }, { levelReq: 6, cost: 1200, dmg: 265, radius: 175, cd: 7.2 }] },
      { id: "ash_apoc",       key: "L5", tier: 5, icon: "☄️", name: "Emberfall Barrage",  type: "meteor_rain", energy: 46, cd: 11,  desc: "Rain 7 volcanic boulders across the arena.", ranks: [{ levelReq: 5, cost: 940, dmg: 124, count: 7, radius: 88, cd: 11 }, { levelReq: 6, cost: 1300, dmg: 168, count: 9, radius: 98, cd: 9.5 }] },
      { id: "ash_citadel",    key: "L5", tier: 5, icon: "🛡️", name: "Molten Bastion",     type: "ward",        energy: 36, cd: 10,  desc: "Colossal magma shield and rapid regeneration.", ranks: [{ levelReq: 5, cost: 1020, heal: 135, shield: 180, cd: 10 }, { levelReq: 6, cost: 1400, heal: 205, shield: 245, cd: 9 }] },
      { id: "ash_nova_ult",   key: "L5", tier: 5, icon: "💥", name: "Brimstone Blast",    type: "nova",        energy: 42, cd: 7.5, desc: "Earth-shattering explosion around your hero.", ranks: [{ levelReq: 5, cost: 1100, dmg: 190, radius: 200, heal: 36, cd: 7.5 }, { levelReq: 6, cost: 1480, dmg: 258, radius: 230, heal: 58, cd: 6.5 }] },
      { id: "ash_verdict",    key: "L5", tier: 5, icon: "🔥", name: "Ash King's Wrath",   type: "beam",        energy: 44, cd: 7.0, desc: "Unleash a colossal wall of volcanic fire.", ranks: [{ levelReq: 5, cost: 1200, dmg: 236, width: 68, cd: 7.0 }, { levelReq: 6, cost: 1600, dmg: 320, width: 80, cd: 6.0 }] }
    ]
  };
  for (const fId of ["sunforged", "ashbound"]) {
    const f = FACTIONS[fId];
    if (!f || !Array.isArray(f.abilities)) continue;
    f.abilities.forEach((a, i) => { a.tier = i < 5 ? 1 : 2; });
    EXTRA[fId].forEach((a) => {
      a.maxRank = a.ranks.length;
      a.ranks.forEach((rk) => {
        if (typeof rk.level !== "number") rk.level = rk.levelReq || a.tier || 1;
      });
      f.abilities.push(a);
    });
  }
})();

// Collectible Loot Gear (Common / Rare / Epic — Weapons, Armor & Relics)
const LOOT_ITEMS = [
  { id: "w_rusty",   slot: "weapon", rarity: "common", name: "Soldier's Blade",      icon: "🗡️", dmg: 4,  hp: 0,  spd: 0,  crit: 0.02 },
  { id: "w_prism",   slot: "weapon", rarity: "rare",   name: "Prism Edge",           icon: "💎", dmg: 9,  hp: 0,  spd: 8,  crit: 0.06 },
  { id: "w_cinder",  slot: "weapon", rarity: "rare",   name: "Cinder Cleaver",       icon: "🪓", dmg: 12, hp: 0,  spd: 0,  crit: 0.05 },
  { id: "w_eclipse", slot: "weapon", rarity: "epic",   name: "Eclipse Sovereign",    icon: "⚔️", dmg: 20, hp: 15, spd: 12, crit: 0.10 },
  { id: "a_leather", slot: "armor",  rarity: "common", name: "Scout Brigandine",     icon: "🦺", dmg: 0,  hp: 20, spd: 6,  crit: 0 },
  { id: "a_amethyst",slot: "armor",  rarity: "rare",   name: "Crystalplate Cuirass", icon: "🛡️", dmg: 0,  hp: 45, spd: 0,  crit: 0.02 },
  { id: "a_molten",  slot: "armor",  rarity: "rare",   name: "Magmaforged Plate",    icon: "🧱", dmg: 3,  hp: 55, spd: 0,  crit: 0 },
  { id: "a_royal",   slot: "armor",  rarity: "epic",   name: "Aegis of Two Crowns",  icon: "👑", dmg: 6,  hp: 90, spd: 10, crit: 0.04 },
  { id: "r_feather", slot: "relic",  rarity: "common", name: "Windborne Feather",    icon: "🪶", dmg: 0,  hp: 0,  spd: 18, crit: 0.03 },
  { id: "r_shard",   slot: "relic",  rarity: "rare",   name: "Echoing Prism Shard",  icon: "🔮", dmg: 5,  hp: 15, spd: 12, crit: 0.07 },
  { id: "r_ember",   slot: "relic",  rarity: "rare",   name: "Heart of Emberfall",   icon: "🔥", dmg: 8,  hp: 25, spd: 0,  crit: 0.05 },
  { id: "r_crown",   slot: "relic",  rarity: "epic",   name: "Riftcore Signet",      icon: "💍", dmg: 12, hp: 40, spd: 18, crit: 0.10 },
  { id: "w_mythic",  slot: "weapon", rarity: "mythic", name: "Eclipse Greatsword",   icon: "🌑", dmg: 42, hp: 40, spd: 12, crit: 0.14 },
  { id: "a_mythic",  slot: "armor",  rarity: "mythic", name: "Aegis of Peace",       icon: "🛡️", dmg: 16, hp: 220, spd: 10, crit: 0.08 },
  { id: "r_mythic",  slot: "relic",  rarity: "mythic", name: "Crown of Peace",       icon: "👑", dmg: 26, hp: 140, spd: 18, crit: 0.16 }
];

// Achievements & Trophy Milestones
const ACHIEVEMENTS = [
  { id: "first_blood",  icon: "⚔️", name: "First Blood",      desc: "Defeat your first enemy in battle.", reward: 25 },
  { id: "crate_smash",  icon: "📦", name: "Loot Breaker",     desc: "Smash a wooden supply crate.", reward: 20 },
  { id: "bounty_done",  icon: "📜", name: "Bounty Hunter",    desc: "Complete a Scout bounty.", reward: 40 },
  { id: "slime_stomp",  icon: "🟢", name: "Slime Stomper",    desc: "Stomp 3 slime enemies in 2D Parkour.", reward: 35 },
  { id: "daily_claim",  icon: "🎁", name: "Daily Tribute",    desc: "Open the village Daily Login Chest.", reward: 30 },
  { id: "wish_maker",   icon: "⛲", name: "Wish Maker",       desc: "Toss a coin into the Wishing Fountain.", reward: 25 },
  { id: "loot_hunter",  icon: "🎒", name: "Treasure Seeker",  desc: "Collect your first gear loot drop.", reward: 35 },
  { id: "first_boss",   icon: "🏆", name: "Guardian Slayer",  desc: "Defeat any dungeon Boss Guardian.", reward: 75 },
  { id: "raid_clear",   icon: "🔥", name: "Rift Raider",      desc: "Clear a Boss in Rift Raids Boss Rush.", reward: 100 },
  { id: "citadel_win",  icon: "👑", name: "Crownbreaker",     desc: "Conquer all 5 Expeditions (Royal Citadel).", reward: 250 },
  { id: "eclipse_win",  icon: "🌑", name: "Peacebringer",     desc: "Defeat the Fallen King's Echo in Shattered Eclipse.", reward: 400 }
];
