// Rift Warriors — Crisp Fantasy Cartoon Character & Creature Renderer
// Bold ink outlines, cel-shaded colors, blinking eyes, walking legs, capes, and animated weapons

const CartoonSprites = (() => {
  const INK = "#1b1210";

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

  function fillStroke(ctx, fill, stroke = INK, lw = 2.2) {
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

  function drawShadow(ctx, x, y, rx, ry, alpha = 0.34) {
    ctx.save();
    ctx.fillStyle = `rgba(10, 8, 14, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function isBlinking(time, seed = 0) {
    const cycle = (time * 0.85 + seed * 1.73) % 4.2;
    return cycle > 4.03;
  }

  // Expressive cartoon eyes (supports friendly, heroic, wise, fierce, glowing)
  function drawEyes(ctx, ox, oy, time, seed, style = "friendly", glowColor = null) {
    const blink = isBlinking(time, seed);
    ctx.save();
    if (blink && style !== "glowing") {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ox - 5.5, oy); ctx.lineTo(ox - 1.8, oy);
      ctx.moveTo(ox + 1.8, oy); ctx.lineTo(ox + 5.5, oy);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (style === "glowing") {
      ctx.fillStyle = glowColor || "#ffae38";
      ctx.shadowColor = glowColor || "#ff6a00";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.ellipse(ox - 3.6, oy, 2.5, 1.8, 0.18, 0, Math.PI * 2);
      ctx.ellipse(ox + 3.6, oy, 2.5, 1.8, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#fff7cc";
      ctx.beginPath();
      ctx.arc(ox - 3.6, oy, 1.0, 0, Math.PI * 2);
      ctx.arc(ox + 3.6, oy, 1.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // White sclera + dark pupil + bright catchlight
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(ox - 3.6, oy, 2.4, 2.7, 0, 0, Math.PI * 2);
    ctx.ellipse(ox + 3.6, oy, 2.4, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#201512";
    ctx.beginPath();
    ctx.arc(ox - 3.3, oy + 0.2, 1.55, 0, Math.PI * 2);
    ctx.arc(ox + 3.9, oy + 0.2, 1.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ox - 3.9, oy - 0.6, 0.65, 0, Math.PI * 2);
    ctx.arc(ox + 3.3, oy - 0.6, 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Eyebrows
    if (style === "fierce" || style === "heroic") {
      ctx.strokeStyle = style === "fierce" ? "#261310" : "#5c3b1e";
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      const tilt = style === "fierce" ? 1.8 : 1.0;
      ctx.beginPath();
      ctx.moveTo(ox - 6.2, oy - 3.8 - tilt * 0.4);
      ctx.lineTo(ox - 1.5, oy - 2.4 + tilt * 0.3);
      ctx.moveTo(ox + 6.2, oy - 3.8 - tilt * 0.4);
      ctx.lineTo(ox + 1.5, oy - 2.4 + tilt * 0.3);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Cartoon walking boots & legs
  function drawBoots(ctx, footY, spread, stride, bootColor, legColor, scale = 1) {
    const lSwing = Math.sin(stride) * 4.5 * scale;
    const rSwing = -lSwing;
    const lLift = Math.max(0, -Math.cos(stride)) * 2.5 * scale;
    const rLift = Math.max(0, Math.cos(stride)) * 2.5 * scale;

    for (const side of [-1, 1]) {
      const sx = side * spread + (side < 0 ? lSwing : rSwing);
      const sy = footY - (side < 0 ? lLift : rLift);
      // Leg
      ctx.fillStyle = legColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundRectPath(ctx, sx - 3.5 * scale, sy - 11 * scale, 7 * scale, 9 * scale, 2.5);
      ctx.fill();
      ctx.stroke();
      // Rounded cartoon boot
      roundRectPath(ctx, sx - 4.5 * scale, sy - 4.5 * scale, 10 * scale, 5.5 * scale, 2.8);
      fillStroke(ctx, bootColor, INK, 2);
    }
  }

  // =========================================================================
  // 1. PLAYABLE HERO (Sunforged Dawn Champion & Ashbound Ember Warlord)
  // =========================================================================
  function drawHero(ctx, player, faction, time, isMoving) {
    const isSun = faction.id === "sunforged";
    const x = player.x;
    const y = player.y;
    const facing = Math.cos(player.angle) >= 0 ? 1 : -1;
    const stride = isMoving ? time * 12 : 0;
    const bob = isMoving ? Math.abs(Math.sin(stride)) * 2.5 : Math.sin(time * 3.2) * 1.3;

    // Ground shadow
    drawShadow(ctx, x, y + 19, 21, 8.5, 0.4);

    // Radiant Ward / Shield Bubble
    if (player.shield > 0) {
      ctx.save();
      const pulse = 1 + Math.sin(time * 6) * 0.04;
      const sg = ctx.createRadialGradient(x, y - 4, 8, x, y - 4, 34 * pulse);
      sg.addColorStop(0, "rgba(255, 245, 190, 0.05)");
      sg.addColorStop(0.75, isSun ? "rgba(255, 224, 120, 0.28)" : "rgba(255, 120, 60, 0.28)");
      sg.addColorStop(1, "rgba(255, 240, 170, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(x, y - 4, 34 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = faction.secondary;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -time * 24;
      ctx.beginPath();
      ctx.arc(x, y - 4, 29 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(x, y - bob);

    // Billowing hero cape behind body
    ctx.save();
    ctx.scale(facing, 1);
    const capeWave = Math.sin(time * (isMoving ? 10 : 4.2)) * (isMoving ? 6 : 3);
    ctx.beginPath();
    ctx.moveTo(-7, -10);
    ctx.quadraticCurveTo(-22, 2 + capeWave * 0.4, -24 + capeWave, 16);
    ctx.lineTo(-7 + capeWave * 0.5, 17);
    ctx.quadraticCurveTo(-4, 5, -2, -8);
    ctx.closePath();
    fillStroke(ctx, isSun ? "#b8292f" : "#5e1914", INK, 2.2);
    // Cape gold/ember trim
    ctx.strokeStyle = isSun ? "#ffd86b" : "#ff7b3d";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-22 + capeWave, 15);
    ctx.lineTo(-8 + capeWave * 0.5, 16);
    ctx.stroke();
    ctx.restore();

    // Boots & legs
    drawBoots(
      ctx,
      19 + bob * 0.35,
      6.5,
      stride,
      isSun ? "#8c6229" : "#2b1d1b",
      isSun ? "#3d5582" : "#3b2825",
      1.0
    );

    ctx.save();
    ctx.scale(facing, 1);

    // Armored torso & surcoat
    roundRectPath(ctx, -12, -9, 24, 21, 6);
    fillStroke(ctx, isSun ? "#e8ecf5" : "#362c30", INK, 2.3);

    // Tabard / chestplate center
    ctx.beginPath();
    ctx.moveTo(-7, -8);
    ctx.lineTo(7, -8);
    ctx.lineTo(5.5, 12);
    ctx.lineTo(-5.5, 12);
    ctx.closePath();
    fillStroke(ctx, isSun ? "#2f579c" : "#7a2018", INK, 1.8);

    // Chest emblem (Golden Sun / Molten Core)
    if (isSun) {
      ctx.fillStyle = "#ffd659";
      ctx.beginPath();
      ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#ff8533";
      ctx.shadowColor = "#ff5500";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(0, -4.5);
      ctx.lineTo(3.8, 0);
      ctx.lineTo(0, 4.5);
      ctx.lineTo(-3.8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Belt & buckle
    ctx.fillStyle = "#4a301d";
    ctx.fillRect(-11, 6, 22, 4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-11, 6, 22, 4);
    ctx.fillStyle = "#ffd257";
    ctx.fillRect(-2.8, 5.5, 5.6, 5);

    // Shoulder pauldrons
    for (const sx of [-12.5, 12.5]) {
      ctx.beginPath();
      ctx.arc(sx, -5.5, 6.2, Math.PI * 0.85, Math.PI * 2.15);
      ctx.closePath();
      fillStroke(ctx, isSun ? "#f5c84c" : "#4f3f45", INK, 2.1);
      if (!isSun) {
        // Ashbound shoulder spike
        ctx.beginPath();
        ctx.moveTo(sx + (sx < 0 ? -2 : 2), -10);
        ctx.lineTo(sx + (sx < 0 ? -6 : 6), -16);
        ctx.lineTo(sx + (sx < 0 ? 2 : -2), -10);
        ctx.closePath();
        fillStroke(ctx, "#d95a2b", INK, 1.7);
      }
    }

    // Off-hand shield on back/front hip
    ctx.save();
    ctx.translate(-12, 2);
    if (isSun) {
      // Golden Sunforged kite shield
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.lineTo(6, -8);
      ctx.lineTo(5, 3);
      ctx.lineTo(0, 10);
      ctx.lineTo(-5, 3);
      ctx.closePath();
      fillStroke(ctx, "#f5c84c", INK, 2.1);
      ctx.fillStyle = "#2f579c";
      ctx.beginPath();
      ctx.arc(0, -1, 3.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Spiked obsidian buckler
      ctx.beginPath();
      ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
      fillStroke(ctx, "#3d2f33", INK, 2.1);
      ctx.fillStyle = "#ff6d33";
      ctx.beginPath();
      ctx.arc(0, 0, 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Cartoon Head & Helmet
    if (isSun) {
      // Warm face under open-faced paladin winged helm
      ctx.beginPath();
      ctx.arc(1, -18, 10.5, 0, Math.PI * 2);
      fillStroke(ctx, "#f6d2b2", INK, 2.2);

      drawEyes(ctx, 2.5, -17.2, time, 0.3, "heroic");

      // Golden-steel paladin helm dome & cheekguards
      ctx.beginPath();
      ctx.arc(0.5, -20, 11.2, Math.PI * 0.96, Math.PI * 2.08);
      ctx.lineTo(11, -14);
      ctx.lineTo(8, -14);
      ctx.lineTo(7, -20);
      ctx.lineTo(-4, -20);
      ctx.lineTo(-6, -12);
      ctx.lineTo(-10.8, -13);
      ctx.closePath();
      fillStroke(ctx, "#dce3f0", INK, 2.2);

      // Golden crown crest & mini helm wings
      ctx.beginPath();
      ctx.moveTo(-2, -31);
      ctx.lineTo(1, -37);
      ctx.lineTo(4, -31);
      ctx.closePath();
      fillStroke(ctx, "#ffd24d", INK, 1.8);

      // Side feather wing on helm
      ctx.beginPath();
      ctx.moveTo(-9, -22);
      ctx.lineTo(-18, -29);
      ctx.lineTo(-15, -22);
      ctx.lineTo(-19, -19);
      ctx.lineTo(-9, -17);
      ctx.closePath();
      fillStroke(ctx, "#ffe17d", INK, 1.8);
    } else {
      // Ashbound horned obsidian warhelm + glowing ember eyes
      ctx.beginPath();
      ctx.arc(0.5, -18.5, 11, 0, Math.PI * 2);
      fillStroke(ctx, "#2e2428", INK, 2.3);

      // Faceplate visor opening
      roundRectPath(ctx, -4, -21, 12.5, 6.8, 2.5);
      fillStroke(ctx, "#140d0f", "#594347", 1.4);
      drawEyes(ctx, 2.4, -17.6, time, 0.7, "glowing", "#ff842b");

      // Curved volcanic horns
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 7, -25);
        ctx.quadraticCurveTo(side * 17, -29, side * 15, -38);
        ctx.quadraticCurveTo(side * 10, -32, side * 3, -28);
        ctx.closePath();
        fillStroke(ctx, "#d9cbb8", INK, 2.0);
      }
      // Fiery plume
      ctx.beginPath();
      ctx.moveTo(-2, -29);
      ctx.quadraticCurveTo(-8, -39, -14, -34);
      ctx.quadraticCurveTo(-8, -29, -3, -27);
      ctx.closePath();
      fillStroke(ctx, "#ff5c2b", INK, 1.8);
    }

    ctx.restore(); // undo facing flip so weapon aims at true cursor angle!

    // Animated Weapon Aimed at Cursor (with snappy swing arc + visible Forge upgrade glow!)
    const wTier = player.weaponTier || 0;
    const aTier = player.armorTier || 0;
    if (aTier > 0) {
      ctx.save();
      ctx.globalAlpha = 0.14 + aTier * 0.06 + Math.sin(time * 4) * 0.04;
      ctx.strokeStyle = isSun ? "#ffe28a" : "#ff884d";
      ctx.lineWidth = 2 + aTier * 0.8;
      ctx.beginPath();
      ctx.ellipse(0, 2, 16 + aTier * 2, 22 + aTier * 1.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const swingProg = player.attackCd > 0 ? player.attackCd / 0.34 : 0;
    const swingOffset = swingProg > 0 ? Math.sin(swingProg * Math.PI) * 1.35 * facing : 0;
    const wepAngle = player.angle + swingOffset;

    ctx.save();
    ctx.translate(Math.cos(player.angle) * 6, -1 + Math.sin(player.angle) * 4);
    ctx.rotate(wepAngle);

    if (wTier > 0) {
      ctx.shadowColor = isSun ? "#ffe270" : "#ff6622";
      ctx.shadowBlur = 7 + wTier * 6;
    }

    if (isSun) {
      // Radiant Sunforged Greatsword
      // Guard & hilt
      ctx.fillStyle = "#6e4423";
      ctx.fillRect(2, -2, 7, 4);
      // Blade
      ctx.beginPath();
      ctx.moveTo(10, -3.6);
      ctx.lineTo(31, -2.4);
      ctx.lineTo(37, 0);
      ctx.lineTo(31, 2.4);
      ctx.lineTo(10, 3.6);
      ctx.closePath();
      fillStroke(ctx, "#fff6d6", INK, 2.0);
      // Golden fuller & crossguard
      ctx.fillStyle = "#f5c445";
      ctx.fillRect(11, -1.2, 18, 2.4);
      roundRectPath(ctx, 7.5, -7.5, 4.2, 15, 2);
      fillStroke(ctx, "#ffd24d", INK, 1.8);
    } else {
      // Ashbound Molten Obsidian Battleaxe
      roundRectPath(ctx, 2, -2.2, 28, 4.4, 2);
      fillStroke(ctx, "#5c3422", INK, 1.9);
      // Double-crescent volcanic axe head
      ctx.beginPath();
      ctx.moveTo(19, -2);
      ctx.quadraticCurveTo(25, -14, 34, -10);
      ctx.quadraticCurveTo(37, 0, 34, 10);
      ctx.quadraticCurveTo(25, 14, 19, 2);
      ctx.closePath();
      fillStroke(ctx, "#3d3236", INK, 2.1);
      // Glowing molten edge
      ctx.strokeStyle = "#ff7733";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(32.5, -9);
      ctx.quadraticCurveTo(35.5, 0, 32.5, 9);
      ctx.stroke();
    }
    // Cartoon armoured gauntlet gripping hilt
    ctx.beginPath();
    ctx.arc(5, 0, 4.2, 0, Math.PI * 2);
    fillStroke(ctx, isSun ? "#f5c84c" : "#57464b", INK, 1.8);
    ctx.restore();

    ctx.restore();
  }

  // =========================================================================
  // 2. FRIENDLY VILLAGE TOWNSFOLK (Blacksmith, Innkeeper, Scout)
  // =========================================================================
  function drawVillagerNPC(ctx, v, vx, vy, facing, isMoving, faction, time) {
    const isSun = faction.id === "sunforged";
    const role = (v.role || v.name || "").toLowerCase();
    const stride = isMoving ? time * 8.5 + v.phase : 0;
    const bob = isMoving ? Math.abs(Math.sin(stride)) * 2.2 : Math.sin(time * 2.8 + v.phase) * 1.1;

    drawShadow(ctx, vx, vy + 17, 15, 6.5, 0.32);

    ctx.save();
    ctx.translate(vx, vy - bob);

    // Legs & boots
    drawBoots(ctx, 17 + bob * 0.3, 5, stride, "#543520", "#3a3330", 0.88);

    ctx.save();
    ctx.scale(facing, 1);

    // Role back cloak (Scout)
    if (role.includes("scout")) {
      const sway = Math.sin(time * 4 + v.phase) * 2.5;
      ctx.beginPath();
      ctx.moveTo(-5, -9);
      ctx.lineTo(-17 + sway, 12);
      ctx.lineTo(-4 + sway * 0.5, 13);
      ctx.closePath();
      fillStroke(ctx, isSun ? "#3d6b35" : "#592822", INK, 2);
    }

    // Tunic / torso
    roundRectPath(ctx, -10.5, -8, 21, 18.5, 5.5);
    fillStroke(ctx, v.tunic, INK, 2.1);

    if (role.includes("blacksmith")) {
      // Heavy leather smithing apron
      roundRectPath(ctx, -7.5, -5, 15, 15.5, 3);
      fillStroke(ctx, "#6e4124", INK, 1.8);
    } else if (role.includes("innkeeper")) {
      // Cream waist apron & vest buttons
      ctx.beginPath();
      ctx.moveTo(-7.5, 1);
      ctx.lineTo(7.5, 1);
      ctx.lineTo(8.5, 10.5);
      ctx.lineTo(-8.5, 10.5);
      ctx.closePath();
      fillStroke(ctx, "#f5ead6", INK, 1.7);
    } else {
      // Leather cross-strap
      ctx.strokeStyle = "#54331d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-8, -7);
      ctx.lineTo(8, 8);
      ctx.stroke();
    }

    // Cartoon Head
    const skin = isSun ? "#f5cfa8" : "#e3bfa4";
    ctx.beginPath();
    ctx.arc(0.5, -16.5, 9.8, 0, Math.PI * 2);
    fillStroke(ctx, skin, INK, 2.1);

    // Rosy friendly cheeks & smile
    ctx.fillStyle = "rgba(235, 110, 95, 0.38)";
    ctx.beginPath();
    ctx.ellipse(-3.5, -14.2, 2.2, 1.3, 0, 0, Math.PI * 2);
    ctx.ellipse(5.8, -14.2, 2.2, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();

    drawEyes(ctx, 1.6, -16.8, time, v.phase, "friendly");

    ctx.strokeStyle = "#5c3428";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(1.8, -13.6, 2.6, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Hair, Beard, or Hood + Held Role Tool!
    if (role.includes("blacksmith")) {
      // Full smith beard + red/leather sweatband
      ctx.beginPath();
      ctx.arc(1, -12, 8.2, 0.1, Math.PI - 0.1);
      ctx.closePath();
      fillStroke(ctx, isSun ? "#6b3e23" : "#291f21", INK, 1.8);
      // Hair & headband
      ctx.beginPath();
      ctx.arc(0, -18.5, 10.1, Math.PI, Math.PI * 2);
      fillStroke(ctx, isSun ? "#6b3e23" : "#291f21", INK, 1.9);
      ctx.fillStyle = isSun ? "#d94e34" : "#ff7738";
      ctx.fillRect(-9.8, -21.5, 19.6, 3.2);

      // Held iron blacksmith hammer
      const hBob = Math.sin(time * 4 + v.phase) * 0.18;
      ctx.save();
      ctx.translate(10, 1);
      ctx.rotate(-0.35 + hBob);
      roundRectPath(ctx, -1.8, -12, 3.6, 16, 1.5);
      fillStroke(ctx, "#784a27", INK, 1.7);
      roundRectPath(ctx, -6.5, -16, 13, 6.5, 2);
      fillStroke(ctx, "#7d848f", INK, 1.9);
      ctx.restore();
    } else if (role.includes("innkeeper")) {
      // Curly cheerful hair / bun
      ctx.beginPath();
      ctx.arc(0, -18.8, 10.2, Math.PI * 0.92, Math.PI * 2.08);
      fillStroke(ctx, isSun ? "#b86b2b" : "#4a2a38", INK, 2.0);
      ctx.beginPath();
      ctx.arc(-7, -25, 4.5, 0, Math.PI * 2);
      fillStroke(ctx, isSun ? "#b86b2b" : "#4a2a38", INK, 1.8);

      // Held wooden frothy ale mug!
      ctx.save();
      ctx.translate(11.5, 0);
      roundRectPath(ctx, -4, -4, 8, 9.5, 2);
      fillStroke(ctx, "#b87835", INK, 1.8);
      // Foam head
      ctx.beginPath();
      ctx.arc(-1.5, -4.5, 2.8, 0, Math.PI * 2);
      ctx.arc(2, -4.2, 2.5, 0, Math.PI * 2);
      fillStroke(ctx, "#fffdf5", INK, 1.4);
      ctx.restore();
    } else {
      // Ranger Scout pointed hood + feather + curved bow
      ctx.beginPath();
      ctx.moveTo(-11, -15);
      ctx.quadraticCurveTo(-10, -29, 3, -27);
      ctx.lineTo(10, -19);
      ctx.quadraticCurveTo(0, -23, -8, -14);
      ctx.closePath();
      fillStroke(ctx, isSun ? "#3d6b35" : "#612a22", INK, 2.0);
      // Feather in cap
      ctx.beginPath();
      ctx.moveTo(-4, -26);
      ctx.quadraticCurveTo(-13, -34, -16, -28);
      ctx.quadraticCurveTo(-10, -25, -4, -24);
      fillStroke(ctx, isSun ? "#ffd454" : "#ff7e42", INK, 1.5);
      // Curved wooden bow in hand
      ctx.save();
      ctx.translate(10, -1);
      ctx.strokeStyle = "#824f26";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(-3, 0, 11, -1.1, 1.1);
      ctx.stroke();
      ctx.strokeStyle = "#e8e2d5";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(2, -9.8);
      ctx.lineTo(2, 9.8);
      ctx.stroke();
      ctx.restore();
    }

    // Little cartoon hands
    ctx.beginPath();
    ctx.arc(-10.5, 2, 3.1, 0, Math.PI * 2);
    ctx.arc(10, 2, 3.1, 0, Math.PI * 2);
    fillStroke(ctx, skin, INK, 1.6);

    ctx.restore();
    ctx.restore();

    // Crisp cartoon nameplate pill
    ctx.save();
    ctx.font = "bold 10.5px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(12, 10, 18, 0.62)";
    const tw = ctx.measureText(v.name).width + 12;
    roundRectPath(ctx, vx - tw / 2, vy - 41 - bob, tw, 15, 7);
    ctx.fill();
    ctx.fillStyle = "#f2eadc";
    ctx.fillText(v.name, vx, vy - 30 - bob);
    ctx.restore();
  }

  // =========================================================================
  // 3. VILLAGE ELDER (Elder Rowan / Elder Ashra)
  // =========================================================================
  function drawElder(ctx, elder, faction, time, isNear) {
    const isSun = faction.id === "sunforged";
    const x = elder.x;
    const y = elder.y;
    const bob = Math.sin(time * 2.5) * 1.4;

    // Sanctuary ground ring
    ctx.save();
    ctx.strokeStyle = isNear ? "#fff099" : "#ffd25a";
    ctx.lineWidth = isNear ? 3 : 2;
    ctx.globalAlpha = 0.42 + Math.sin(time * 3.2) * 0.18;
    ctx.beginPath();
    ctx.ellipse(x, y + 16, 34, 15, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawShadow(ctx, x, y + 18, 17, 7, 0.36);

    ctx.save();
    ctx.translate(x, y - bob);

    // Flowing Elder robes (bell-shaped cartoon robe)
    ctx.beginPath();
    ctx.moveTo(-9, -9);
    ctx.lineTo(9, -9);
    ctx.lineTo(15, 18);
    ctx.quadraticCurveTo(0, 21, -15, 18);
    ctx.closePath();
    fillStroke(ctx, isSun ? "#8c2b2b" : "#432d52", INK, 2.3);

    // Gold / ember stole down center of robe
    ctx.beginPath();
    ctx.moveTo(-4, -8);
    ctx.lineTo(4, -8);
    ctx.lineTo(5.5, 18.5);
    ctx.lineTo(-5.5, 18.5);
    ctx.closePath();
    fillStroke(ctx, isSun ? "#f5cb5c" : "#ff7e47", INK, 1.7);

    // Head
    const skin = isSun ? "#f5cfa8" : "#dec0ad";
    ctx.beginPath();
    ctx.arc(0, -17.5, 10, 0, Math.PI * 2);
    fillStroke(ctx, skin, INK, 2.1);

    drawEyes(ctx, 0.8, -17.5, time, 2.1, "friendly");

    // Long braided silver/white sage beard & bushy brows
    ctx.fillStyle = "#ede9e1";
    ctx.fillRect(-5.5, -21.5, 4.5, 1.8);
    ctx.fillRect(1.8, -21.5, 4.5, 1.8);

    ctx.beginPath();
    ctx.moveTo(-7.5, -13.5);
    ctx.quadraticCurveTo(-9, 1, 0, 7);
    ctx.quadraticCurveTo(9, 1, 7.5, -13.5);
    ctx.quadraticCurveTo(0, -11, -7.5, -13.5);
    ctx.closePath();
    fillStroke(ctx, "#f0ece4", INK, 1.9);

    // Pointed Sage Hat / Hood
    ctx.beginPath();
    ctx.ellipse(0, -24, 14.5, 4.2, 0, 0, Math.PI * 2);
    fillStroke(ctx, isSun ? "#6e2020" : "#301f3d", INK, 2.0);
    ctx.beginPath();
    ctx.moveTo(-10, -24.5);
    ctx.quadraticCurveTo(-2, -41, 6, -39);
    ctx.lineTo(9.5, -24.5);
    ctx.closePath();
    fillStroke(ctx, isSun ? "#8c2b2b" : "#432d52", INK, 2.0);

    // Gnarled wooden staff with floating glowing crystal orb!
    ctx.save();
    ctx.translate(15, 2);
    roundRectPath(ctx, -2, -26, 4, 42, 2);
    fillStroke(ctx, "#6b4223", INK, 2.0);
    const orbPulse = 4.6 + Math.sin(time * 5) * 0.7;
    ctx.fillStyle = isSun ? "#ffe680" : "#ff7e42";
    ctx.shadowColor = isSun ? "#ffbe2e" : "#ff4500";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, -30, orbPulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Floating golden ? quest icon & nameplate
    const qBob = Math.sin(time * 4) * 3.5;
    ctx.save();
    ctx.font = "bold 23px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe26a";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.strokeText("?", x, y - 56 + qBob);
    ctx.fillText("?", x, y - 56 + qBob);

    ctx.font = "bold 11.5px 'Segoe UI', sans-serif";
    const tw = ctx.measureText(elder.name).width + 14;
    ctx.fillStyle = "rgba(12, 10, 18, 0.72)";
    roundRectPath(ctx, x - tw / 2, y - 50, tw, 16, 8);
    ctx.fill();
    ctx.fillStyle = "#ffe89e";
    ctx.fillText(elder.name, x, y - 38);
    ctx.restore();
  }

  // =========================================================================
  // 4. ABILITY TRAINER (Master Halden / Warden Korr)
  // =========================================================================
  function drawTrainerNPC(ctx, trainer, faction, time, canTrainNew, isNear) {
    const isSun = faction.id === "sunforged";
    const x = trainer.x;
    const y = trainer.y;
    const bob = Math.sin(time * 2.8 + 1) * 1.5;

    // Glowing rune training circle on ground
    ctx.save();
    ctx.strokeStyle = isNear ? "#fff099" : faction.primary;
    ctx.lineWidth = isNear ? 3 : 2.2;
    ctx.globalAlpha = 0.48 + Math.sin(time * 3) * 0.18;
    ctx.beginPath();
    ctx.ellipse(x, y + 17, 38, 17, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawShadow(ctx, x, y + 19, 19, 8, 0.38);

    ctx.save();
    ctx.translate(x, y - bob);

    // Mantle cape
    ctx.beginPath();
    ctx.moveTo(-12, -10);
    ctx.lineTo(-19, 16);
    ctx.lineTo(19, 16);
    ctx.lineTo(12, -10);
    ctx.closePath();
    fillStroke(ctx, isSun ? "#29467a" : "#591b16", INK, 2.2);

    drawBoots(ctx, 18, 6, 0, "#4a2f1b", "#2a2426", 0.95);

    // Battle-mentor armored robe
    roundRectPath(ctx, -12, -9, 24, 21, 6);
    fillStroke(ctx, isSun ? "#3b5994" : "#4a221d", INK, 2.3);

    // Ornate gold / ember trim V-collar
    ctx.beginPath();
    ctx.moveTo(-11, -8);
    ctx.lineTo(0, 6);
    ctx.lineTo(11, -8);
    ctx.strokeStyle = faction.primary;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Pauldrons
    for (const sx of [-13, 13]) {
      ctx.beginPath();
      ctx.arc(sx, -6, 6.2, Math.PI * 0.85, Math.PI * 2.15);
      ctx.closePath();
      fillStroke(ctx, faction.primary, INK, 2.1);
    }

    // Head
    ctx.beginPath();
    ctx.arc(0, -18, 10.2, 0, Math.PI * 2);
    fillStroke(ctx, isSun ? "#f2c8a2" : "#cfa893", INK, 2.1);

    drawEyes(ctx, 0.6, -18, time, 3.4, isSun ? "heroic" : "glowing", "#ff9436");

    // Hair & circlet crown
    ctx.beginPath();
    ctx.arc(0, -20.2, 10.5, Math.PI * 0.95, Math.PI * 2.05);
    fillStroke(ctx, isSun ? "#d9cfc1" : "#241b1e", INK, 2.0);
    // Circlet headband
    ctx.strokeStyle = faction.primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-9.5, -21);
    ctx.quadraticCurveTo(0, -24, 9.5, -21);
    ctx.stroke();

    // Floating open glowing Spell Tome in front-right hand!
    const tomeY = -3 + Math.sin(time * 4.5) * 2.4;
    ctx.save();
    ctx.translate(17, tomeY);
    ctx.fillStyle = faction.glow;
    ctx.beginPath();
    ctx.arc(0, -2, 11, 0, Math.PI * 2);
    ctx.fill();
    // Book covers & open pages
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.lineTo(-9, 0);
    ctx.lineTo(-8, -7);
    ctx.lineTo(0, -4);
    ctx.lineTo(8, -7);
    ctx.lineTo(9, 0);
    ctx.closePath();
    fillStroke(ctx, "#fff5db", INK, 1.8);
    ctx.strokeStyle = faction.primary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, 3);
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Floating ! when new rank trainable, or ✦ sparkle
    const iBob = Math.sin(time * 4.2) * 4;
    ctx.save();
    ctx.textAlign = "center";
    if (canTrainNew) {
      ctx.font = "bold 25px Georgia, serif";
      ctx.fillStyle = "#ffe26a";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.strokeText("!", x, y - 54 + iBob);
      ctx.fillText("!", x, y - 54 + iBob);
    } else {
      ctx.font = "bold 16px Georgia, serif";
      ctx.fillStyle = faction.secondary;
      ctx.fillText("✦", x, y - 51 + iBob);
    }

    // Nameplate & guild tag
    ctx.font = "bold 12px 'Segoe UI', sans-serif";
    const tw = ctx.measureText(faction.trainer.name).width + 14;
    ctx.fillStyle = "rgba(12, 10, 18, 0.74)";
    roundRectPath(ctx, x - tw / 2, y - 47, tw, 16, 8);
    ctx.fill();
    ctx.fillStyle = "#ffe89e";
    ctx.fillText(faction.trainer.name, x, y - 35);

    ctx.font = "bold 10px 'Segoe UI', sans-serif";
    ctx.fillStyle = "#dfd5c3";
    ctx.fillText("<Ability Trainer>", x, y + 34);
    ctx.restore();
  }

  // =========================================================================
  // 5. STRAW & TIMBER TRAINING DUMMY (wobbles when struck!)
  // =========================================================================
  function drawDummy(ctx, e, time) {
    const x = e.x;
    const y = e.y;
    const wobble = e.hitFlash > 0 ? Math.sin(e.hitFlash * 75) * 0.28 : Math.sin(time * 1.8) * 0.02;

    drawShadow(ctx, x, y + 20, 18, 7.5, 0.34);

    ctx.save();
    ctx.translate(x, y + 18);
    ctx.rotate(wobble);

    // Central wooden stake post
    roundRectPath(ctx, -3.5, -42, 7, 44, 2.5);
    fillStroke(ctx, "#6e4726", INK, 2.1);

    // Horizontal wooden crossbar arms + straw tufts
    roundRectPath(ctx, -22, -31, 44, 6.5, 2.5);
    fillStroke(ctx, "#85562e", INK, 2.0);
    ctx.strokeStyle = "#e8c464";
    ctx.lineWidth = 2.2;
    for (const sx of [-22, 22]) {
      const dir = sx < 0 ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(sx, -29); ctx.lineTo(sx + dir * 5, -32);
      ctx.moveTo(sx, -27); ctx.lineTo(sx + dir * 6, -26);
      ctx.stroke();
    }

    // Burlap stuffed straw torso
    roundRectPath(ctx, -12, -35, 24, 24, 7);
    fillStroke(ctx, e.hitFlash > 0 ? "#fff2cf" : "#c99b5b", INK, 2.2);

    // Painted red & white bullseye target on chest
    ctx.beginPath();
    ctx.arc(0, -23, 7.5, 0, Math.PI * 2);
    fillStroke(ctx, "#d93b3b", INK, 1.5);
    ctx.fillStyle = "#fff5e4";
    ctx.beginPath();
    ctx.arc(0, -23, 4.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d93b3b";
    ctx.beginPath();
    ctx.arc(0, -23, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Tilted burlap dummy head with stitched X eyes
    ctx.save();
    ctx.translate(0, -44);
    ctx.rotate(0.08);
    ctx.beginPath();
    ctx.arc(0, 0, 9.2, 0, Math.PI * 2);
    fillStroke(ctx, e.hitFlash > 0 ? "#ffffff" : "#d9ae72", INK, 2.1);
    ctx.strokeStyle = "#3b2514";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-5, -3); ctx.lineTo(-2, 0);
    ctx.moveTo(-2, -3); ctx.lineTo(-5, 0);
    ctx.moveTo(2, -3); ctx.lineTo(5, 0);
    ctx.moveTo(5, -3); ctx.lineTo(2, 0);
    // Stitched mouth
    ctx.moveTo(-4, 4); ctx.lineTo(4, 4);
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Label
    ctx.save();
    ctx.font = "bold 10.5px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe89e";
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 4;
    ctx.fillText("Training Dummy", x, y - 36);
    ctx.restore();
  }

  // =========================================================================
  // 6. BATTLE ENEMIES & FINAL BOSSES (Stages 1–3)
  // =========================================================================
  function drawEnemy(ctx, e, player, faction, time) {
    if (e.isDummy) {
      drawDummy(ctx, e, time);
      return;
    }
    if (e.isBoss) {
      drawBoss(ctx, e, player, faction, time);
      return;
    }

    // Enemy belongs to the RIVAL civilization!
    const enemyIsAsh = faction.id === "sunforged";
    const x = e.x;
    const y = e.y;
    const facing = player.x >= x ? 1 : -1;
    const ab = e.ability || "dash";
    const flash = e.hitFlash > 0;
    const sc = ab === "slam" ? 1.18 : ab === "rapid" ? 0.90 : ab === "healer" ? 0.98 : 1.0;
    const stride = time * (ab === "rapid" ? 14 : 9.5) + (x * 0.05);
    const bob = ab === "ranged" || ab === "healer"
      ? Math.sin(time * 4.5 + x) * 3.5
      : Math.abs(Math.sin(stride)) * 2.4;

    drawShadow(ctx, x, y + 17 * sc, 16 * sc, 6.8 * sc, 0.36);

    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(sc, sc);

    if (ab === "healer" || ab === "ranged") {
      // Hovering robe skirt instead of boots for mystic silhouettes
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.lineTo(10, -8);
      ctx.lineTo(14, 15);
      ctx.quadraticCurveTo(0, 19, -14, 15);
      ctx.closePath();
      fillStroke(ctx, flash ? "#fff" : ab === "healer" ? "#452459" : "#24476e", INK, 2.2);
    } else {
      drawBoots(ctx, 17, 5.5, stride, "#2e1f1c", "#3d2e2b", 0.92);
    }

    ctx.save();
    ctx.scale(facing, 1);

    if (ab === "rapid") {
      // Flowing assassin scarf
      const sw = Math.sin(time * 11 + y) * 4;
      ctx.beginPath();
      ctx.moveTo(-6, -12);
      ctx.lineTo(-22, -6 + sw);
      ctx.lineTo(-19, 2 + sw);
      ctx.lineTo(-4, -5);
      ctx.closePath();
      fillStroke(ctx, flash ? "#fff" : "#279973", INK, 1.9);
    } else if (ab === "healer") {
      // Dark bat/arcane wings on Warlock Healer
      const fl = Math.sin(time * 7 + x) * 5;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 6, -6);
        ctx.lineTo(side * 22, -16 + fl);
        ctx.lineTo(side * 16, 4 + fl * 0.4);
        ctx.closePath();
        fillStroke(ctx, flash ? "#fff" : "#6c3694", INK, 1.8);
      }
    }

    // Archetype Torso
    const bodyCol = flash ? "#fff"
      : ab === "slam"   ? "#5c332b"
      : ab === "dash"   ? (enemyIsAsh ? "#8a2920" : "#c79a3b")
      : ab === "ranged" ? "#2e5d96"
      : ab === "archer" ? "#3b6e3f"
      : ab === "healer" ? "#5e2d7a"
      : "#2f404a"; // rapid assassin
    roundRectPath(ctx, -11, -8.5, 22, 19, 5.5);
    fillStroke(ctx, bodyCol, INK, 2.2);

    // Belt / chest insignia
    ctx.fillStyle = flash ? "#fff"
      : ab === "ranged" ? "#7be8ff"
      : ab === "healer" ? "#e09eff"
      : ab === "archer" ? "#ffe26a"
      : ab === "rapid"  ? "#4ef2a8"
      : "#ff884d";
    ctx.fillRect(-8, -3, 16, 4);

    if (ab === "slam") {
      // Massive spiked Brute shoulder plates
      for (const sx of [-13.5, 13.5]) {
        ctx.beginPath();
        ctx.arc(sx, -6, 7.2, Math.PI * 0.75, Math.PI * 2.25);
        fillStroke(ctx, flash ? "#fff" : "#2f2222", INK, 2.2);
      }
    }

    // Archetype Head & Distinct Headgear!
    if (ab === "ranged") {
      // Pointed glowing Wizard Hat + floating magic orb!
      ctx.beginPath();
      ctx.arc(0.5, -17, 9.6, 0, Math.PI * 2);
      fillStroke(ctx, flash ? "#fff" : "#1c1a2e", INK, 2.1);
      drawEyes(ctx, 2.2, -16.8, time, x, "glowing", "#6ee7ff");
      ctx.beginPath();
      ctx.ellipse(0, -24, 15, 4, 0, 0, Math.PI * 2);
      fillStroke(ctx, "#224675", INK, 2.0);
      ctx.beginPath();
      ctx.moveTo(-9, -24);
      ctx.lineTo(2, -41);
      ctx.lineTo(9, -24);
      ctx.closePath();
      fillStroke(ctx, "#2e5d96", INK, 2.0);
    } else if (ab === "healer") {
      // Horned Crowned Warlock Hood
      ctx.beginPath();
      ctx.arc(0.5, -17, 9.8, 0, Math.PI * 2);
      fillStroke(ctx, flash ? "#fff" : "#21102b", INK, 2.1);
      drawEyes(ctx, 2.2, -16.8, time, x, "glowing", "#e88aff");
      ctx.beginPath();
      ctx.moveTo(-9, -23); ctx.lineTo(-5, -34); ctx.lineTo(0, -27); ctx.lineTo(5, -34); ctx.lineTo(9, -23);
      ctx.closePath();
      fillStroke(ctx, "#f0c850", INK, 1.9);
    } else if (ab === "archer") {
      // Ranger Hood + Feathered Cap
      ctx.beginPath();
      ctx.arc(0.5, -17, 9.6, 0, Math.PI * 2);
      fillStroke(ctx, flash ? "#fff" : "#ecccb0", INK, 2.1);
      drawEyes(ctx, 2.2, -16.8, time, x, "fierce");
      ctx.beginPath();
      ctx.moveTo(-11, -15);
      ctx.quadraticCurveTo(-8, -30, 6, -26);
      ctx.lineTo(10, -19);
      ctx.closePath();
      fillStroke(ctx, "#2d5930", INK, 2.0);
      ctx.beginPath();
      ctx.moveTo(-3, -25); ctx.quadraticCurveTo(-13, -34, -15, -26);
      fillStroke(ctx, "#ffe066", INK, 1.5);
    } else if (ab === "rapid") {
      // Sleek masked Ninja / Skirmisher
      ctx.beginPath();
      ctx.arc(0.5, -17, 9.4, 0, Math.PI * 2);
      fillStroke(ctx, flash ? "#fff" : "#222e36", INK, 2.1);
      drawEyes(ctx, 2.2, -16.8, time, x, "glowing", "#4ef2a8");
      ctx.fillStyle = "#279973";
      ctx.fillRect(-9.2, -21, 18.8, 3.2);
    } else if (ab === "slam") {
      // Iron Juggernaut Bucket Helm with glowing slit visor
      roundRectPath(ctx, -10.5, -27, 21, 18, 4);
      fillStroke(ctx, flash ? "#fff" : "#3a3030", INK, 2.3);
      ctx.fillStyle = "#140d0f";
      ctx.fillRect(-6, -20, 14, 5);
      drawEyes(ctx, 1.8, -17.5, time, x, "glowing", "#ff6229");
    } else {
      // Charger Spiked Bull-Helm Knight
      ctx.beginPath();
      ctx.arc(0.5, -17, 9.8, 0, Math.PI * 2);
      fillStroke(ctx, flash ? "#fff" : enemyIsAsh ? "#3b282a" : "#f0c24d", INK, 2.1);
      drawEyes(ctx, 2.2, -16.8, time, x, "glowing", enemyIsAsh ? "#ff6a28" : "#fff5a8");
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 6, -23);
        ctx.quadraticCurveTo(s * 16, -28, s * 13, -34);
        ctx.lineTo(s * 2, -25);
        ctx.closePath();
        fillStroke(ctx, "#e8dec8", INK, 1.8);
      }
    }

    // Distinct Archetype Weapon!
    const lunge = Math.sin(time * 7 + y * 0.05) * 0.16;
    ctx.save();
    ctx.translate(10, 0);
    ctx.rotate(0.2 + lunge);
    if (ab === "ranged" || ab === "healer") {
      // Arcane Staff with glowing orb
      roundRectPath(ctx, -1.5, -18, 3, 28, 1.5);
      fillStroke(ctx, "#6e4726", INK, 1.7);
      ctx.fillStyle = ab === "healer" ? "#e88aff" : "#7be8ff";
      ctx.beginPath();
      ctx.arc(0, -21, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else if (ab === "archer") {
      // Curved wooden Bow
      ctx.strokeStyle = "#8a5628";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(-2, 0, 12, -1.15, 1.15);
      ctx.stroke();
      ctx.strokeStyle = "#fff5d6";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(3, -10.5); ctx.lineTo(3, 10.5);
      ctx.stroke();
    } else if (ab === "slam") {
      // Massive Warhammer
      roundRectPath(ctx, -2, -18, 4, 28, 1.5);
      fillStroke(ctx, "#5c361e", INK, 1.9);
      roundRectPath(ctx, -9, -24, 18, 11, 2.5);
      fillStroke(ctx, "#787f8a", INK, 2.1);
    } else if (ab === "rapid") {
      // Curved Twin Dagger
      ctx.beginPath();
      ctx.moveTo(0, -2); ctx.lineTo(14, -4); ctx.lineTo(18, 0); ctx.lineTo(0, 2);
      ctx.closePath();
      fillStroke(ctx, "#9cf5c8", INK, 1.8);
    } else {
      // Heavy Charger Lance
      ctx.beginPath();
      ctx.moveTo(-2, -3.5); ctx.lineTo(25, 0); ctx.lineTo(-2, 3.5);
      ctx.closePath();
      fillStroke(ctx, flash ? "#fff" : "#f0e6d2", INK, 1.9);
    }
    ctx.restore();

    ctx.restore();
    ctx.restore();

    // Crisp cartoon mini HP bar above enemy head (NO nametag!)
    const bw = 38;
    const by = y - 36 * sc;
    ctx.save();
    roundRectPath(ctx, x - bw / 2 - 1, by - 1, bw + 2, 7, 3.5);
    fillStroke(ctx, "rgba(12, 10, 16, 0.78)", INK, 1.4);
    const pct = Math.max(0, Math.min(1, e.hp / e.maxHp));
    if (pct > 0) {
      roundRectPath(ctx, x - bw / 2, by, bw * pct, 5, 2.5);
      ctx.fillStyle = ab === "healer" ? "#c56eff" : "#e84848";
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBoss(ctx, e, player, faction, time) {
    const bossIsAsh = faction.id === "sunforged"; // General Malkor vs Commander Seraphis
    const x = e.x;
    const y = e.y;
    const facing = player.x >= x ? 1 : -1;
    const stride = time * 8;
    const bob = Math.abs(Math.sin(stride)) * 3;
    const flash = e.hitFlash > 0;

    // Menacing boss aura ring on ground (colored to match each unique Guardian!)
    const auraCol = e.color || (bossIsAsh ? "#ff5c2b" : "#ffd65c");
    ctx.save();
    ctx.strokeStyle = auraCol;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(x, y + 26, 36 + Math.sin(time * 4) * 3, 15, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Unique per-dungeon Boss silhouette accents!
    if (e.bossId === "prism_caverns") {
      // Orbiting amethyst prism shards
      for (let i = 0; i < 4; i++) {
        const a = time * 2.4 + (i * Math.PI) / 2;
        const ox = x + Math.cos(a) * 44;
        const oy = y - 6 + Math.sin(a) * 18;
        ctx.fillStyle = "#c88aff";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ox, oy - 10);
        ctx.lineTo(ox + 6, oy);
        ctx.lineTo(ox, oy + 10);
        ctx.lineTo(ox - 6, oy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (e.bossId === "cinder_mines") {
      // Molten forge furnace glow behind colossus
      ctx.fillStyle = "rgba(255, 95, 25, 0.25)";
      ctx.beginPath(); ctx.arc(x, y - 6, 48 + Math.sin(time * 6) * 4, 0, Math.PI * 2); ctx.fill();
    } else if (e.bossId === "skyfall_ruins") {
      // Crackling celestial lightning halo
      ctx.strokeStyle = "#8cecff";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -time * 28;
      ctx.beginPath(); ctx.arc(x, y - 34, 24, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    } else if (e.bossId === "royal_citadel") {
      // Floating shattered golden Sovereign crown!
      const cy = y - 48 + Math.sin(time * 3.5) * 4;
      ctx.fillStyle = "#ffd95c";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x - 16, cy + 8);
      ctx.lineTo(x - 12, cy - 8);
      ctx.lineTo(x - 3, cy + 1);
      ctx.lineTo(x, cy - 14);
      ctx.lineTo(x + 4, cy + 1);
      ctx.lineTo(x + 12, cy - 8);
      ctx.lineTo(x + 16, cy + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    drawShadow(ctx, x, y + 27, 29, 12, 0.45);

    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(1.42, 1.42);
    ctx.scale(facing, 1);

    // 4 COMPLETELY DISTINCT CUSTOM BOSS BODIES (Greenwood uses default warlord/valkyrie below!)
    if (e.bossId === "prism_caverns") {
      // CRYSTAL WEAVER VEX — Hovering Amethyst Crystal Mage (no legs!)
      const hover = Math.sin(time * 3.8) * 5;
      ctx.translate(0, hover - 4);
      // Floating crystalline cloak
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(-18, 22);
      ctx.lineTo(-6, 16);
      ctx.lineTo(0, 26);
      ctx.lineTo(7, 16);
      ctx.lineTo(18, 22);
      ctx.closePath();
      fillStroke(ctx, flash ? "#fff" : "#5e2d9e", INK, 2.4);
      // Inner prism core
      ctx.fillStyle = "#7cf8ff";
      ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(6, 5); ctx.lineTo(0, 14); ctx.lineTo(-6, 5); ctx.closePath(); ctx.fill();
      // Giant floating diamond crystal head
      ctx.beginPath();
      ctx.moveTo(0, -39);
      ctx.lineTo(13, -21);
      ctx.lineTo(0, -9);
      ctx.lineTo(-13, -21);
      ctx.closePath();
      fillStroke(ctx, flash ? "#fff" : "#d08aff", INK, 2.4);
      drawEyes(ctx, 2, -21, time, 9.2, "glowing", "#7cf8ff");
      // Glowing Crystal Staff
      ctx.strokeStyle = "#2b1640"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(16, -24); ctx.lineTo(22, 20); ctx.stroke();
      ctx.fillStyle = "#7cf8ff";
      ctx.beginPath(); ctx.arc(16, -27, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
      return;
    }

    if (e.bossId === "cinder_mines") {
      // FORGE TYRANT KARG — Colossal Molten Iron Furnace Golem
      drawBoots(ctx, 20, 9, stride, "#1e1210", "#3b231e", 1.25);
      // Twin iron smokestack shoulders
      for (const sx of [-16, 16]) {
        roundRectPath(ctx, sx - 5, -24, 10, 14, 3);
        fillStroke(ctx, "#3d2e2b", INK, 2.2);
        ctx.fillStyle = "#ff8833";
        ctx.beginPath(); ctx.arc(sx, -25, 3.5 + Math.sin(time * 8 + sx), 0, Math.PI * 2); ctx.fill();
      }
      // Massive square furnace torso
      roundRectPath(ctx, -19, -14, 38, 28, 6);
      fillStroke(ctx, flash ? "#fff" : "#422723", INK, 2.8);
      // Glowing molten furnace grate belly
      roundRectPath(ctx, -10, -6, 20, 14, 3);
      fillStroke(ctx, "#ff621a", INK, 2);
      ctx.fillStyle = "#ffe066";
      ctx.fillRect(-6, -3, 12, 8);
      // Armored horned head
      roundRectPath(ctx, -11, -30, 22, 18, 5);
      fillStroke(ctx, flash ? "#fff" : "#2f1b19", INK, 2.5);
      drawEyes(ctx, 2, -21, time, 9.3, "glowing", "#ffaa22");
      // Giant molten forge hammer
      ctx.strokeStyle = "#1c1310"; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(19, -4); ctx.lineTo(28, -26); ctx.stroke();
      roundRectPath(ctx, 18, -36, 20, 14, 3);
      fillStroke(ctx, "#ff551a", INK, 2.4);
      ctx.restore();
      return;
    }

    if (e.bossId === "skyfall_ruins") {
      // STORM WARDEN AERA — Winged Celestial Lightning Valkyrie
      const flap = Math.sin(time * 6.5) * 6;
      // Huge wide feathered cyan-white wings
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 6, -10);
        ctx.quadraticCurveTo(s * 34, -30 + flap, s * 38, -4 + flap * 0.5);
        ctx.quadraticCurveTo(s * 24, 2, s * 10, 4);
        ctx.closePath();
        fillStroke(ctx, flash ? "#fff" : "#b8f4ff", INK, 2.2);
      }
      // Sleek hovering sapphire robe/armor
      ctx.beginPath();
      ctx.moveTo(-10, -10); ctx.lineTo(10, -10); ctx.lineTo(13, 19); ctx.lineTo(0, 12); ctx.lineTo(-13, 19); ctx.closePath();
      fillStroke(ctx, flash ? "#fff" : "#29699e", INK, 2.4);
      // Glowing lightning emblem
      ctx.fillStyle = "#fff48a";
      ctx.beginPath(); ctx.arc(0, -1, 5, 0, Math.PI * 2); ctx.fill();
      // Storm Helm
      ctx.beginPath(); ctx.arc(0, -20, 10.5, 0, Math.PI * 2);
      fillStroke(ctx, flash ? "#fff" : "#dcefff", INK, 2.3);
      drawEyes(ctx, 2, -20, time, 9.4, "glowing", "#4ce6ff");
      // Crackling Lightning Spear
      ctx.strokeStyle = "#5ee6ff"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(16, 18); ctx.lineTo(24, -30); ctx.stroke();
      ctx.fillStyle = "#fff48a";
      ctx.beginPath(); ctx.moveTo(24, -40); ctx.lineTo(29, -28); ctx.lineTo(19, -28); ctx.closePath(); ctx.fill();
      ctx.restore();
      return;
    }

    if (e.bossId === "shattered_eclipse") {
      // ECLIPSE TITAN — Towering Twin-Winged Fallen King's Echo with Fractured Eclipse Halo
      const hover = Math.sin(time * 3.2) * 5;
      ctx.translate(0, hover - 4);
      // Giant fractured eclipse ring behind torso
      ctx.save();
      ctx.strokeStyle = "#ff3366";
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.lineDashOffset = -time * 32;
      ctx.beginPath(); ctx.arc(0, -10, 34, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(18, 6, 30, 0.85)";
      ctx.beginPath(); ctx.arc(0, -10, 22, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Colossal twin void-and-gold wings
      const wf = Math.sin(time * 5.2) * 6;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 8, -10);
        ctx.quadraticCurveTo(s * 42, -34 + wf, s * 44, 2 + wf * 0.6);
        ctx.quadraticCurveTo(s * 28, 8, s * 10, 10);
        ctx.closePath();
        fillStroke(ctx, flash ? "#fff" : s < 0 ? "#4a1942" : "#ffcf5c", INK, 2.3);
      }
      // Armored titan robe/plate
      roundRectPath(ctx, -16, -12, 32, 28, 7);
      fillStroke(ctx, flash ? "#fff" : "#1c1028", INK, 2.7);
      ctx.fillStyle = "#ff3366";
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(8, 3); ctx.lineTo(0, 12); ctx.lineTo(-8, 3); ctx.closePath(); ctx.fill();
      // Crowned eclipse head
      ctx.beginPath(); ctx.arc(0, -23, 12, 0, Math.PI * 2);
      fillStroke(ctx, flash ? "#fff" : "#140a1e", INK, 2.5);
      drawEyes(ctx, 2.5, -23, time, 9.6, "glowing", "#ffd166");
      // Giant fractured crown
      ctx.fillStyle = "#ffd166"; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, -32); ctx.lineTo(-10, -45); ctx.lineTo(-3, -36); ctx.lineTo(0, -49);
      ctx.lineTo(4, -36); ctx.lineTo(10, -45); ctx.lineTo(12, -32); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
      return;
    }

    if (e.bossId === "royal_citadel") {
      // CROWNBREAKER SOVEREIGN — Towering Gilded Colossus in Crimson Cape
      const cw = Math.sin(time * 5) * 4;
      ctx.beginPath();
      ctx.moveTo(-14, -12); ctx.quadraticCurveTo(-30, 6, -32 + cw, 24); ctx.lineTo(12, 24); ctx.lineTo(14, -12); ctx.closePath();
      fillStroke(ctx, "#a81f2a", INK, 2.5);
      drawBoots(ctx, 20, 8, stride, "#3b2c12", "#f0c850", 1.15);
      roundRectPath(ctx, -17, -14, 34, 26, 7);
      fillStroke(ctx, flash ? "#fff" : "#f5cf5e", INK, 2.7);
      ctx.fillStyle = "#c92836";
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(7, 2); ctx.lineTo(0, 10); ctx.lineTo(-7, 2); ctx.closePath(); ctx.fill();
      // Royal white-gold helm
      ctx.beginPath(); ctx.arc(0, -23, 12, 0, Math.PI * 2);
      fillStroke(ctx, flash ? "#fff" : "#fff0be", INK, 2.5);
      drawEyes(ctx, 2.5, -23, time, 9.5, "glowing", "#ffcf33");
      // Giant Golden Greatsword
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.fillStyle = "#ffe58f";
      ctx.beginPath(); ctx.moveTo(20, 6); ctx.lineTo(30, -34); ctx.lineTo(36, -30); ctx.lineTo(26, 8); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.restore();

    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(1.42, 1.42);

    ctx.save();
    ctx.scale(facing, 1);

    // Boss cape / Valkyrie wings
    const wave = Math.sin(time * 6) * 4;
    if (!bossIsAsh) {
      // Commander Seraphis golden solar wings!
      for (const wy of [-18, -10]) {
        ctx.beginPath();
        ctx.moveTo(-6, -8);
        ctx.lineTo(-27 + wave * 0.4, wy - 10);
        ctx.lineTo(-20, wy);
        ctx.closePath();
        fillStroke(ctx, "#ffe485", INK, 1.9);
      }
    }
    ctx.beginPath();
    ctx.moveTo(-9, -10);
    ctx.quadraticCurveTo(-24, 4, -26 + wave, 19);
    ctx.lineTo(-6, 19);
    ctx.closePath();
    fillStroke(ctx, bossIsAsh ? "#3d1010" : "#9e2424", INK, 2.1);

    ctx.restore();

    drawBoots(ctx, 19, 7, stride, "#261816", "#382826", 1.05);

    ctx.save();
    ctx.scale(facing, 1);

    // Broad armored boss torso
    roundRectPath(ctx, -14, -10, 28, 22, 6.5);
    fillStroke(ctx, flash ? "#ffffff" : bossIsAsh ? "#2e2022" : "#f5d061", INK, 2.4);

    // Glowing core / royal crest
    ctx.fillStyle = bossIsAsh ? "#ff5e26" : "#ffffff";
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();

    // Giant spiked / winged pauldrons
    for (const sx of [-15, 15]) {
      ctx.beginPath();
      ctx.arc(sx, -6.5, 7.5, Math.PI * 0.8, Math.PI * 2.2);
      fillStroke(ctx, flash ? "#fff" : bossIsAsh ? "#4f2c28" : "#ffe694", INK, 2.2);
    }

    // Boss Head, Crown & Horns
    ctx.beginPath();
    ctx.arc(0.5, -19, 11, 0, Math.PI * 2);
    fillStroke(ctx, flash ? "#fff" : bossIsAsh ? "#24181a" : "#f2cca6", INK, 2.3);
    drawEyes(ctx, 2.5, -19, time, 9.1, bossIsAsh ? "glowing" : "fierce", "#ff4800");

    if (bossIsAsh) {
      // General Malkor massive demon war-horns & crown
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 7, -25);
        ctx.quadraticCurveTo(s * 21, -31, s * 18, -42);
        ctx.quadraticCurveTo(s * 11, -34, s * 3, -29);
        ctx.closePath();
        fillStroke(ctx, "#ff8b4d", INK, 2.1);
      }
    } else {
      // Commander Seraphis radiant crown helm
      ctx.beginPath();
      ctx.moveTo(-9, -26);
      ctx.lineTo(-6, -37);
      ctx.lineTo(0, -30);
      ctx.lineTo(5, -39);
      ctx.lineTo(9, -26);
      ctx.closePath();
      fillStroke(ctx, "#ffe066", INK, 2.0);
    }

    // Colossal Boss Weapon
    const swing = Math.sin(time * 5.5) * 0.22;
    ctx.save();
    ctx.translate(13, 0);
    ctx.rotate(0.2 + swing);
    roundRectPath(ctx, -2, -22, 4.2, 38, 2);
    fillStroke(ctx, "#4f2f1d", INK, 2.0);
    ctx.beginPath();
    ctx.moveTo(2, -22);
    ctx.quadraticCurveTo(18, -24, 15, -6);
    ctx.lineTo(2, -8);
    ctx.closePath();
    fillStroke(ctx, flash ? "#fff" : bossIsAsh ? "#ff6229" : "#fff4bd", INK, 2.2);
    ctx.restore();

    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // 7. CARTOON FLAME TOTEM & SHINY GOLD COIN
  // =========================================================================
  function drawTotem(ctx, t, faction, time) {
    drawShadow(ctx, t.x, t.y + 15, 14, 6, 0.35);
    ctx.save();
    ctx.translate(t.x, t.y);
    // Carved obsidian totem pillar
    roundRectPath(ctx, -10, -18, 20, 32, 5);
    fillStroke(ctx, "#332220", INK, 2.2);
    // Totem horns/wings
    ctx.beginPath();
    ctx.moveTo(-10, -12); ctx.lineTo(-17, -18); ctx.lineTo(-10, -5);
    ctx.moveTo(10, -12); ctx.lineTo(17, -18); ctx.lineTo(10, -5);
    fillStroke(ctx, "#59352c", INK, 1.8);
    // Glowing lava eyes & mouth
    drawEyes(ctx, 0, -9, time, t.x, "glowing", "#ff7b29");
    ctx.fillStyle = "#ff9d3b";
    ctx.fillRect(-5, -1, 10, 3.5);
    // Animated cartoon flame plume on top
    const fh = 11 + Math.sin(time * 14 + t.x) * 3;
    ctx.beginPath();
    ctx.moveTo(-7, -18);
    ctx.quadraticCurveTo(0, -18 - fh * 1.3, 0, -18 - fh);
    ctx.quadraticCurveTo(6, -18 - fh * 0.6, 7, -18);
    ctx.closePath();
    fillStroke(ctx, "#ff6a2b", INK, 1.8);
    ctx.fillStyle = "#ffe680";
    ctx.beginPath();
    ctx.arc(0, -21, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCoin(ctx, g, time) {
    const bob = Math.sin(time * 6 + g.x) * 3;
    drawShadow(ctx, g.x, g.y + 8, 7, 3, 0.28);
    ctx.save();
    ctx.translate(g.x, g.y + bob);
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    fillStroke(ctx, "#ffd64d", INK, 1.8);
    ctx.strokeStyle = "#fff3b0";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Cute wagging-tail Village Dog (Sunforged) / Ember Hound (Ashbound)
  function drawDog(ctx, x, y, factionId, time) {
    const isSun = factionId === "sunforged";
    const wag = Math.sin(time * 9) * 0.45;
    const breathe = Math.sin(time * 2.5) * 0.8;
    drawShadow(ctx, x, y + 8, 13, 5, 0.3);
    ctx.save();
    ctx.translate(x, y);

    // Wagging tail
    ctx.save();
    ctx.translate(-10, 0);
    ctx.rotate(-0.6 + wag);
    roundRectPath(ctx, -9, -2.5, 10, 4.5, 2.2);
    fillStroke(ctx, isSun ? "#c98b47" : "#4a2420", INK, 1.8);
    ctx.restore();

    // Cozy curled body
    ctx.beginPath();
    ctx.ellipse(0, 2 + breathe * 0.5, 11, 7.5, 0, 0, Math.PI * 2);
    fillStroke(ctx, isSun ? "#d99b52" : "#3a2224", INK, 2.0);

    // Cute floppy-eared head
    ctx.beginPath();
    ctx.arc(9, -3 + breathe * 0.6, 6.8, 0, Math.PI * 2);
    fillStroke(ctx, isSun ? "#e3aa64" : "#4a2c2e", INK, 1.9);
    // Ear
    ctx.beginPath();
    ctx.ellipse(5.5, -2 + breathe * 0.6, 2.6, 5, 0.35, 0, Math.PI * 2);
    fillStroke(ctx, isSun ? "#9c6228" : "#261517", INK, 1.6);
    // Eye & nose
    ctx.fillStyle = isSun ? "#1c1310" : "#ff8d3b";
    ctx.beginPath();
    ctx.arc(11.4, -4 + breathe * 0.6, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1c1310";
    ctx.beginPath();
    ctx.arc(14.8, -2 + breathe * 0.6, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Cheerful pecking Village Chicken (Sunforged) / Cinder Beetle (Ashbound)
  function drawChicken(ctx, x, y, factionId, time, seed = 0) {
    const isSun = factionId === "sunforged";
    const wanderX = x + Math.sin(time * 0.8 + seed) * 26;
    const wanderY = y + Math.cos(time * 0.6 + seed * 1.4) * 10;
    const facing = Math.cos(time * 0.8 + seed) >= 0 ? 1 : -1;
    const peck = Math.sin(time * 5.2 + seed * 2) > 0.72 ? 0.32 : 0;
    const hop = Math.abs(Math.sin(time * 6 + seed)) * 1.6;

    drawShadow(ctx, wanderX, wanderY + 6, 7.5, 3, 0.25);
    ctx.save();
    ctx.translate(wanderX, wanderY - hop);
    ctx.scale(facing, 1);
    ctx.rotate(peck);

    if (isSun) {
      // Fluffy cartoon chicken body
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.5, 5.5, 0, 0, Math.PI * 2);
      fillStroke(ctx, "#fffaf0", INK, 1.8);
      // Red comb
      ctx.fillStyle = "#e03e36";
      ctx.beginPath();
      ctx.arc(5, -6, 2.5, 0, Math.PI * 2);
      ctx.fill();
      // Beak
      ctx.fillStyle = "#f5b038";
      ctx.beginPath();
      ctx.moveTo(6.5, -2.5);
      ctx.lineTo(10.5, -1);
      ctx.lineTo(6.5, 0.5);
      ctx.closePath();
      ctx.fill();
      // Eye
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(4.8, -2.6, 1.0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Cute glowing volcanic ember beetle
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2);
      fillStroke(ctx, "#3d2629", INK, 1.8);
      ctx.fillStyle = "#ff7733";
      ctx.beginPath();
      ctx.arc(-2, -1, 2.2, 0, Math.PI * 2);
      ctx.arc(2.5, -0.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  return {
    drawHero,
    drawVillagerNPC,
    drawElder,
    drawTrainerNPC,
    drawDummy,
    drawEnemy,
    drawBoss,
    drawTotem,
    drawCoin,
    drawDog,
    drawChicken
  };
})();
