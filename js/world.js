// Rift Warriors — Cartoon World, Distinct Village Architecture, Landmarks & 2.5D Collision

const WorldArt = (() => {
  const INK = "#1c1310";

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function fillStroke(ctx, fill, stroke = INK, lw = 2.4) {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke && lw > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();
    }
  }

  function rngHash(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  // =========================================================================
  // LEGACY STORY SLIDE FALLBACK CANVAS
  // =========================================================================
  function drawStorySlide(canvas, scene) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (scene === "two_kingdoms") {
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

      ctx.font = "bold 16px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff4cf";
      ctx.fillText("King Aurelian • Sunforged Knights", w * 0.25, h - 18);
      ctx.fillStyle = "#ffd2bd";
      ctx.fillText("King Vaelgor • Ashbound Clan", w * 0.75, h - 18);
    } else if (scene === "kings_clash") {
      const bg = ctx.createRadialGradient(w / 2, 110, 30, w / 2, 160, 480);
      bg.addColorStop(0, "#7a1d1d");
      bg.addColorStop(0.5, "#2b0d12");
      bg.addColorStop(1, "#0b070a");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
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
    } else {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#1c1322");
      bg.addColorStop(0.55, "#421e1b");
      bg.addColorStop(1, "#120c10");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      drawStoryBanner(ctx, 210, 120, "#f2c14e", "☀");
      drawStoryBanner(ctx, w - 210, 120, "#f05a32", "🔥");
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

  // =========================================================================
  // STAGE PROP BUILDER (Village Architecture & Battlefield Scenery)
  // =========================================================================
  function buildStageProps(width, height, stageIdx, factionId, isVillage = false) {
    const props = [];
    if (isVillage) {
      const cy = height / 2;

      // 5 Distinct Storybook Cartoon Buildings!
      props.push({ type: "building", variant: "cottage_a", x: 295, y: 270, hw: 62, factionId });
      props.push({ type: "building", variant: "sanctum",   x: 565, y: 255, hw: 76, factionId });
      props.push({ type: "building", variant: "smithy",    x: 900, y: 270, hw: 74, factionId });
      props.push({ type: "building", variant: "cottage_b", x: 410, y: 748, hw: 66, factionId });
      props.push({ type: "building", variant: "tavern",    x: 905, y: 752, hw: 80, factionId });

      // Central sculpted Sanctuary Fountain
      props.push({ type: "fountain", x: 680, y: cy, factionId });

      // Village banners, warm iron braziers & wooden barrels/fences
      [
        [205, cy - 110], [205, cy + 110],
        [1180, cy - 110], [1180, cy + 110],
        [1390, cy - 105], [1390, cy + 105]
      ].forEach(([x, y]) => {
        props.push({ type: "banner", x, y, factionId });
        props.push({ type: "brazier", x: x + 34, y: y + 10, factionId });
      });

      // Cartoon trees & bushes framing the sanctuary perimeter
      const treeSpots = [
        [115, 135], [135, 330], [120, height - 135], [155, height - 295],
        [435, 125], [735, 120], [1110, 145], [1350, 155], [1545, 175],
        [640, height - 110], [1145, height - 125], [1375, height - 140], [1545, height - 175]
      ];
      treeSpots.forEach(([x, y], i) => {
        props.push({ type: "tree", x, y, r: 36 + (i % 3) * 7, factionId });
      });

      const bushSpots = [
        [210, 290], [385, 295], [755, 285], [1040, 295],
        [315, 765], [515, 765], [785, 770], [1035, 770]
      ];
      bushSpots.forEach(([x, y], i) => {
        props.push({ type: "bush", x, y, r: 16 + (i % 2) * 4, factionId });
      });

      return props;
    }

    // Combat Stages (Stages 1–3)
    const rng = (seed) => {
      const x = Math.sin(seed * 127.1 + stageIdx * 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    const bannerSpots = [
      [260, height / 2 - 170],
      [260, height / 2 + 170],
      [width / 2, 180],
      [width / 2, height - 180],
      [width - 280, height / 2 - 170],
      [width - 280, height / 2 + 170]
    ];
    bannerSpots.forEach(([x, y]) => {
      props.push({ type: "banner", x, y, factionId });
      props.push({ type: "brazier", x: x + 38, y: y + 10, factionId });
    });

    for (let i = 0; i < 24; i++) {
      const x = 120 + rng(i * 3 + 1) * (width - 240);
      const y = 120 + rng(i * 3 + 2) * (height - 240);
      if (Math.hypot(x - 220, y - height / 2) < 155) continue;
      if (Math.hypot(x - width / 2, y - height / 2) < 120) continue;
      props.push({
        type: rng(i * 3 + 3) > 0.45 ? "stone" : "bush",
        x,
        y,
        r: 15 + rng(i + 9) * 17,
        factionId
      });
    }
    return props;
  }

  // =========================================================================
  // GROUND, GRASS TUFTS, COBBLESTONE PLAZA & STEPPING PATHS
  // =========================================================================
  function drawGround(ctx, world, camX, camY, vw, vh, stageConfig, time) {
    const isSun = stageConfig.ground.startsWith("#4f");

    // Soft rich cartoon base meadow / volcanic earth
    ctx.fillStyle = stageConfig.ground;
    ctx.fillRect(camX, camY, vw, vh);

    // Organic soft turf patches (no harsh checkerboard!)
    const cell = 130;
    const sx = Math.floor(camX / cell);
    const sy = Math.floor(camY / cell);
    const ex = Math.ceil((camX + vw) / cell);
    const ey = Math.ceil((camY + vh) / cell);

    for (let gx = sx; gx <= ex; gx++) {
      for (let gy = sy; gy <= ey; gy++) {
        const seed = gx * 73 + gy * 179;
        const px = gx * cell + rngHash(seed) * 70;
        const py = gy * cell + rngHash(seed + 1) * 70;
        ctx.fillStyle = stageConfig.groundAlt;
        ctx.beginPath();
        ctx.ellipse(px, py, 44 + rngHash(seed + 2) * 28, 24 + rngHash(seed + 3) * 16, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (stageConfig.isVillage) {
      const cy = world.height / 2;

      // Connecting garden walkways from each building doorstep to the road/plaza
      const doorWalks = [
        [295, 308, 295, cy - 58],
        [565, 296, 565, cy - 150],
        [900, 308, 900, cy - 58],
        [410, cy + 58, 410, 748],
        [905, cy + 58, 905, 752]
      ];
      ctx.save();
      ctx.lineCap = "round";
      doorWalks.forEach(([x1, y1, x2, y2]) => {
        ctx.strokeStyle = isSun ? "rgba(110, 92, 68, 0.55)" : "rgba(32, 24, 28, 0.65)";
        ctx.lineWidth = 42;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.strokeStyle = isSun ? "#c9b896" : "#5e5358";
        ctx.lineWidth = 34;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });

      // Main East-West Cobblestone Road & Circular Sanctuary Plaza
      ctx.fillStyle = isSun ? "#78654c" : "#261f23";
      roundRectPath(ctx, 115, cy - 68, world.width - 205, 136, 36);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(680, cy, 204, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isSun ? "#cfc0a1" : "#594e53";
      roundRectPath(ctx, 121, cy - 62, world.width - 217, 124, 32);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(680, cy, 197, 0, Math.PI * 2);
      ctx.fill();

      // Inner decorative plaza stone ring
      ctx.strokeStyle = isSun ? "#e8dcc2" : "#78686e";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(680, cy, 178, 0, Math.PI * 2);
      ctx.stroke();

      // Cartoon rounded cobblestone pavers along road & plaza
      for (let i = 0; i < 165; i++) {
        const rx = 145 + rngHash(i * 5 + 1) * (world.width - 275);
        const ry = cy - 50 + rngHash(i * 5 + 2) * 100;
        ctx.fillStyle = i % 2 === 0
          ? (isSun ? "#dfd2b7" : "#6b5d63")
          : (isSun ? "#baa98a" : "#4a4045");
        ctx.strokeStyle = isSun ? "rgba(92, 74, 52, 0.45)" : "rgba(22, 16, 19, 0.55)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(rx, ry, 10 + (i % 5) * 2, 6 + (i % 3) * 1.5, (i % 4) * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      for (let ring = 0; ring < 3; ring++) {
        const rad = 84 + ring * 44;
        const count = 16 + ring * 8;
        for (let k = 0; k < count; k++) {
          const a = (k / count) * Math.PI * 2 + ring * 0.2;
          const cx = 680 + Math.cos(a) * rad;
          const cyP = cy + Math.sin(a) * rad;
          ctx.fillStyle = (k + ring) % 2 === 0
            ? (isSun ? "#ded0b4" : "#695b61")
            : (isSun ? "#bcae90" : "#4b4146");
          ctx.strokeStyle = isSun ? "rgba(92, 74, 52, 0.42)" : "rgba(22, 16, 19, 0.55)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(cx, cyP, 11, 7, a + Math.PI / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    } else {
      // Combat Stage stone warpath
      const cy = world.height / 2;
      ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
      roundRectPath(ctx, 54, cy - 88, world.width - 108, 176, 28);
      ctx.fill();
      ctx.fillStyle = "rgba(235, 215, 180, 0.12)";
      roundRectPath(ctx, 60, cy - 82, world.width - 120, 164, 24);
      ctx.fill();
    }

    // Cartoon grass blades & wildflowers / volcanic pebbles across open turf
    for (let gx = sx; gx <= ex; gx++) {
      for (let gy = sy; gy <= ey; gy++) {
        const seed = gx * 191 + gy * 257;
        const tx = gx * cell + 25 + rngHash(seed + 4) * 80;
        const ty = gy * cell + 25 + rngHash(seed + 5) * 80;
        if (tx < 50 || tx > world.width - 50 || ty < 50 || ty > world.height - 50) continue;
        // Skip center road in village
        if (stageConfig.isVillage) {
          if (Math.abs(ty - world.height / 2) < 76) continue;
          if (Math.hypot(tx - 680, ty - world.height / 2) < 212) continue;
        }
        // 3-blade cartoon grass tuft
        ctx.strokeStyle = isSun ? "#699c4d" : "#5e4640";
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tx, ty); ctx.lineTo(tx - 5, ty - 8);
        ctx.moveTo(tx, ty); ctx.lineTo(tx, ty - 10);
        ctx.moveTo(tx, ty); ctx.lineTo(tx + 5, ty - 7);
        ctx.stroke();

        if (rngHash(seed + 7) > 0.58) {
          ctx.fillStyle = isSun
            ? (rngHash(seed + 8) > 0.5 ? "#ffe375" : "#fff5d6")
            : "#ff7238";
          ctx.beginPath();
          ctx.arc(tx + 12, ty - 3, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Boss Arena Rune Circle on Stage 3
    if (stageConfig.boss) {
      ctx.save();
      ctx.strokeStyle = stageConfig.accent;
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.42 + Math.sin(time * 2) * 0.1;
      ctx.beginPath();
      ctx.arc(world.width / 2 + 120, world.height / 2, 230, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Cartoon Stone & Timber Perimeter Border Wall
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 14;
    roundRectPath(ctx, 16, 16, world.width - 32, world.height - 32, 18);
    ctx.stroke();
    ctx.strokeStyle = stageConfig.accent;
    ctx.lineWidth = 6;
    roundRectPath(ctx, 16, 16, world.width - 32, world.height - 32, 18);
    ctx.stroke();
    ctx.restore();
  }

  // =========================================================================
  // DISTINCT CARTOON VILLAGE BUILDINGS (Cottages, Sanctum, Smithy, Tavern)
  // =========================================================================
  function drawShingledRoof(ctx, cx, topY, eaveY, halfW, isSun, variant) {
    const roofMain = isSun
      ? (variant === "sanctum" ? "#2f5794" : variant === "tavern" ? "#9e3b2c" : "#b54834")
      : (variant === "sanctum" ? "#4d1f26" : "#59231f");
    const roofTile = isSun
      ? (variant === "sanctum" ? "#3f6eb5" : "#cc5941")
      : "#732d27";
    const trimCol = isSun ? "#85562e" : "#2b2124";

    // Roof drop shadow onto front wall
    ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
    ctx.fillRect(cx - halfW + 8, eaveY, (halfW - 8) * 2, 8);

    // Main roof triangle with slightly curved storybook pitch
    ctx.beginPath();
    ctx.moveTo(cx - halfW - 10, eaveY + 3);
    ctx.quadraticCurveTo(cx - halfW * 0.45, (topY + eaveY) * 0.52, cx, topY);
    ctx.quadraticCurveTo(cx + halfW * 0.45, (topY + eaveY) * 0.52, cx + halfW + 10, eaveY + 3);
    ctx.closePath();
    fillStroke(ctx, roofMain, INK, 2.8);

    // Scalloped cartoon roof shingle rows
    ctx.save();
    ctx.clip();
    const rows = 4;
    for (let r = 1; r <= rows; r++) {
      const ry = topY + ((eaveY - topY) * r) / (rows + 0.4);
      ctx.strokeStyle = roofTile;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let sx = cx - halfW - 12; sx < cx + halfW + 12; sx += 18) {
        ctx.arc(sx + (r % 2) * 9, ry, 9, 0.15 * Math.PI, 0.85 * Math.PI);
      }
      ctx.stroke();

      ctx.strokeStyle = "rgba(20, 10, 10, 0.35)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let sx = cx - halfW - 12; sx < cx + halfW + 12; sx += 18) {
        ctx.arc(sx + (r % 2) * 9, ry + 2, 9, 0.15 * Math.PI, 0.85 * Math.PI);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Thick wooden gable bargeboards & finial peak
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - halfW - 11, eaveY + 3);
    ctx.quadraticCurveTo(cx - halfW * 0.45, (topY + eaveY) * 0.52, cx, topY);
    ctx.quadraticCurveTo(cx + halfW * 0.45, (topY + eaveY) * 0.52, cx + halfW + 11, eaveY + 3);
    ctx.stroke();

    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 4.2;
    ctx.stroke();
  }

  function drawWindow(ctx, x, y, w, h, isSun, hasFlowerbox = false) {
    // Warm glowing candlelit panes
    ctx.save();
    ctx.shadowColor = isSun ? "#ffaa33" : "#ff591c";
    ctx.shadowBlur = 10;
    roundRectPath(ctx, x, y, w, h, 3.5);
    fillStroke(ctx, isSun ? "#ffd875" : "#ff8d47", INK, 2.2);
    ctx.shadowBlur = 0;

    // Cross muntins
    ctx.strokeStyle = "#4a301d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
    ctx.stroke();

    // Cute side shutters
    const shutCol = isSun ? "#4c7344" : "#5e2420";
    roundRectPath(ctx, x - 5.5, y + 1, 5, h - 2, 1.5);
    fillStroke(ctx, shutCol, INK, 1.5);
    roundRectPath(ctx, x + w + 0.5, y + 1, 5, h - 2, 1.5);
    fillStroke(ctx, shutCol, INK, 1.5);

    // Window sill / flowerbox
    roundRectPath(ctx, x - 3, y + h - 1, w + 6, 5, 2);
    fillStroke(ctx, "#784c2a", INK, 1.6);
    if (hasFlowerbox) {
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = isSun ? (i === 1 ? "#ff6161" : "#ffe169") : "#ff6b35";
        ctx.beginPath();
        ctx.arc(x + 3 + i * (w / 2 - 2), y + h - 2, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawArchedDoor(ctx, cx, bottomY, w, h, isSun) {
    const x = cx - w / 2;
    const y = bottomY - h;
    // Stone doorstep
    roundRectPath(ctx, cx - w * 0.68, bottomY - 3, w * 1.36, 7, 3);
    fillStroke(ctx, "#8c847a", INK, 1.9);

    // Arched oak door frame
    ctx.beginPath();
    ctx.moveTo(x, bottomY - 2);
    ctx.lineTo(x, y + w * 0.45);
    ctx.arc(cx, y + w * 0.45, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, bottomY - 2);
    ctx.closePath();
    fillStroke(ctx, isSun ? "#754824" : "#4a2219", INK, 2.3);

    // Vertical wood plank groove & brass ring handle
    ctx.strokeStyle = "rgba(25, 14, 10, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, y + 2); ctx.lineTo(cx, bottomY - 3);
    ctx.stroke();

    ctx.fillStyle = "#ffd257";
    ctx.beginPath();
    ctx.arc(cx + w * 0.24, bottomY - h * 0.44, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawChimney(ctx, x, topY, h, time, seed, darkSmoke = false) {
    roundRectPath(ctx, x - 8, topY, 16, h, 2.5);
    fillStroke(ctx, "#6e645e", INK, 2.2);
    roundRectPath(ctx, x - 10, topY - 4, 20, 6, 2);
    fillStroke(ctx, "#857972", INK, 2.0);

    // Puffy cartoon smoke rings
    for (let i = 0; i < 3; i++) {
      const sp = (time * 0.42 + seed + i * 0.33) % 1;
      const sx = x + Math.sin(time * 2 + i + seed * 5) * 7 + sp * 16;
      const sy = topY - 10 - sp * 42;
      const sr = 5.5 + sp * 9.5;
      ctx.fillStyle = darkSmoke
        ? `rgba(110, 100, 98, ${(1 - sp) * 0.45})`
        : `rgba(238, 234, 228, ${(1 - sp) * 0.44})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBuilding(ctx, p, time) {
    const isSun = p.factionId === "sunforged";
    const v = p.variant || "cottage_a";
    const x = p.x;
    const y = p.y;
    const hw = p.hw || 62;
    const wallTop = y - 22;
    const wallBot = y + 36;
    const wallW = hw * 2;

    // Soft ground ambient shadow
    ctx.fillStyle = "rgba(10, 8, 14, 0.34)";
    ctx.beginPath();
    ctx.ellipse(x + 4, wallBot + 4, hw + 16, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Optional chimney behind roof
    if (v === "cottage_a" || v === "tavern") {
      drawChimney(ctx, x + hw * 0.55, y - 74, 34, time, x * 0.01, false);
    } else if (v === "smithy") {
      drawChimney(ctx, x - hw * 0.48, y - 82, 42, time, x * 0.02, true);
    }

    // Main Wall Body
    const wallCol = isSun ? "#efe3c8" : "#42373c";
    const timberCol = isSun ? "#784c28" : "#261d20";
    roundRectPath(ctx, x - hw, wallTop, wallW, wallBot - wallTop, 5);
    fillStroke(ctx, wallCol, INK, 2.6);

    // Stone foundation plinth along bottom of wall
    roundRectPath(ctx, x - hw - 2, wallBot - 11, wallW + 4, 11, 3);
    fillStroke(ctx, isSun ? "#9e9589" : "#2e2629", INK, 2.2);

    // Half-timber vertical & diagonal beams (or Ashbound iron bands & glowing ember runes!)
    ctx.strokeStyle = timberCol;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x - hw + 4, wallTop); ctx.lineTo(x - hw + 4, wallBot - 11);
    ctx.moveTo(x + hw - 4, wallTop); ctx.lineTo(x + hw - 4, wallBot - 11);
    ctx.moveTo(x - hw, wallTop + 3); ctx.lineTo(x + hw, wallTop + 3);
    if (v === "cottage_b" || v === "tavern") {
      ctx.moveTo(x - hw + 4, wallTop + 4); ctx.lineTo(x - hw + 24, wallBot - 11);
      ctx.moveTo(x + hw - 4, wallTop + 4); ctx.lineTo(x + hw - 24, wallBot - 11);
    }
    ctx.stroke();

    if (!isSun) {
      // Glowing volcanic rune seams on Ashbound masonry
      ctx.strokeStyle = "rgba(255, 110, 45, 0.55)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x - hw + 10, wallBot - 6); ctx.lineTo(x - hw + 28, wallBot - 6);
      ctx.moveTo(x + hw - 28, wallBot - 6); ctx.lineTo(x + hw - 10, wallBot - 6);
      ctx.stroke();
    }

    // Variant-specific architectural details!
    if (v === "sanctum") {
      // Grand Guild Hall / Trainer's Sanctum
      drawArchedDoor(ctx, x, wallBot, 32, 38, isSun);
      drawWindow(ctx, x - hw + 16, wallTop + 14, 18, 20, isSun, false);
      drawWindow(ctx, x + hw - 34, wallTop + 14, 18, 20, isSun, false);
      drawShingledRoof(ctx, x, y - 88, wallTop + 2, hw + 4, isSun, "sanctum");

      // Glowing stained-glass circular rose window in upper gable
      ctx.save();
      ctx.shadowColor = isSun ? "#ffd859" : "#ff6629";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(x, y - 46, 13, 0, Math.PI * 2);
      fillStroke(ctx, isSun ? "#ffe270" : "#ff7338", INK, 2.4);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 46); ctx.lineTo(x + 12, y - 46);
      ctx.moveTo(x, y - 58); ctx.lineTo(x, y - 34);
      ctx.stroke();
      ctx.restore();

      // Golden / Obsidian spire finial on roof peak
      ctx.beginPath();
      ctx.moveTo(x, y - 104);
      ctx.lineTo(x + 5, y - 88);
      ctx.lineTo(x - 5, y - 88);
      ctx.closePath();
      fillStroke(ctx, isSun ? "#ffd24d" : "#ff7038", INK, 2.0);
    } else if (v === "smithy") {
      // Blacksmith's Workshop + Glowing Brick Forge + Cartoon Anvil!
      drawArchedDoor(ctx, x - 18, wallBot, 24, 33, isSun);
      drawWindow(ctx, x - hw + 14, wallTop + 15, 16, 16, isSun, false);

      // Stone forge hearth built into right half of workshop
      roundRectPath(ctx, x + 12, wallTop + 8, 44, 46, 4);
      fillStroke(ctx, "#5c534f", INK, 2.3);
      // Glowing furnace mouth with pulsing coals
      const coalGlow = 0.75 + Math.sin(time * 8) * 0.2;
      ctx.fillStyle = `rgba(255, 115, 30, ${coalGlow})`;
      ctx.shadowColor = "#ff5900";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(x + 34, wallBot - 8, 12, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();

      drawShingledRoof(ctx, x, y - 74, wallTop + 2, hw + 2, isSun, "smithy");

      // Iron Anvil on wooden stump out front-right of Smithy
      const ax = x + 48;
      const ay = wallBot + 8;
      roundRectPath(ctx, ax - 7, ay - 6, 14, 10, 2);
      fillStroke(ctx, "#784c28", INK, 1.8);
      ctx.beginPath();
      ctx.moveTo(ax - 12, ay - 11);
      ctx.lineTo(ax + 10, ay - 11);
      ctx.lineTo(ax + 15, ay - 8);
      ctx.lineTo(ax + 7, ay - 6);
      ctx.lineTo(ax - 7, ay - 6);
      ctx.closePath();
      fillStroke(ctx, "#7a828c", INK, 1.9);
    } else if (v === "tavern") {
      // Cozy Village Tavern / Inn + Swinging Signboard + Oak Ale Barrels!
      drawArchedDoor(ctx, x, wallBot, 28, 35, isSun);
      drawWindow(ctx, x - hw + 16, wallTop + 14, 22, 18, isSun, true);
      drawWindow(ctx, x + hw - 38, wallTop + 14, 22, 18, isSun, true);
      drawShingledRoof(ctx, x, y - 82, wallTop + 2, hw + 4, isSun, "tavern");

      // Hanging swinging wooden Tavern Signboard on right eave
      const signSway = Math.sin(time * 2.6) * 2.5;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + hw - 2, wallTop + 8);
      ctx.lineTo(x + hw + 22, wallTop + 8);
      ctx.stroke();
      roundRectPath(ctx, x + hw + 6 + signSway * 0.4, wallTop + 12, 20, 16, 3);
      fillStroke(ctx, "#b87a3d", INK, 2.0);
      ctx.fillStyle = "#ffe694";
      ctx.beginPath();
      ctx.arc(x + hw + 16 + signSway * 0.4, wallTop + 20, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Two cartoon oak ale barrels stacked beside Tavern porch
      for (const bx of [x - hw - 10, x - hw + 4]) {
        roundRectPath(ctx, bx - 7, wallBot - 15, 14, 17, 4);
        fillStroke(ctx, "#8c5528", INK, 1.9);
        ctx.strokeStyle = "#454a52";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(bx - 6.5, wallBot - 10); ctx.lineTo(bx + 6.5, wallBot - 10);
        ctx.moveTo(bx - 6.5, wallBot - 3); ctx.lineTo(bx + 6.5, wallBot - 3);
        ctx.stroke();
      }
    } else if (v === "cottage_b") {
      // Homestead Cottage with Attic Dormer & Stacked Firewood Logs
      drawArchedDoor(ctx, x - 6, wallBot, 24, 32, isSun);
      drawWindow(ctx, x - hw + 14, wallTop + 14, 16, 16, isSun, true);
      drawWindow(ctx, x + 20, wallTop + 14, 18, 16, isSun, true);
      drawShingledRoof(ctx, x, y - 74, wallTop + 2, hw + 2, isSun, "cottage_b");

      // Cute attic dormer window in roof
      ctx.beginPath();
      ctx.moveTo(x - 14, y - 34);
      ctx.lineTo(x, y - 50);
      ctx.lineTo(x + 14, y - 34);
      ctx.closePath();
      fillStroke(ctx, wallCol, INK, 2.1);
      ctx.beginPath();
      ctx.arc(x, y - 39, 5, 0, Math.PI * 2);
      fillStroke(ctx, "#ffd875", INK, 1.7);

      // Stacked firewood logs beside right wall
      for (let lx = 0; lx < 3; lx++) {
        ctx.beginPath();
        ctx.arc(x + hw + 5 + lx * 6, wallBot - 4, 4, 0, Math.PI * 2);
        fillStroke(ctx, "#784a24", INK, 1.6);
      }
    } else {
      // Classic Storybook Cottage (cottage_a)
      drawArchedDoor(ctx, x, wallBot, 24, 32, isSun);
      drawWindow(ctx, x - hw + 14, wallTop + 14, 17, 17, isSun, true);
      drawWindow(ctx, x + hw - 31, wallTop + 14, 17, 17, isSun, true);
      drawShingledRoof(ctx, x, y - 74, wallTop + 2, hw + 2, isSun, "cottage_a");
    }
  }

  // =========================================================================
  // CARTOON TREES, FOUNTAIN, WAR-GATE ARCHWAY, CHEST & PROPS
  // =========================================================================
  function drawSingleProp(ctx, p, primary, accent, time) {
    if (p.type === "building" || p.type === "cottage") {
      drawBuilding(ctx, p, time);
      return;
    }

    if (p.type === "tree") {
      const isSun = p.factionId === "sunforged";
      const sway = Math.sin(time * 1.8 + p.x * 0.03) * 3;
      const r = p.r || 36;

      // Ground shadow
      ctx.fillStyle = "rgba(10, 8, 14, 0.3)";
      ctx.beginPath();
      ctx.ellipse(p.x + 5, p.y + 18, r * 0.78, r * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flared cartoon tree trunk with roots
      ctx.beginPath();
      ctx.moveTo(p.x - 11, p.y + 18);
      ctx.quadraticCurveTo(p.x - 6, p.y + 4, p.x - 6, p.y - 14);
      ctx.lineTo(p.x + 6, p.y - 14);
      ctx.quadraticCurveTo(p.x + 6, p.y + 4, p.x + 11, p.y + 18);
      ctx.closePath();
      fillStroke(ctx, isSun ? "#6e4929" : "#3d2b29", INK, 2.3);

      // 3-layer puffy cartoon foliage clouds
      const darkLeaf = isSun ? "#2b6331" : "#4a2224";
      const midLeaf  = isSun ? "#40873c" : "#783128";
      const topLeaf  = isSun ? "#63b349" : "#a8462c";

      const blobs = [
        { ox: -r * 0.45 + sway * 0.7, oy: -20, rad: r * 0.65, col: darkLeaf },
        { ox:  r * 0.45 + sway * 0.7, oy: -20, rad: r * 0.62, col: darkLeaf },
        { ox:  sway,                  oy: -30, rad: r * 0.82, col: midLeaf },
        { ox: -r * 0.22 + sway * 1.1, oy: -38, rad: r * 0.56, col: topLeaf }
      ];
      blobs.forEach((b) => {
        ctx.beginPath();
        ctx.arc(p.x + b.ox, p.y + b.oy, b.rad, 0, Math.PI * 2);
        fillStroke(ctx, b.col, INK, 2.3);
      });
      return;
    }

    if (p.type === "fountain") {
      const isSun = p.factionId === "sunforged";
      // Shadow
      ctx.fillStyle = "rgba(10, 8, 14, 0.32)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 16, 66, 36, 0, 0, Math.PI * 2);
      ctx.fill();

      // Carved stone outer rim
      ctx.beginPath();
      ctx.arc(p.x, p.y, 56, 0, Math.PI * 2);
      fillStroke(ctx, isSun ? "#a8a095" : "#4f464a", INK, 2.8);

      // Stone block joints around rim
      ctx.strokeStyle = "rgba(25, 18, 16, 0.4)";
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(p.x + Math.cos(a) * 45, p.y + Math.sin(a) * 45);
        ctx.lineTo(p.x + Math.cos(a) * 56, p.y + Math.sin(a) * 56);
        ctx.stroke();
      }

      // Sparkling water / glowing ember-spring pool
      const waterG = ctx.createRadialGradient(p.x, p.y, 6, p.x, p.y, 46);
      waterG.addColorStop(0, isSun ? "#d4fbff" : "#ffd085");
      waterG.addColorStop(0.6, isSun ? "#43b0d6" : "#db5c26");
      waterG.addColorStop(1, isSun ? "#1f6285" : "#611f14");
      ctx.beginPath();
      ctx.arc(p.x, p.y, 45, 0, Math.PI * 2);
      fillStroke(ctx, waterG, INK, 2.0);

      // Expanding ripple rings
      for (let k = 0; k < 2; k++) {
        const rp = (time * 0.75 + k * 0.5) % 1;
        ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - rp) * 0.55})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 12 + rp * 30, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Sculpted central stone chalice spire & animated arcing water jets!
      ctx.beginPath();
      ctx.arc(p.x, p.y, 15, 0, Math.PI * 2);
      fillStroke(ctx, isSun ? "#cfc7ba" : "#63575c", INK, 2.2);
      ctx.beginPath();
      ctx.arc(p.x, p.y - 8, 9, 0, Math.PI * 2);
      fillStroke(ctx, isSun ? "#f5c84c" : "#ff7738", INK, 2.0);

      // 4 animated arcing water / lava spouts
      ctx.strokeStyle = isSun ? "rgba(220, 252, 255, 0.85)" : "rgba(255, 210, 120, 0.85)";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.78;
        const reach = 25 + Math.sin(time * 7 + i) * 3;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 10);
        ctx.quadraticCurveTo(
          p.x + Math.cos(a) * reach * 0.6,
          p.y - 22,
          p.x + Math.cos(a) * reach,
          p.y + Math.sin(a) * reach * 0.75
        );
        ctx.stroke();
      }
      return;
    }

    if (p.type === "stone") {
      const r = p.r || 18;
      ctx.fillStyle = "rgba(10, 8, 14, 0.28)";
      ctx.beginPath();
      ctx.ellipse(p.x + 3, p.y + 8, r * 1.05, r * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Faceted cartoon boulder
      ctx.beginPath();
      ctx.moveTo(p.x - r, p.y + 4);
      ctx.lineTo(p.x - r * 0.7, p.y - r * 0.65);
      ctx.lineTo(p.x + r * 0.2, p.y - r * 0.8);
      ctx.lineTo(p.x + r * 0.95, p.y - r * 0.2);
      ctx.lineTo(p.x + r * 0.8, p.y + r * 0.55);
      ctx.lineTo(p.x - r * 0.4, p.y + r * 0.6);
      ctx.closePath();
      fillStroke(ctx, "#736b65", INK, 2.2);

      // Top highlight facet
      ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
      ctx.beginPath();
      ctx.moveTo(p.x - r * 0.58, p.y - r * 0.55);
      ctx.lineTo(p.x + r * 0.18, p.y - r * 0.68);
      ctx.lineTo(p.x + r * 0.5, p.y - r * 0.15);
      ctx.lineTo(p.x - r * 0.3, p.y - r * 0.1);
      ctx.closePath();
      ctx.fill();
      return;
    }

    if (p.type === "bush") {
      const isSun = p.factionId === "sunforged";
      const r = p.r || 16;
      ctx.fillStyle = "rgba(10, 8, 14, 0.26)";
      ctx.beginPath();
      ctx.ellipse(p.x + 2, p.y + 8, r * 1.1, r * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();

      const c1 = isSun ? "#316934" : "#4a2524";
      const c2 = isSun ? "#4d9441" : "#78352a";
      for (const [ox, oy, rr, col] of [
        [-r * 0.45, 1, r * 0.68, c1],
        [ r * 0.45, 1, r * 0.65, c1],
        [ 0, -4, r * 0.82, c2]
      ]) {
        ctx.beginPath();
        ctx.arc(p.x + ox, p.y + oy, rr, 0, Math.PI * 2);
        fillStroke(ctx, col, INK, 2.1);
      }
      // Cute berries / ember buds
      for (const [bx, by] of [[-5, -4], [6, -2], [1, -9]]) {
        ctx.fillStyle = isSun ? "#ff5c5c" : "#ff8d3b";
        ctx.beginPath();
        ctx.arc(p.x + bx, p.y + by, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (p.type === "banner") {
      ctx.fillStyle = "rgba(10, 8, 14, 0.32)";
      ctx.beginPath();
      ctx.ellipse(p.x + 3, p.y + 10, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Timber pole & crossbar
      roundRectPath(ctx, p.x - 3, p.y - 50, 6, 60, 2);
      fillStroke(ctx, "#664326", INK, 2.0);
      roundRectPath(ctx, p.x - 15, p.y - 46, 30, 5, 2);
      fillStroke(ctx, "#855934", INK, 1.8);

      // Fluttering swallowtail cloth flag
      const sway = Math.sin(time * 3.4 + p.x) * 4;
      ctx.beginPath();
      ctx.moveTo(p.x - 11, p.y - 41);
      ctx.lineTo(p.x + 11, p.y - 41);
      ctx.lineTo(p.x + 12 + sway, p.y - 11);
      ctx.lineTo(p.x + sway * 0.7, p.y - 19);
      ctx.lineTo(p.x - 10 + sway, p.y - 11);
      ctx.closePath();
      fillStroke(ctx, primary, INK, 2.0);

      // Golden spearhead finial
      ctx.beginPath();
      ctx.arc(p.x, p.y - 52, 4, 0, Math.PI * 2);
      fillStroke(ctx, "#ffd65c", INK, 1.6);
      return;
    }

    if (p.type === "brazier") {
      ctx.fillStyle = "rgba(10, 8, 14, 0.32)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 10, 13, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Iron tripod bowl
      ctx.beginPath();
      ctx.arc(p.x, p.y, 11.5, 0, Math.PI);
      ctx.closePath();
      fillStroke(ctx, "#383236", INK, 2.2);
      roundRectPath(ctx, p.x - 13, p.y - 3, 26, 4.5, 2);
      fillStroke(ctx, "#52494f", INK, 1.9);

      // Soft warm ambient fire glow
      const flick = 8 + Math.sin(time * 11 + p.x) * 2.2;
      const g = ctx.createRadialGradient(p.x, p.y - 6, 2, p.x, p.y - 6, flick * 3.4);
      g.addColorStop(0, "rgba(255, 224, 125, 0.75)");
      g.addColorStop(0.45, "rgba(255, 115, 35, 0.25)");
      g.addColorStop(1, "rgba(255, 80, 20, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 6, flick * 3.4, 0, Math.PI * 2);
      ctx.fill();

      // Cartoon layered flame tongue
      const sway = Math.sin(time * 13 + p.x) * 2.5;
      ctx.beginPath();
      ctx.moveTo(p.x - 8, p.y - 2);
      ctx.quadraticCurveTo(p.x - 9, p.y - 14, p.x + sway, p.y - 14 - flick * 0.8);
      ctx.quadraticCurveTo(p.x + 9, p.y - 14, p.x + 8, p.y - 2);
      ctx.closePath();
      fillStroke(ctx, accent, INK, 1.8);

      ctx.fillStyle = "#fff2a6";
      ctx.beginPath();
      ctx.arc(p.x + sway * 0.3, p.y - 6, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawChest(ctx, ch, time, nearChest) {
    ctx.save();
    ctx.fillStyle = "rgba(10, 8, 14, 0.34)";
    ctx.beginPath();
    ctx.ellipse(ch.x, ch.y + 13, 23, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (!ch.opened) {
      const pulse = 1 + Math.sin(time * 5.5) * 0.06;
      ctx.fillStyle = `rgba(255, 224, 110, ${0.22 + Math.sin(time * 5) * 0.08})`;
      ctx.beginPath();
      ctx.arc(ch.x, ch.y, 32 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Cartoon RPG Chest Base
      roundRectPath(ctx, ch.x - 19, ch.y - 6, 38, 18, 4);
      fillStroke(ctx, "#8f5422", INK, 2.3);

      // Curved Domed Chest Lid
      ctx.beginPath();
      ctx.moveTo(ch.x - 20, ch.y - 5);
      ctx.quadraticCurveTo(ch.x - 20, ch.y - 18, ch.x, ch.y - 18);
      ctx.quadraticCurveTo(ch.x + 20, ch.y - 18, ch.x + 20, ch.y - 5);
      ctx.closePath();
      fillStroke(ctx, "#ab672c", INK, 2.3);

      // Gold reinforcement bands & padlock clasp
      ctx.fillStyle = "#ffd24d";
      ctx.fillRect(ch.x - 13, ch.y - 16, 4, 27);
      ctx.fillRect(ch.x + 9, ch.y - 16, 4, 27);
      roundRectPath(ctx, ch.x - 4.5, ch.y - 8, 9, 9, 2.5);
      fillStroke(ctx, "#ffe47a", INK, 1.8);

      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = nearChest ? "#fff6c4" : "#ffd866";
      ctx.shadowColor = "#000";
      ctx.shadowBlur = 4;
      ctx.fillText(nearChest ? "Press F (+50g)" : "Supply Chest", ch.x, ch.y - 25);
    } else {
      // Opened chest with flipped lid & glinting velvet interior!
      roundRectPath(ctx, ch.x - 18, ch.y - 19, 36, 12, 4);
      fillStroke(ctx, "#6e3f19", INK, 2.1);
      roundRectPath(ctx, ch.x - 19, ch.y - 6, 38, 17, 4);
      fillStroke(ctx, "#78451c", INK, 2.2);
      ctx.fillStyle = "#5c1922";
      ctx.fillRect(ch.x - 15, ch.y - 8, 30, 5);

      ctx.font = "bold 10px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#bfb5a2";
      ctx.fillText("Looted", ch.x, ch.y - 24);
    }
    ctx.restore();
  }

  function drawWarGate(ctx, pt, faction, time, nearPortal) {
    const isSun = faction.id === "sunforged";
    const x = pt.x;
    const y = pt.y;

    ctx.save();
    // Stone dais steps under gate
    ctx.fillStyle = "rgba(10, 8, 14, 0.38)";
    ctx.beginPath();
    ctx.ellipse(x, y + 36, 64, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    roundRectPath(ctx, x - 54, y + 20, 108, 16, 6);
    fillStroke(ctx, isSun ? "#9e968b" : "#3d3539", INK, 2.4);

    // Swirling Cartoon Dimensional Rift Vortex inside Stone Archway!
    const gp = 1 + Math.sin(time * 4) * 0.05;
    const vortexG = ctx.createRadialGradient(x, y - 14, 4, x, y - 14, 44 * gp);
    vortexG.addColorStop(0, "#ffffff");
    vortexG.addColorStop(0.35, isSun ? "#7be8ff" : "#ffb547");
    vortexG.addColorStop(0.75, isSun ? "#3878ff" : "#e03c1f");
    vortexG.addColorStop(1, "#12091c");
    ctx.beginPath();
    ctx.ellipse(x, y - 12, 32, 44, 0, 0, Math.PI * 2);
    fillStroke(ctx, vortexG, INK, 2.2);

    // Rotating magic spiral rings inside portal
    ctx.save();
    ctx.translate(x, y - 12);
    ctx.rotate(time * 2.2);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Carved Stone Archway Pillars & Keystone Arch
    const stoneCol = isSun ? "#bfb6a8" : "#4f4347";
    // Left & right pillars
    roundRectPath(ctx, x - 48, y - 46, 18, 70, 4);
    fillStroke(ctx, stoneCol, INK, 2.5);
    roundRectPath(ctx, x + 30, y - 46, 18, 70, 4);
    fillStroke(ctx, stoneCol, INK, 2.5);

    // Glowing carved runes on pillars
    ctx.fillStyle = nearPortal ? "#ffffff" : faction.primary;
    for (const px of [x - 39, x + 39]) {
      ctx.beginPath();
      ctx.arc(px, y - 22, 3, 0, Math.PI * 2);
      ctx.arc(px, y - 6, 3, 0, Math.PI * 2);
      ctx.arc(px, y + 10, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Heavy Stone Arch Lintels & Keystone Crest
    ctx.beginPath();
    ctx.arc(x, y - 42, 45, Math.PI, 0);
    ctx.arc(x, y - 42, 29, 0, Math.PI, true);
    ctx.closePath();
    fillStroke(ctx, stoneCol, INK, 2.6);

    // Keystone emblem at top of arch
    roundRectPath(ctx, x - 11, y - 93, 22, 18, 4);
    fillStroke(ctx, faction.primary, INK, 2.2);

    // Labels
    ctx.font = "bold 13.5px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 5;
    ctx.fillText("WAR-GATE", x, y - 103);
    ctx.font = "bold 11px 'Segoe UI', sans-serif";
    ctx.fillStyle = nearPortal ? "#fff6b3" : "#bcefff";
    ctx.fillText("Step into the Rift to Battle →", x, y + 52);
    ctx.restore();
  }

  function getPropSortY(p) {
    if (p.type === "building" || p.type === "cottage") return p.y + 36;
    if (p.type === "fountain") return p.y + 18;
    if (p.type === "tree") return p.y + 18;
    if (p.type === "banner" || p.type === "brazier") return p.y + 10;
    return p.y + 8;
  }

  // Legacy bulk helper (kept for compatibility)
  function drawProps(ctx, props, primary, accent, time) {
    props.forEach((p) => drawSingleProp(ctx, p, primary, accent, time));
  }

  // =========================================================================
  // SMOOTH 2.5D SOLID COLLISION (Buildings, Fountain, Tree Trunks, Boulders)
  // =========================================================================
  function pushCircleFromAABB(entity, r, minX, minY, maxX, maxY) {
    const cx = Math.max(minX, Math.min(entity.x, maxX));
    const cy = Math.max(minY, Math.min(entity.y, maxY));
    const dx = entity.x - cx;
    const dy = entity.y - cy;
    const d2 = dx * dx + dy * dy;
    if (d2 >= r * r) return;

    if (d2 > 0.0001) {
      const d = Math.sqrt(d2);
      entity.x += (dx / d) * (r - d);
      entity.y += (dy / d) * (r - d);
    } else {
      // Center inside box — push out nearest edge
      const left = entity.x - minX;
      const right = maxX - entity.x;
      const top = entity.y - minY;
      const bottom = maxY - entity.y;
      const m = Math.min(left, right, top, bottom);
      if (m === left) entity.x = minX - r;
      else if (m === right) entity.x = maxX + r;
      else if (m === top) entity.y = minY - r;
      else entity.y = maxY + r;
    }
  }

  function pushCircleFromCircle(entity, r, ox, oy, orad) {
    const dx = entity.x - ox;
    const dy = entity.y - oy;
    const minD = r + orad;
    const d2 = dx * dx + dy * dy;
    if (d2 >= minD * minD) return;
    const d = Math.sqrt(d2) || 0.01;
    entity.x += (dx / d) * (minD - d);
    entity.y += (dy / d) * (minD - d);
  }

  function resolveWorldCollisions(entity, radius, props, world) {
    for (const p of props) {
      if (p.type === "building" || p.type === "cottage") {
        const hw = p.hw || 58;
        // Collide only with the lower wall base so characters can walk behind upper roofs!
        pushCircleFromAABB(entity, radius, p.x - hw, p.y - 16, p.x + hw, p.y + 34);
      } else if (p.type === "fountain") {
        pushCircleFromCircle(entity, radius, p.x, p.y + 2, 53);
      } else if (p.type === "tree") {
        // Collide only with the tree trunk so characters can walk under/behind leafy canopies!
        pushCircleFromCircle(entity, radius, p.x, p.y + 12, 11);
      } else if (p.type === "stone") {
        pushCircleFromCircle(entity, radius, p.x, p.y + 2, (p.r || 16) * 0.65);
      }
    }
    entity.x = Math.max(40, Math.min(world.width - 40, entity.x));
    entity.y = Math.max(40, Math.min(world.height - 40, entity.y));
  }

  // Carved Wooden Plaza Signpost / Lore Board
  function drawSignpost(ctx, sp, faction, time, nearSign) {
    const x = sp.x;
    const y = sp.y;
    ctx.save();
    ctx.fillStyle = "rgba(10, 8, 14, 0.32)";
    ctx.beginPath();
    ctx.ellipse(x, y + 18, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Post
    roundRectPath(ctx, x - 3.5, y - 22, 7, 40, 2);
    fillStroke(ctx, "#664022", INK, 2.0);
    // Notice board panel
    roundRectPath(ctx, x - 19, y - 26, 38, 22, 3);
    fillStroke(ctx, "#8f5c30", INK, 2.2);
    // Pinned parchment note
    roundRectPath(ctx, x - 12, y - 22, 24, 14, 2);
    fillStroke(ctx, "#f5ead0", "#5e3e1e", 1.3);
    ctx.strokeStyle = "#8a6d4b";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 18); ctx.lineTo(x + 8, y - 18);
    ctx.moveTo(x - 8, y - 14); ctx.lineTo(x + 5, y - 14);
    ctx.stroke();

    if (nearSign) {
      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff4bd";
      ctx.shadowColor = "#000";
      ctx.shadowBlur = 4;
      ctx.fillText("Press F to read", x, y - 33);
    }
    ctx.restore();
  }

  // Ambient drifting pollen/ash motes, butterflies/fireflies & passing silhouetted birds
  function drawVillageAtmosphere(ctx, world, factionId, time) {
    const isSun = factionId === "sunforged";
    ctx.save();
    // 1. Drifting sunlit pollen / glowing ember motes
    for (let i = 0; i < 24; i++) {
      const mx = ((rngHash(i * 11 + 1) * world.width) + time * (isSun ? 14 : 20)) % world.width;
      const my = ((rngHash(i * 11 + 2) * world.height) - time * (isSun ? 8 : 26) + world.height * 4) % world.height;
      const a = 0.25 + Math.sin(time * 3 + i) * 0.18;
      ctx.fillStyle = isSun ? `rgba(255, 245, 180, ${a})` : `rgba(255, 145, 65, ${a})`;
      ctx.beginPath();
      ctx.arc(mx, my, isSun ? 2.2 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Fluttering butterflies (Sunforged) or glowing fireflies (Ashbound) near fountain plaza
    for (let i = 0; i < 6; i++) {
      const bx = 680 + Math.cos(time * (0.5 + i * 0.08) + i * 1.1) * (120 + (i % 3) * 55);
      const by = world.height / 2 + Math.sin(time * (0.7 + i * 0.1) + i * 1.7) * (85 + (i % 2) * 50);
      const flap = Math.abs(Math.sin(time * 14 + i));
      if (isSun) {
        ctx.fillStyle = i % 2 === 0 ? "#ffe26a" : "#9be8ff";
        ctx.beginPath();
        ctx.ellipse(bx - 3, by, 3.2 * flap + 0.8, 2.2, -0.3, 0, Math.PI * 2);
        ctx.ellipse(bx + 3, by, 3.2 * flap + 0.8, 2.2, 0.3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(255, 190, 80, ${0.4 + flap * 0.5})`;
        ctx.beginPath();
        ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Gentle silhouetted birds soaring overhead across the sanctuary
    for (let i = 0; i < 3; i++) {
      const bx = ((i * 580) + time * 42) % (world.width + 180) - 90;
      const by = 180 + i * 240 + Math.sin(time * 1.5 + i) * 28;
      const wf = Math.sin(time * 6 + i * 2) * 5;
      ctx.strokeStyle = isSun ? "rgba(40, 32, 24, 0.35)" : "rgba(25, 16, 18, 0.48)";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bx - 10, by - wf);
      ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 10, by - wf);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Crisp Circular Cartoon Mini-Map (screen space, bottom-right corner)
  function drawMinimap(ctx, vw, vh, world, props, villageState, trainer, player, faction, time) {
    const r = 64;
    const cx = vw - r - 20;
    const cy = vh - r - 22;
    const sx = (r * 1.75) / world.width;
    const sy = (r * 1.75) / world.height;
    const ox = cx - (world.width * sx) / 2;
    const oy = cy - (world.height * sy) / 2;

    ctx.save();
    // Outer frame shadow
    ctx.fillStyle = "rgba(8, 10, 18, 0.55)";
    ctx.beginPath();
    ctx.arc(cx, cy + 3, r + 4, 0, Math.PI * 2);
    ctx.fill();

    // Clip inside circle
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = faction.id === "sunforged" ? "#344a30" : "#2b2126";
    ctx.fill();
    ctx.clip();

    // Road stripe & plaza circle
    const roadY = oy + (world.height / 2) * sy;
    ctx.fillStyle = "rgba(220, 204, 168, 0.35)";
    ctx.fillRect(ox + 100 * sx, roadY - 6, (world.width - 190) * sx, 12);
    ctx.beginPath();
    ctx.arc(ox + 680 * sx, roadY, 16, 0, Math.PI * 2);
    ctx.fill();

    // Buildings & Fountain
    for (const p of props) {
      if (p.type === "building" || p.type === "cottage") {
        ctx.fillStyle = faction.id === "sunforged" ? "#c25c42" : "#6e2e2a";
        ctx.fillRect(ox + p.x * sx - 5, oy + p.y * sy - 4, 10, 8);
      } else if (p.type === "fountain") {
        ctx.fillStyle = faction.id === "sunforged" ? "#5ecff2" : "#ff8a3d";
        ctx.beginPath();
        ctx.arc(ox + p.x * sx, oy + p.y * sy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Chest, Elder, Trainer, War-Gate icons
    if (villageState) {
      if (!villageState.chest.opened) {
        ctx.fillStyle = "#ffe066";
        ctx.fillRect(ox + villageState.chest.x * sx - 3, oy + villageState.chest.y * sy - 3, 6, 6);
      }
      ctx.fillStyle = "#69e0ff";
      ctx.beginPath();
      ctx.arc(ox + villageState.portal.x * sx, oy + villageState.portal.y * sy, 5 + Math.sin(time * 5) * 0.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffe88a";
      ctx.fillText("?", ox + villageState.elder.x * sx, oy + villageState.elder.y * sy);
    }

    if (trainer) {
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffd24d";
      ctx.fillText("!", ox + trainer.x * sx, oy + trainer.y * sy);
    }

    // Player bright white-gold dot
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#141726";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(ox + player.x * sx, oy + player.y * sy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // Gold compass ring border
    ctx.save();
    ctx.strokeStyle = "#d4ad55";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = "bold 9px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f6d584";
    ctx.fillText("N", cx, cy - r + 10);
    ctx.restore();
  }

  // =========================================================================
  // UPGRADED "WOW" THEMED DUNGEON ARENA (Light shafts, rune mosaic, masonry, waterfalls & braziers)
  // =========================================================================
  const arenaImgs = {};
  function getArenaImg(expId) {
    if (!expId || typeof Image === "undefined") return null;
    if (!arenaImgs[expId]) {
      const img = new Image();
      img.src = `assets/arenas/${expId}.jpg`;
      arenaImgs[expId] = img;
    }
    const img = arenaImgs[expId];
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  function drawDungeonArena(ctx, world, expCfg, factionId, time) {
    const th = (expCfg && expCfg.theme) || {
      floor: "#4e6141", floorAlt: "#455639", wall: "#2e2c26",
      wallTop: "#4d783d", accent: "#7ee3a2", glow: "#ffe484",
      water: "#3eb0cc", crystal: "#63c95b"
    };
    const w = world.width;
    const h = world.height;
    const ax = w / 2;
    const cy = h / 2 + 24;

    const bgImg = getArenaImg(expCfg && expCfg.id);
    if (bgImg) {
      // Full-screen cover crop of the illustrated dungeon battleground artwork
      const iw = bgImg.naturalWidth;
      const ih = bgImg.naturalHeight;
      const scale = Math.max(w / iw, h / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.drawImage(bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);

      // Subtle atmospheric center glow + soft combat-readability vignette
      const vig = ctx.createRadialGradient(ax, cy, Math.min(w, h) * 0.22, ax, cy, Math.max(w, h) * 0.65);
      vig.addColorStop(0, "rgba(0, 0, 0, 0)");
      vig.addColorStop(1, "rgba(8, 6, 14, 0.36)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // Volumetric shimmering light shaft from the north archway
      ctx.save();
      const shaft = ctx.createLinearGradient(ax, 40, ax, h * 0.65);
      shaft.addColorStop(0, th.glow);
      shaft.addColorStop(1, "rgba(255,255,255,0)");
      ctx.globalAlpha = 0.10 + Math.sin(time * 1.8) * 0.03;
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(ax - 75, 20);
      ctx.lineTo(ax + 75, 20);
      ctx.lineTo(ax + 240, h * 0.72);
      ctx.lineTo(ax - 240, h * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Animated subtle floating combat rune ring
      const medR = Math.min(185, Math.min(w, h) * 0.25);
      ctx.save();
      ctx.translate(ax, cy);
      ctx.strokeStyle = th.accent;
      ctx.globalAlpha = 0.16 + Math.sin(time * 2.2) * 0.06;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([14, 12]);
      ctx.lineDashOffset = -time * 16;
      ctx.beginPath(); ctx.arc(0, 0, medR, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Drifting glowing embers / spores / storm motes
      for (let i = 0; i < 28; i++) {
        const sx = 60 + ((rngHash(i * 13 + 3) * (w - 120) + time * (12 + (i % 4) * 4)) % (w - 120));
        const sy = 90 + ((rngHash(i * 13 + 5) * (h - 140) - time * (8 + (i % 3) * 4) + h * 4) % (h - 140));
        ctx.fillStyle = i % 2 === 0 ? th.glow : th.accent;
        ctx.globalAlpha = 0.34 + Math.sin(time * 3.8 + i) * 0.22;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      return;
    }

    // 1. Rich cave/courtyard floor base with radial depth glow from center clearing
    ctx.fillStyle = th.floor;
    ctx.fillRect(0, 0, w, h);
    const floorGlow = ctx.createRadialGradient(ax, cy, 40, ax, cy, Math.max(w, h) * 0.62);
    floorGlow.addColorStop(0, "rgba(255, 255, 255, 0.09)");
    floorGlow.addColorStop(0.6, "rgba(0, 0, 0, 0.02)");
    floorGlow.addColorStop(1, "rgba(6, 5, 12, 0.42)");
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, 0, w, h);

    // Subtle beveled flagstones scattered across the battleground
    for (let i = 0; i < 48; i++) {
      const fx = 84 + rngHash(i * 7 + 1) * (w - 168);
      const fy = 128 + rngHash(i * 7 + 2) * (h - 200);
      const fw = 34 + rngHash(i + 3) * 32;
      const fh = 18 + rngHash(i + 4) * 16;
      ctx.fillStyle = i % 2 === 0 ? th.floorAlt : "rgba(255, 255, 255, 0.045)";
      roundRectPath(ctx, fx - fw / 2, fy - fh / 2, fw, fh, 6);
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 0, 0, 0.14)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Center processional walkway leading down from the north cave archway
    ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
    roundRectPath(ctx, ax - 76, 92, 152, h - 130, 52);
    ctx.fill();
    ctx.strokeStyle = th.accent;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 2;
    roundRectPath(ctx, ax - 66, 96, 132, h - 138, 46);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Ornate central inlaid combat rune medallion
    const medR = Math.min(185, Math.min(w, h) * 0.25);
    ctx.save();
    ctx.translate(ax, cy);
    ctx.strokeStyle = th.accent;
    ctx.globalAlpha = 0.28 + Math.sin(time * 2.2) * 0.08;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, medR, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, medR * 0.78, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([12, 10]);
    ctx.lineDashOffset = -time * 18;
    ctx.beginPath(); ctx.arc(0, 0, medR * 0.56, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    // 8 compass rune spokes
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * medR * 0.58, Math.sin(a) * medR * 0.58);
      ctx.lineTo(Math.cos(a) * medR * 0.76, Math.sin(a) * medR * 0.76);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Deep 2.5D Wall Drop Shadows onto the floor
    const nShadow = ctx.createLinearGradient(0, 108, 0, 168);
    nShadow.addColorStop(0, "rgba(0, 0, 0, 0.52)");
    nShadow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = nShadow;
    ctx.fillRect(58, 108, w - 116, 60);

    // 3. Sculpted Multi-Layer Rock/Castle Border Walls
    ctx.fillStyle = th.wall;
    ctx.fillRect(0, 0, w, 108);      // North back wall
    ctx.fillRect(0, 0, 58, h);       // West cliff wall
    ctx.fillRect(w - 58, 0, 58, h);  // East cliff wall
    ctx.fillRect(0, h - 42, w, 42);  // South ledge wall

    // Beveled stone masonry courses along the north wall
    for (let row = 0; row < 2; row++) {
      const ry = row === 0 ? 12 : 58;
      const off = row === 0 ? 0 : 34;
      for (let x = -16 + off; x < w + 16; x += 72) {
        ctx.fillStyle = row === 0 ? th.wall : th.wallTop;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        roundRectPath(ctx, x, ry + Math.sin(x * 0.04) * 3, 66, 46, 7);
        ctx.fill();
        ctx.stroke();
        // Top highlight bevel
        ctx.fillStyle = "rgba(255, 255, 255, 0.09)";
        ctx.fillRect(x + 6, ry + 5 + Math.sin(x * 0.04) * 3, 54, 6);
      }
    }
    // Side rock facets with bevel highlight
    for (let y = 90; y < h - 40; y += 70) {
      for (const sx of [0, w - 58]) {
        ctx.fillStyle = th.wallTop;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.3;
        roundRectPath(ctx, sx + 4, y, 50, 64, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
        ctx.fillRect(sx + 10, y + 6, 38, 6);
      }
    }
    // Hanging stalactites / vines along north cliff overhang
    for (let x = 80; x < w - 80; x += 110) {
      if (Math.abs(x - ax) < 155) continue;
      const len = 18 + (Math.sin(x * 0.2) * 0.5 + 0.5) * 20;
      ctx.beginPath();
      ctx.moveTo(x - 10, 102);
      ctx.lineTo(x, 102 + len);
      ctx.lineTo(x + 10, 102);
      ctx.closePath();
      fillStroke(ctx, th.wallTop, INK, 1.8);
    }

    // 4. Dramatic Volumetric Light Shafts streaming from North Archway!
    ctx.save();
    const beamG = ctx.createLinearGradient(ax, 60, ax, h * 0.65);
    beamG.addColorStop(0, th.glow);
    beamG.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = beamG;
    ctx.globalAlpha = 0.14 + Math.sin(time * 1.8) * 0.03;
    ctx.beginPath();
    ctx.moveTo(ax - 55, 86);
    ctx.lineTo(ax + 55, 86);
    ctx.lineTo(ax + 210, h * 0.65);
    ctx.lineTo(ax - 210, h * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 5. Grand Carved Stone Cave Archway dead-center on the North Wall!
    ctx.fillStyle = "#0b0912";
    ctx.beginPath();
    ctx.arc(ax, 92, 64, Math.PI, 0);
    ctx.lineTo(ax + 64, 114);
    ctx.lineTo(ax - 64, 114);
    ctx.closePath();
    fillStroke(ctx, "#0b0912", INK, 3);

    // Thick sculpted keystone archway rim
    ctx.strokeStyle = th.wallTop;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(ax, 92, 70, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ax, 92, 79, Math.PI, 0);
    ctx.stroke();
    // Glowing Keystone crest
    roundRectPath(ctx, ax - 14, 10, 28, 22, 5);
    fillStroke(ctx, th.crystal, INK, 2.2);

    // 6. Animated Twin Corner Waterfalls / Lava Cascades + Glowing Crystal Pillars & Flickering Braziers!
    for (const side of [-1, 1]) {
      const wx = side < 0 ? 116 : w - 116;
      const flowPulse = 0.78 + Math.sin(time * 5 + side) * 0.12;
      ctx.save();
      ctx.fillStyle = th.water;
      ctx.globalAlpha = flowPulse;
      ctx.fillRect(wx - 24, 16, 48, 102);
      // Animated falling foam streaks
      ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
      for (let s = 0; s < 3; s++) {
        const fy = 18 + ((time * 95 + s * 34) % 90);
        ctx.fillRect(wx - 16 + s * 13, fy, 4, 18);
      }
      // Pool + rippling splash ring
      ctx.fillStyle = th.water;
      ctx.beginPath();
      ctx.ellipse(wx, 120, 48, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      const rp = (time * 0.9 + (side < 0 ? 0 : 0.5)) % 1;
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - rp) * 0.55})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(wx, 120, 14 + rp * 32, 6 + rp * 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Flanking carved Crystal Pedestals beside the archway!
      const cx = ax + side * 122;
      const cy = 100;
      roundRectPath(ctx, cx - 24, cy - 30, 48, 48, 6);
      fillStroke(ctx, th.wall, INK, 2.6);
      ctx.save();
      ctx.shadowColor = th.crystal;
      ctx.shadowBlur = 20 + Math.sin(time * 3.5 + side) * 6;
      for (const [ox, hC, wC] of [[-12, 34, 13], [0, 52, 18], [12, 30, 13]]) {
        ctx.beginPath();
        ctx.moveTo(cx + ox - wC / 2, cy - 24);
        ctx.lineTo(cx + ox, cy - 24 - hC);
        ctx.lineTo(cx + ox + wC / 2, cy - 24);
        ctx.closePath();
        fillStroke(ctx, th.crystal, INK, 2);
      }
      ctx.restore();

      // Flickering wall braziers along outer flanks
      const bx = side < 0 ? 84 : w - 84;
      const by = h * 0.52;
      const flk = 9 + Math.sin(time * 12 + side) * 2.5;
      const bg = ctx.createRadialGradient(bx, by, 4, bx, by, 85);
      bg.addColorStop(0, "rgba(255, 210, 120, 0.35)");
      bg.addColorStop(1, "rgba(255, 110, 30, 0)");
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(bx, by, 85, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffaa40";
      ctx.beginPath(); ctx.arc(bx, by, flk, 0, Math.PI * 2); ctx.fill();
    }

    // Corner glowing mushroom / crystal clusters
    for (const [mx, my] of [[80, h - 62], [w - 80, h - 62], [92, 168], [w - 92, 168]]) {
      ctx.save();
      ctx.fillStyle = th.crystal;
      ctx.shadowColor = th.crystal;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(mx, my - 8, 10, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ede6d6";
      ctx.fillRect(mx - 3.5, my - 8, 7, 11);
      ctx.restore();
    }

    // Ambient floating fireflies / dust sparkles
    for (let i = 0; i < 24; i++) {
      const sx = 90 + ((rngHash(i * 13 + 3) * (w - 180) + time * 14) % (w - 180));
      const sy = 120 + ((rngHash(i * 13 + 5) * (h - 200) - time * 9 + h * 4) % (h - 200));
      ctx.fillStyle = th.glow;
      ctx.globalAlpha = 0.28 + Math.sin(time * 4 + i) * 0.2;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.3 + (i % 2) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Circular Armed / Warning / Active Floor Spike Trap (just like Prism Caverns screenshot!)
  function drawSpikeTrap(ctx, tr, time) {
    const x = tr.x;
    const y = tr.y;
    const r = tr.r || 32;
    const armed = tr.state === "warn";
    const active = tr.state === "active";

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.68, 0, 0, Math.PI * 2);
    ctx.fillStyle = active ? "#7d2020" : armed ? "rgba(180, 50, 40, 0.55)" : "rgba(18, 28, 38, 0.85)";
    ctx.fill();
    ctx.strokeStyle = active || armed ? "#ff6b52" : "#6ee7ff";
    ctx.lineWidth = active || armed ? 3 : 2.2;
    ctx.stroke();

    // Inner dashed rune ring
    ctx.strokeStyle = active || armed ? "rgba(255, 190, 160, 0.75)" : "rgba(130, 235, 255, 0.55)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.78, r * 0.52, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Metallic spikes (short when idle, tall & sharp when active!)
    const sh = active ? 17 : armed ? 8 + Math.sin(time * 24) * 3 : 5;
    for (let i = -2; i <= 2; i++) {
      const sx = x + i * 9;
      ctx.beginPath();
      ctx.moveTo(sx - 4, y + 3);
      ctx.lineTo(sx, y + 3 - sh);
      ctx.lineTo(sx + 4, y + 3);
      ctx.closePath();
      ctx.fillStyle = active ? "#e8eef5" : "#6ebad4";
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Smashable wooden dungeon crate (+gold!)
  function drawCrate(ctx, c) {
    if (c.broken) return;
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + 15, 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    roundRectPath(ctx, c.x - 14, c.y - 14, 28, 28, 3);
    fillStroke(ctx, "#9e6331", INK, 2.3);
    ctx.strokeStyle = "#5c3515";
    ctx.lineWidth = 2.2;
    ctx.strokeRect(c.x - 10, c.y - 10, 20, 20);
    ctx.beginPath();
    ctx.moveTo(c.x - 10, c.y + 10);
    ctx.lineTo(c.x + 10, c.y - 10);
    ctx.stroke();
    ctx.restore();
  }

  // Glowing Red/Amber Enemy Telegraph Warning (line or circle before hit!)
  function drawTelegraph(ctx, tg) {
    const pct = Math.max(0, Math.min(1, 1 - tg.life / tg.maxLife));
    ctx.save();
    if (tg.kind === "line") {
      ctx.strokeStyle = `rgba(255, 70, 60, ${0.28 + pct * 0.42})`;
      ctx.lineWidth = (tg.width || 28);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tg.x1, tg.y1);
      ctx.lineTo(tg.x2, tg.y2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 220, 160, ${0.4 + pct * 0.5})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = `rgba(255, 65, 55, ${0.14 + pct * 0.25})`;
      ctx.beginPath();
      ctx.arc(tg.x, tg.y, tg.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 110, 85, ${0.5 + pct * 0.45})`;
      ctx.lineWidth = 3;
      ctx.stroke();
      // Filling inner countdown ring
      ctx.strokeStyle = "rgba(255, 230, 160, 0.85)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(tg.x, tg.y, tg.r * pct, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Shimmering Post-Boss Treasure Vault Chest
  function drawVaultChest(ctx, ch, time, isNear) {
    const tierCol = ch.rarity === "epic" ? "#c97aff" : ch.rarity === "rare" ? "#5ecff2" : "#ffd24d";
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.ellipse(ch.x, ch.y + 15, 28, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    if (!ch.opened) {
      ctx.fillStyle = tierCol;
      ctx.globalAlpha = 0.22 + Math.sin(time * 5 + ch.x) * 0.08;
      ctx.beginPath();
      ctx.arc(ch.x, ch.y, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      roundRectPath(ctx, ch.x - 22, ch.y - 7, 44, 21, 5);
      fillStroke(ctx, ch.rarity === "epic" ? "#51286e" : ch.rarity === "rare" ? "#1d4f6e" : "#8f5422", INK, 2.5);
      ctx.beginPath();
      ctx.moveTo(ch.x - 23, ch.y - 6);
      ctx.quadraticCurveTo(ch.x - 23, ch.y - 22, ch.x, ch.y - 22);
      ctx.quadraticCurveTo(ch.x + 23, ch.y - 22, ch.x + 23, ch.y - 6);
      ctx.closePath();
      fillStroke(ctx, ch.rarity === "epic" ? "#6d3494" : ch.rarity === "rare" ? "#267099" : "#b06a2c", INK, 2.5);
      ctx.fillStyle = tierCol;
      ctx.fillRect(ch.x - 14, ch.y - 20, 4.5, 32);
      ctx.fillRect(ch.x + 9.5, ch.y - 20, 4.5, 32);
      roundRectPath(ctx, ch.x - 5.5, ch.y - 10, 11, 11, 2.5);
      fillStroke(ctx, tierCol, INK, 1.8);
      ctx.font = "bold 11.5px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = isNear ? "#ffffff" : tierCol;
      ctx.fillText(isNear ? `Press F (${ch.label})` : ch.label, ch.x, ch.y - 29);
    } else {
      roundRectPath(ctx, ch.x - 22, ch.y - 6, 44, 20, 4);
      fillStroke(ctx, "#523522", INK, 2.2);
      ctx.font = "bold 10.5px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#b7b0a0";
      ctx.fillText("Looted", ch.x, ch.y - 18);
    }
    ctx.restore();
  }

  return {
    drawStorySlide,
    buildStageProps,
    drawGround,
    drawDungeonArena,
    drawTelegraph,
    drawVaultChest,
    drawSpikeTrap,
    drawCrate,
    drawProps,
    drawSingleProp,
    drawChest,
    drawWarGate,
    drawSignpost,
    drawVillageAtmosphere,
    drawMinimap,
    getPropSortY,
    resolveWorldCollisions
  };
})();
