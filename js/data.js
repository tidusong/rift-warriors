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
