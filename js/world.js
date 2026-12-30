// World rendering, props, Trainer NPC, and illustrated story intro panels

const WorldArt = (() => {
  function drawStorySlide(canvas, scene) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (scene === "two_kingdoms") {
      // Split sky: golden left, volcanic right
      const gradL = ctx.createLinearGradient(0, 0, w * 0.55, h);
      gradL.addColorStop(0, "#3b2e16");
      gradL.addColorStop(0.55, "#b3812d");
      gradL.addColorStop(1, "#f2d27a");
      ctx.fillStyle = gradL;
      ctx.fillRect(0, 0, w / 2, h);

      const gradR = ctx.createLinearGradient(w * 0.45, 0, w, h);
      gradR.addColorStop(0, "#1c0e0c");
      gradR.addColorStop(0.55, "#6e2112");
      gradR.addColorStop(1, "#d44b24");
      ctx.fillStyle = gradR;
      ctx.fillRect(w / 2, 0, w / 2, h);

      // Sun & volcano moon
      ctx.beginPath();
      ctx.arc(170, 95, 48, 0, Math.PI * 2);
      ctx.fillStyle = "#fff1b8";
      ctx.shadowColor = "#ffe28a";
      ctx.shadowBlur = 35;
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.arc(w - 170, 95, 44, 0, Math.PI * 2);
      ctx.fillStyle = "#ff8552";
      ctx.shadowColor = "#ff4e22";
      ctx.shadowBlur = 35;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Dawnspire silhouette
      ctx.fillStyle = "#2b1f0d";
      ctx.fillRect(70, 175, 190, 145);
      ctx.beginPath();
      ctx.moveTo(115, 175); ctx.lineTo(165, 58); ctx.lineTo(215, 175); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd875";
      ctx.fillRect(156, 120, 18, 45);
      ctx.fillRect(96, 215, 18, 36);
      ctx.fillRect(216, 215, 18, 36);

      // Emberfall silhouette
      ctx.fillStyle = "#170c0a";
      ctx.beginPath();
      ctx.moveTo(w - 310, h);
      ctx.lineTo(w - 190, 125);
      ctx.lineTo(w - 140, 125);
      ctx.lineTo(w - 40, h);
      ctx.closePath();
      ctx.fill();
      // Lava cracks
      ctx.strokeStyle = "#ff7838";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w - 165, 130); ctx.lineTo(w - 180, 210); ctx.lineTo(w - 155, 290);
      ctx.stroke();

      // Divider seam
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();

      // Labels
      ctx.font = "bold 16px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff4cf";
      ctx.fillText("King Aurelian • Sunforged Knights", w * 0.25, h - 18);
      ctx.fillStyle = "#ffd2bd";
      ctx.fillText("King Vaelgor • Ashbound Clan", w * 0.75, h - 18);
    } else if (scene === "kings_clash") {
      // Crimson eclipse
      const bg = ctx.createRadialGradient(w / 2, 110, 30, w / 2, 160, 480);
      bg.addColorStop(0, "#7a1d1d");
      bg.addColorStop(0.5, "#2b0d12");
      bg.addColorStop(1, "#0b070a");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Eclipse ring
      ctx.beginPath();
      ctx.arc(w / 2, 100, 56, 0, Math.PI * 2);
      ctx.fillStyle = "#120608";
      ctx.fill();
      ctx.strokeStyle = "#ff5c42";
      ctx.lineWidth = 6;
      ctx.stroke();

      // Crossed shattered crowns
      ctx.save();
      ctx.translate(w / 2 - 120, 200);
      ctx.rotate(-0.22);
      drawCrown(ctx, "#f4c85b", true);
      ctx.restore();

      ctx.save();
      ctx.translate(w / 2 + 120, 200);
      ctx.rotate(0.22);
      drawCrown(ctx, "#ff6238", true);
      ctx.restore();

      // Crossed blades
      ctx.strokeStyle = "#e6e0d5";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 170, 285); ctx.lineTo(w / 2 + 170, 120);
      ctx.moveTo(w / 2 + 170, 285); ctx.lineTo(w / 2 - 170, 120);
      ctx.stroke();

      // Sparks
      for (let i = 0; i < 36; i++) {
        const px = w / 2 + Math.sin(i * 1.9) * (60 + (i % 6) * 28);
        const py = 180 + Math.cos(i * 2.3) * 90;
        ctx.fillStyle = i % 2 === 0 ? "#ffd970" : "#ff6b3d";
        ctx.beginPath();
        ctx.arc(px, py, 2 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = "bold 17px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffded6";
      ctx.fillText("Both kings fell on the same eclipse night.", w / 2, h - 18);
    } else {
      // Oath of vengeance
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#1c1322");
      bg.addColorStop(0.55, "#421e1b");
      bg.addColorStop(1, "#120c10");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Broken stone bridge
      ctx.fillStyle = "#2b2429";
      ctx.fillRect(0, 225, 360, 95);
      ctx.fillRect(w - 360, 225, 360, 95);
      // Glowing rift
      const rift = ctx.createLinearGradient(360, 220, w - 360, 320);
      rift.addColorStop(0, "rgba(242,193,78,0.65)");
      rift.addColorStop(0.5, "rgba(255,255,255,0.25)");
      rift.addColorStop(1, "rgba(240,90,50,0.65)");
      ctx.fillStyle = rift;
      ctx.fillRect(360, 228, w - 720, 92);

      // Banners on each side
      drawStoryBanner(ctx, 210, 120, "#f2c14e", "☀");
      drawStoryBanner(ctx, w - 210, 120, "#f05a32", "🔥");

      ctx.font = "bold 18px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffe6a8";
      ctx.fillText("The war of vengeance begins on the Broken Bridge.", w / 2, h - 22);
    }
  }

  function drawCrown(ctx, color, cracked) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-48, 22);
    ctx.lineTo(-56, -24);
    ctx.lineTo(-22, 0);
    ctx.lineTo(0, -34);
    ctx.lineTo(22, 0);
    ctx.lineTo(56, -24);
    ctx.lineTo(48, 22);
    ctx.closePath();
    ctx.fill();
    if (cracked) {
      ctx.strokeStyle = "#160608";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-4, -30);
      ctx.lineTo(6, -6);
      ctx.lineTo(-6, 8);
      ctx.lineTo(4, 24);
      ctx.stroke();
    }
  }

  function drawStoryBanner(ctx, x, y, color, symbol) {
    ctx.strokeStyle = "#6e6156";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, y - 35);
    ctx.lineTo(x, y + 115);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 22);
    ctx.lineTo(x + 28, y - 22);
    ctx.lineTo(x + 28, y + 52);
    ctx.lineTo(x, y + 76);
    ctx.lineTo(x - 28, y + 52);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#1a120a";
    ctx.font = "28px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(symbol, x, y + 24);
  }

  function buildStageProps(width, height, stageIdx, factionId, isVillage = false) {
    const props = [];
    if (isVillage) {
      // Cozy starter village layout — cottages, trees, banners, braziers, and peaceful fountain!
      const cy = height / 2;
      props.push({ type: "cottage", x: 300, y: cy - 230, factionId });
      props.push({ type: "cottage", x: 640, y: cy - 250, factionId });
      props.push({ type: "cottage", x: 1020, y: cy - 235, factionId });
      props.push({ type: "cottage", x: 430, y: cy + 250, factionId });
      props.push({ type: "cottage", x: 930, y: cy + 245, factionId });

      // Central sanctuary fountain
      props.push({ type: "fountain", x: 680, y: cy, factionId });

      // Village banners & warm braziers along the square & road to the War-Gate
      [
        [240, cy - 120], [240, cy + 120],
        [1240, cy - 120], [1240, cy + 120],
        [1420, cy - 110], [1420, cy + 110]
      ].forEach(([x, y]) => {
        props.push({ type: "banner", x, y });
        props.push({ type: "brazier", x: x + 32, y: y + 12 });
      });

      // Decorative trees framing the outer meadow
      const treeSpots = [
        [120, 140], [150, 320], [130, height - 150], [170, height - 300],
        [490, 120], [830, 110], [1200, 130], [1500, 150],
        [680, height - 115], [1160, height - 125], [1500, height - 150]
      ];
      treeSpots.forEach(([x, y], i) => {
        props.push({ type: "tree", x, y, r: 34 + (i % 3) * 8, factionId });
      });
      return props;
    }

    const rng = (seed) => {
      const x = Math.sin(seed * 127.1 + stageIdx * 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    // Banners lining the main camp/path
    const bannerSpots = [
      [260, height / 2 - 170],
      [260, height / 2 + 170],
      [width / 2, 180],
      [width / 2, height - 180],
      [width - 280, height / 2 - 170],
      [width - 280, height / 2 + 170]
    ];
    bannerSpots.forEach(([x, y]) => {
      props.push({ type: "banner", x, y });
      props.push({ type: "brazier", x: x + 38, y: y + 10 });
    });

    // Scattered rocks / runes / pillars
    for (let i = 0; i < 24; i++) {
      const x = 120 + rng(i * 3 + 1) * (width - 240);
      const y = 120 + rng(i * 3 + 2) * (height - 240);
      if (Math.hypot(x - 220, y - height / 2) < 150) continue;
      if (Math.hypot(x - width / 2, y - height / 2) < 110) continue;
      props.push({
        type: rng(i * 3 + 3) > 0.45 ? "stone" : "bush",
        x,
        y,
        r: 14 + rng(i + 9) * 18,
        factionId
      });
    }
    return props;
  }

  function drawGround(ctx, world, camX, camY, vw, vh, stageConfig, time) {
    // Base tile grid
    ctx.fillStyle = stageConfig.ground;
    ctx.fillRect(camX, camY, vw, vh);

    const tile = 84;
    const startX = Math.floor(camX / tile) * tile;
    const startY = Math.floor(camY / tile) * tile;
    for (let x = startX; x < camX + vw + tile; x += tile) {
      for (let y = startY; y < camY + vh + tile; y += tile) {
        const checker = ((Math.floor(x / tile) + Math.floor(y / tile)) & 1) === 0;
        if (checker) {
          ctx.fillStyle = stageConfig.groundAlt;
          ctx.fillRect(x, y, tile, tile);
        }
      }
    }

    // Central stone warpath (or circular village cobblestone plaza!)
    if (stageConfig.isVillage) {
      ctx.fillStyle = "rgba(218, 200, 168, 0.24)";
      ctx.fillRect(140, world.height / 2 - 72, world.width - 210, 144);
      ctx.beginPath();
      ctx.arc(680, world.height / 2, 205, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 240, 205, 0.22)";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(680, world.height / 2, 165, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.fillStyle = "rgba(255, 240, 210, 0.08)";
      ctx.fillRect(60, world.height / 2 - 90, world.width - 120, 180);
    }

    // Arena circle on Stage 3
    if (stageConfig.boss) {
      ctx.save();
      ctx.strokeStyle = stageConfig.accent;
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.4 + Math.sin(time * 2) * 0.1;
      ctx.beginPath();
      ctx.arc(world.width / 2 + 120, world.height / 2, 230, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Outer boundary wall
    ctx.strokeStyle = stageConfig.accent;
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, world.width - 36, world.height - 36);
  }

  function drawProps(ctx, props, primary, accent, time) {
    for (const p of props) {
      if (p.type === "stone") {
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.beginPath();
        ctx.ellipse(p.x + 4, p.y + 8, p.r, p.r * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#5b5550";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r, p.r * 0.72, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.beginPath();
        ctx.ellipse(p.x - p.r * 0.25, p.y - p.r * 0.2, p.r * 0.45, p.r * 0.28, 0.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === "bush") {
        ctx.fillStyle = p.factionId === "sunforged" ? "#31542c" : "#402621";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.factionId === "sunforged" ? "#437039" : "#6b3123";
        ctx.beginPath();
        ctx.arc(p.x - 4, p.y - 4, p.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === "banner") {
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.beginPath();
        ctx.ellipse(p.x + 4, p.y + 10, 16, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#4d4035";
        ctx.fillRect(p.x - 3, p.y - 46, 6, 56);
        const sway = Math.sin(time * 3 + p.x) * 4;
        ctx.fillStyle = primary;
        ctx.beginPath();
        ctx.moveTo(p.x + 2, p.y - 42);
        ctx.lineTo(p.x + 28 + sway, p.y - 36);
        ctx.lineTo(p.x + 22 + sway, p.y - 12);
        ctx.lineTo(p.x + 2, p.y - 16);
        ctx.closePath();
        ctx.fill();
      } else if (p.type === "brazier") {
        ctx.fillStyle = "#2b2522";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
        ctx.fill();
        const flick = 7 + Math.sin(time * 12 + p.x) * 2.5;
        const g = ctx.createRadialGradient(p.x, p.y - 2, 2, p.x, p.y - 2, flick * 3.5);
        g.addColorStop(0, "rgba(255,220,120,0.85)");
        g.addColorStop(0.4, "rgba(255,120,40,0.3)");
        g.addColorStop(1, "rgba(255,80,20,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y - 2, flick * 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(p.x, p.y - 2, flick, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === "cottage") {
        const isSun = p.factionId === "sunforged";
        // Soft ground shadow
        ctx.fillStyle = "rgba(0,0,0,0.34)";
        ctx.beginPath();
        ctx.ellipse(p.x + 6, p.y + 42, 74, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        // Stone/timber walls
        ctx.fillStyle = isSun ? "#dfd3ba" : "#3a3136";
        ctx.fillRect(p.x - 56, p.y - 16, 112, 54);
        ctx.strokeStyle = isSun ? "#6b4c2d" : "#1f181c";
        ctx.lineWidth = 4;
        ctx.strokeRect(p.x - 56, p.y - 16, 112, 54);
        // Wooden door
        ctx.fillStyle = isSun ? "#6e4726" : "#4f251b";
        ctx.fillRect(p.x - 12, p.y + 8, 24, 30);
        ctx.fillStyle = "#f2c14e";
        ctx.beginPath(); ctx.arc(p.x + 7, p.y + 24, 2.5, 0, Math.PI * 2); ctx.fill();
        // Warm glowing windows
        for (const wx of [-36, 20]) {
          ctx.fillStyle = "#ffcb6b";
          ctx.shadowColor = "#ff9d2e";
          ctx.shadowBlur = 12;
          ctx.fillRect(p.x + wx, p.y + 4, 16, 16);
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "#4d341d";
          ctx.lineWidth = 2;
          ctx.strokeRect(p.x + wx, p.y + 4, 16, 16);
        }
        // Pitched tiled roof
        ctx.fillStyle = isSun ? "#a6402e" : "#5e221f";
        ctx.beginPath();
        ctx.moveTo(p.x - 68, p.y - 12);
        ctx.lineTo(p.x, p.y - 62);
        ctx.lineTo(p.x + 68, p.y - 12);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = isSun ? "#5c2017" : "#2e1010";
        ctx.lineWidth = 3;
        ctx.stroke();
        // Chimney + curling smoke puff
        ctx.fillStyle = "#615954";
        ctx.fillRect(p.x + 28, p.y - 54, 14, 26);
        for (let i = 0; i < 3; i++) {
          const sp = ((time * 0.45 + p.x * 0.01 + i * 0.33) % 1);
          ctx.fillStyle = `rgba(220, 215, 210, ${(1 - sp) * 0.35})`;
          ctx.beginPath();
          ctx.arc(p.x + 35 + Math.sin(time * 2 + i) * 8 + sp * 18, p.y - 60 - sp * 46, 6 + sp * 11, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (p.type === "tree") {
        const isSun = p.factionId === "sunforged";
        const sway = Math.sin(time * 1.8 + p.x * 0.03) * 3;
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.beginPath();
        ctx.ellipse(p.x + 6, p.y + 20, p.r * 0.85, p.r * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#593e28";
        ctx.fillRect(p.x - 7, p.y - 8, 14, 28);
        ctx.fillStyle = isSun ? "#2f6b32" : "#3a2d36";
        ctx.beginPath();
        ctx.arc(p.x + sway, p.y - 24, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isSun ? "#4d9143" : "#5e3d35";
        ctx.beginPath();
        ctx.arc(p.x - 8 + sway, p.y - 32, p.r * 0.68, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === "fountain") {
        const isSun = p.factionId === "sunforged";
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 16, 68, 32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#8f8a82";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 56, 0, Math.PI * 2);
        ctx.fill();
        const waterG = ctx.createRadialGradient(p.x, p.y, 6, p.x, p.y, 46);
        waterG.addColorStop(0, isSun ? "#c2f6ff" : "#ffba75");
        waterG.addColorStop(0.6, isSun ? "#3ea8cc" : "#c7582a");
        waterG.addColorStop(1, isSun ? "#1e597a" : "#5c2015");
        ctx.fillStyle = waterG;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 45, 0, Math.PI * 2);
        ctx.fill();
        // Rippling shimmer ring
        const rp = (time * 0.9) % 1;
        ctx.strokeStyle = `rgba(255,255,255,${(1 - rp) * 0.55})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 8 + rp * 34, 0, Math.PI * 2);
        ctx.stroke();
        // Center spire
        ctx.fillStyle = "#b0a99f";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawVillageEntities(ctx, village, faction, time, nearElder, nearPortal, nearChest) {
    // 1. Friendly strolling villagers
    village.villagers.forEach((v) => {
      const vx = v.x + Math.sin(time * v.speed + v.phase) * v.range;
      const bob = Math.abs(Math.sin(time * 5 + v.phase)) * 2.5;
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.ellipse(vx, v.y + 15, 13, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = v.tunic;
      ctx.beginPath();
      ctx.arc(vx, v.y - bob, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f2cfb0";
      ctx.beginPath();
      ctx.arc(vx, v.y - 10 - bob, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#e6dfd2";
      ctx.fillText(v.name, vx, v.y - 24 - bob);
    });

    // 2. Elder NPC with golden ?
    const el = village.elder;
    ctx.save();
    ctx.strokeStyle = nearElder ? "#ffe680" : "#ffd25a";
    ctx.lineWidth = nearElder ? 3 : 2;
    ctx.globalAlpha = 0.45 + Math.sin(time * 3.2) * 0.2;
    ctx.beginPath();
    ctx.arc(el.x, el.y, 38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = faction.id === "sunforged" ? "#8c2c2c" : "#40314a";
    ctx.beginPath();
    ctx.arc(el.x, el.y, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = faction.primary;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = "17px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🧙", el.x, el.y);
    const eb = Math.sin(time * 4) * 3.5;
    ctx.font = "bold 22px Georgia, serif";
    ctx.fillStyle = "#ffe26a";
    ctx.fillText("?", el.x, el.y - 40 + eb);
    ctx.font = "bold 12px Segoe UI, sans-serif";
    ctx.fillStyle = "#ffe89e";
    ctx.fillText(el.name, el.x, el.y - 22);

    // 3. Sparkling Treasure Chest (+50g starter gold!)
    const ch = village.chest;
    if (!ch.opened) {
      const pulse = 1 + Math.sin(time * 6) * 0.08;
      ctx.save();
      ctx.fillStyle = `rgba(255, 224, 110, ${0.24 + Math.sin(time * 5) * 0.1})`;
      ctx.beginPath();
      ctx.arc(ch.x, ch.y, 32 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#8a5321";
      ctx.fillRect(ch.x - 18, ch.y - 12, 36, 24);
      ctx.strokeStyle = "#ffd65c";
      ctx.lineWidth = 3;
      ctx.strokeRect(ch.x - 18, ch.y - 12, 36, 24);
      ctx.fillStyle = "#ffe47a";
      ctx.fillRect(ch.x - 4, ch.y - 3, 8, 8);
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = nearChest ? "#fff4bd" : "#ffd65c";
      ctx.fillText(nearChest ? "Press F (+50g)" : "Supply Chest", ch.x, ch.y - 24);
      ctx.restore();
    } else {
      ctx.fillStyle = "#543214";
      ctx.fillRect(ch.x - 16, ch.y - 8, 32, 18);
      ctx.font = "10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#a89f8d";
      ctx.fillText("Opened", ch.x, ch.y - 18);
    }

    // 4. Glowing War-Gate Portal (leads straight to Stage 1 Battle!)
    const pt = village.portal;
    ctx.save();
    const gp = 1 + Math.sin(time * 4) * 0.07;
    const glowG = ctx.createRadialGradient(pt.x, pt.y, 8, pt.x, pt.y, 76 * gp);
    glowG.addColorStop(0, "rgba(180, 245, 255, 0.85)");
    glowG.addColorStop(0.5, faction.glow);
    glowG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glowG;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 76 * gp, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = nearPortal ? "#ffffff" : "#9cf0ff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 44 * gp, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = "28px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("⚔️", pt.x, pt.y);
    ctx.font = "bold 13px Segoe UI, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("War-Gate", pt.x, pt.y - 54);
    ctx.font = "11px Segoe UI, sans-serif";
    ctx.fillStyle = "#bcefff";
    ctx.fillText("Enter to begin battle →", pt.x, pt.y + 56);
    ctx.restore();
  }

  function drawTrainer(ctx, trainer, faction, time, canTrainNew, isNear) {
    // Glowing sanctuary ring
    ctx.save();
    ctx.strokeStyle = isNear ? "#ffe680" : faction.primary;
    ctx.lineWidth = isNear ? 3 : 2;
    ctx.globalAlpha = 0.45 + Math.sin(time * 3) * 0.2;
    ctx.beginPath();
    ctx.arc(trainer.x, trainer.y, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath();
    ctx.ellipse(trainer.x, trainer.y + 18, 19, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Robed body
    ctx.fillStyle = faction.id === "sunforged" ? "#3b5280" : "#5c241c";
    ctx.beginPath();
    ctx.arc(trainer.x, trainer.y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = faction.primary;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Tome emblem
    ctx.font = "18px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("📖", trainer.x, trainer.y);

    // Floating WoW-style trainable icon above head
    const bob = Math.sin(time * 4) * 4;
    if (canTrainNew) {
      ctx.font = "bold 24px Georgia, serif";
      ctx.fillStyle = "#ffe26a";
      ctx.shadowColor = "#ffaa00";
      ctx.shadowBlur = 12;
      ctx.fillText("!", trainer.x, trainer.y - 42 + bob);
      ctx.shadowBlur = 0;
    } else {
      ctx.font = "16px serif";
      ctx.fillText("✦", trainer.x, trainer.y - 38 + bob);
    }

    // Nameplate
    ctx.font = "bold 12px Segoe UI, sans-serif";
    ctx.fillStyle = "#ffe89e";
    ctx.textAlign = "center";
    ctx.fillText(faction.trainer.name, trainer.x, trainer.y - 24);
    ctx.font = "10px Segoe UI, sans-serif";
    ctx.fillStyle = "#d9d0be";
    ctx.fillText("<Ability Trainer>", trainer.x, trainer.y + 32);
  }

  return { drawStorySlide, buildStageProps, drawGround, drawProps, drawTrainer, drawVillageEntities };
})();
