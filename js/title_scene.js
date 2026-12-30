// High-craft animated split-screen title / civilisation chooser
// Painted fantasy castle & citadel backgrounds + detailed illustrated warriors
// with multi-segment billowing cloth capes, wind streaks, sparks, and dynamic sword slashes

const TitleScene = (() => {
  const bgSun = new Image();
  bgSun.src = "assets/bg_sunforged.jpg";
  const bgAsh = new Image();
  bgAsh.src = "assets/bg_ashbound.jpg";

  const embers = [];
  for (let i = 0; i < 90; i++) {
    embers.push({
      side: i < 45 ? "left" : "right",
      x: Math.random(),
      y: Math.random(),
      r: 1.2 + Math.random() * 2.8,
      vx: (i < 45 ? -1 : 1) * (0.012 + Math.random() * 0.032),
      vy: -0.02 - Math.random() * 0.055,
      a: 0.3 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2
    });
  }

  const windStreaks = [];
  for (let i = 0; i < 20; i++) {
    windStreaks.push({
      side: i < 10 ? "left" : "right",
      x: Math.random(),
      y: 0.25 + Math.random() * 0.48,
      len: 70 + Math.random() * 110,
      speed: 0.35 + Math.random() * 0.45,
      a: 0.08 + Math.random() * 0.16
    });
  }

  let slashSparks = [];
  let swingLeft = 0.0;
  let swingRight = 1.55;
  let prevLeftSwing = false;
  let prevRightSwing = false;

  function drawCoverImage(ctx, img, dx, dy, dw, dh, zoom = 1.04, panX = 0, panY = 0) {
    if (!img.complete || img.naturalWidth === 0) return false;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(dw / iw, dh / ih) * zoom;
    const sw = dw / scale;
    const sh = dh / scale;
    const sx = (iw - sw) / 2 + panX;
    const sy = (ih - sh) / 2 + panY;
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    return true;
  }

  function spawnSlashSparks(x, y, color, count = 12, dir = 1) {
    for (let i = 0; i < count; i++) {
      const a = (Math.random() - 0.5) * 1.8 + (dir > 0 ? 0.1 : Math.PI - 0.1);
      const sp = 90 + Math.random() * 210;
      slashSparks.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        r: 1.5 + Math.random() * 2.8,
        color,
        life: 0.28 + Math.random() * 0.26,
        maxLife: 0.54
      });
    }
  }

  function draw(ctx, w, h, t, hovered) {
    const mid = w / 2;
    const isLeftHover = hovered === "sunforged";
    const isRightHover = hovered === "ashbound";

    // Periodic dramatic sword swings (faster & fiercer when hovered!)
    swingLeft = (swingLeft + 0.017 * (isLeftHover ? 1.5 : 1.0)) % 2.9;
    swingRight = (swingRight + 0.017 * (isRightHover ? 1.5 : 1.0)) % 2.9;

    const heroScale = Math.min(1.22, Math.max(0.75, h / 620));
    const lx = mid * 0.5;
    const rx = mid + mid * 0.5;
    const pedY = h * 0.655;
    const heroY = h * 0.515;

    // Trigger spark burst at peak of each swing
    const lSwinging = swingLeft < 0.34;
    if (lSwinging && !prevLeftSwing) {
      spawnSlashSparks(lx + 65 * heroScale, heroY - 5 * heroScale, "#ffe484", 16, 1);
    }
    prevLeftSwing = lSwinging;

    const rSwinging = swingRight < 0.34;
    if (rSwinging && !prevRightSwing) {
      spawnSlashSparks(rx - 65 * heroScale, heroY - 5 * heroScale, "#ff884d", 16, -1);
    }
    prevRightSwing = rSwinging;

    // Crackling jagged center rift path
    const riftPts = [];
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const py = (i / steps) * h;
      const edgeFade = Math.sin((i / steps) * Math.PI);
      const wave =
        Math.sin(i * 0.9 + t * 5.6) * 14 +
        Math.sin(i * 2.4 - t * 8.4) * 6 +
        Math.cos(i * 0.4 + t * 2.4) * 10;
      riftPts.push({ x: mid + wave * (0.42 + edgeFade * 0.72), y: py });
    }

    // --- LEFT HALF: SUNFORGED CASTLE ---
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    riftPts.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.clip();

    const sunDrawn = drawCoverImage(
      ctx, bgSun, 0, 0, mid + 38, h, 1.06,
      Math.sin(t * 0.35) * 16, Math.cos(t * 0.25) * 6
    );
    if (!sunDrawn) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#243452");
      g.addColorStop(1, "#7d643d");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, mid + 38, h);
    }

    // Warm animated dusk light shaft & torch pulse
    const sunShaft = ctx.createRadialGradient(lx, h * 0.22, 30, lx, h * 0.45, mid * 0.95);
    sunShaft.addColorStop(0, `rgba(255, 224, 140, ${0.18 + Math.sin(t * 2.4) * 0.04})`);
    sunShaft.addColorStop(1, "rgba(255, 190, 90, 0)");
    ctx.fillStyle = sunShaft;
    ctx.fillRect(0, 0, mid + 38, h);

    drawWindStreaks(ctx, w, h, "left", t, isLeftHover ? 1.45 : 1.0);
    drawPedestal(ctx, lx, pedY, Math.min(130, w * 0.12), "#f2c14e", t, isLeftHover);
    drawSunforgedHero(ctx, lx, heroY, heroScale, t, swingLeft, isLeftHover);
    drawSideEmbers(ctx, w, h, "left", t);

    if (isRightHover) {
      ctx.fillStyle = "rgba(8, 10, 18, 0.36)";
      ctx.fillRect(0, 0, mid + 38, h);
    }
    ctx.restore();

    // --- RIGHT HALF: ASHBOUND CITADEL ---
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(w, 0);
    riftPts.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.clip();

    const ashDrawn = drawCoverImage(
      ctx, bgAsh, mid - 38, 0, mid + 38, h, 1.06,
      Math.cos(t * 0.32) * 16, Math.sin(t * 0.28) * 6
    );
    if (!ashDrawn) {
      const g = ctx.createLinearGradient(mid, 0, mid, h);
      g.addColorStop(0, "#150e1c");
      g.addColorStop(1, "#5c2018");
      ctx.fillStyle = g;
      ctx.fillRect(mid - 38, 0, mid + 38, h);
    }

    // Animated volcanic lantern glow
    const ashGlow = ctx.createRadialGradient(rx, h * 0.48, 30, rx, h * 0.55, mid * 0.95);
    ashGlow.addColorStop(0, `rgba(255, 110, 48, ${0.17 + Math.sin(t * 3.1) * 0.05})`);
    ashGlow.addColorStop(1, "rgba(255, 50, 18, 0)");
    ctx.fillStyle = ashGlow;
    ctx.fillRect(mid - 38, 0, mid + 38, h);

    drawWindStreaks(ctx, w, h, "right", t, isRightHover ? 1.45 : 1.0);
    drawPedestal(ctx, rx, pedY, Math.min(130, w * 0.12), "#ff7242", t, isRightHover);
    drawAshboundHero(ctx, rx, heroY, heroScale, t, swingRight, isRightHover);
    drawSideEmbers(ctx, w, h, "right", t);

    if (isLeftHover) {
      ctx.fillStyle = "rgba(8, 10, 18, 0.36)";
      ctx.fillRect(mid - 38, 0, mid + 38, h);
    }
    ctx.restore();

    // Sword slash spark bursts
    updateAndDrawSparks(ctx);

    // Center crackling energy rift
    drawRift(ctx, riftPts, t);

    // Subtle cinematic edge vignettes for crisp typography readability
    const topV = ctx.createLinearGradient(0, 0, 0, h * 0.25);
    topV.addColorStop(0, "rgba(6, 8, 14, 0.88)");
    topV.addColorStop(1, "rgba(6, 8, 14, 0)");
    ctx.fillStyle = topV;
    ctx.fillRect(0, 0, w, h * 0.25);

    const botV = ctx.createLinearGradient(0, h * 0.62, 0, h);
    botV.addColorStop(0, "rgba(6, 8, 14, 0)");
    botV.addColorStop(0.55, "rgba(6, 8, 14, 0.72)");
    botV.addColorStop(1, "rgba(5, 6, 12, 0.96)");
    ctx.fillStyle = botV;
    ctx.fillRect(0, h * 0.62, w, h * 0.38);
  }

  // Dynamic curved wind streaks sweeping across both heroes
  function drawWindStreaks(ctx, w, h, side, t, boost) {
    ctx.save();
    for (const s of windStreaks) {
      if (s.side !== side) continue;
      const dir = side === "left" ? -1 : 1;
      s.x += dir * s.speed * 0.014 * boost;
      if (s.x < -0.25) s.x = 1.25;
      if (s.x > 1.25) s.x = -0.25;

      const px = side === "left" ? s.x * (w * 0.5) : w * 0.5 + s.x * (w * 0.5);
      const py = s.y * h + Math.sin(t * 4 + s.x * 6) * 14;
      const grad = ctx.createLinearGradient(px, py, px + dir * s.len, py);
      const col = side === "left" ? "255, 232, 168" : "255, 136, 88";
      grad.addColorStop(0, `rgba(${col}, 0)`);
      grad.addColorStop(0.5, `rgba(${col}, ${s.a * boost})`);
      grad.addColorStop(1, `rgba(${col}, 0)`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(px + dir * s.len * 0.5, py - 10, px + dir * s.len, py + 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPedestal(ctx, cx, cy, rx, color, t, active) {
    const ry = rx * 0.23;
    ctx.save();
    const pulse = 1 + Math.sin(t * (active ? 6.5 : 3.2)) * 0.04;
    ctx.shadowColor = color;
    ctx.shadowBlur = active ? 32 : 16;
    ctx.fillStyle = "rgba(6, 8, 14, 0.58)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * pulse, ry * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = color;
    ctx.lineWidth = active ? 3.5 : 2.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.84, ry * 0.82, 0, 0, Math.PI * 2);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  // Multi-segment billowing cloth physics ribbon with folds, shading, and notched trailing edge
  function drawClothCape(ctx, anchorX, anchorY, dir, len, widthTop, widthEnd, colMain, colDark, colRim, t, boost, seed) {
    const segs = 14;
    const power = boost ? 1.42 : 1.0;
    const topPts = [];
    const botPts = [];

    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const sway =
        Math.sin(t * 7.8 - f * 4.8 + seed) * (10 + 34 * f) * power +
        Math.cos(t * 12.6 - f * 7.2 + seed * 1.7) * (4 + 14 * f) * power;
      const lift = -Math.pow(f, 1.3) * (12 + 10 * Math.sin(t * 5.2 + seed));
      const x = anchorX + dir * (f * len * power);
      const yCenter = anchorY + f * 32 + lift + sway;
      const halfW = (widthTop * (1 - f) + widthEnd * f) * 0.5;
      topPts.push({ x, y: yCenter - halfW });
      botPts.push({ x, y: yCenter + halfW });
    }

    ctx.save();
    // Main shaded cloth body
    const cg = ctx.createLinearGradient(anchorX, anchorY, anchorX + dir * len * power, anchorY + 40);
    cg.addColorStop(0, colMain);
    cg.addColorStop(0.6, colDark);
    cg.addColorStop(1, colRim);
    ctx.fillStyle = cg;

    ctx.beginPath();
    ctx.moveTo(topPts[0].x, topPts[0].y);
    for (let i = 1; i <= segs; i++) ctx.lineTo(topPts[i].x, topPts[i].y);
    // Tattered wind-whipped trailing edge
    const tipT = topPts[segs];
    const tipB = botPts[segs];
    const midY = (tipT.y + tipB.y) * 0.5;
    ctx.lineTo(tipT.x - dir * 18, midY - 6);
    ctx.lineTo(tipB.x + dir * 10, tipB.y - 6);
    ctx.lineTo(tipB.x, tipB.y);
    for (let i = segs - 1; i >= 0; i--) ctx.lineTo(botPts[i].x, botPts[i].y);
    ctx.closePath();
    ctx.fill();

    // Inner bright rim highlight edge along top wave
    ctx.strokeStyle = colRim;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(topPts[0].x, topPts[0].y);
    for (let i = 1; i <= segs; i++) ctx.lineTo(topPts[i].x, topPts[i].y);
    ctx.stroke();

    // Subtle fabric fold shadow line
    ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 1; i < segs; i++) {
      const mx = (topPts[i].x + botPts[i].x) * 0.5;
      const my = (topPts[i].y + botPts[i].y) * 0.5;
      if (i === 1) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.stroke();
    ctx.restore();
  }

  function computeSwingAngle(timer, side) {
    if (timer < 0.36) {
      // Fast explosive slash
      const p = timer / 0.36;
      const ease = 1 - Math.pow(1 - p, 3);
      return side === "left" ? -1.85 + ease * 2.9 : 1.85 - ease * 2.9;
    }
    if (timer < 0.92) {
      // Heavy follow-through recovery
      const p = (timer - 0.36) / 0.56;
      return side === "left" ? 1.05 - p * 1.4 : -1.05 + p * 1.4;
    }
    // Breathing combat guard stance
    return side === "left"
      ? -0.35 + Math.sin(timer * 3.1) * 0.1
      : 0.35 - Math.sin(timer * 3.1) * 0.1;
  }

  // DETAILED SUNFORGED PALADIN KNIGHT
  function drawSunforgedHero(ctx, cx, cy, sc, t, swingT, hovered) {
    const bob = Math.sin(t * 3.6) * 4.5;
    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.scale(sc, sc);

    // Back golden under-cape + foreground crimson-gold billowing royal cape
    drawClothCape(ctx, -10, -24, -1, 128, 36, 56, "#a67521", "#57370d", "#ffe38c", t, hovered, 0.9);
    drawClothCape(ctx, -14, -18, -1, 148, 42, 68, "#a82424", "#5e1116", "#f5c453", t, hovered, 0.0);

    // Contact shadow on pedestal
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 88 - bob, 46, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Armored greaves & knee plates
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 19, 36);
      // Thigh & shin
      const legG = ctx.createLinearGradient(-12, 0, 12, 52);
      legG.addColorStop(0, "#a88344");
      legG.addColorStop(0.5, "#6b4f24");
      legG.addColorStop(1, "#3b2a12");
      ctx.fillStyle = legG;
      ctx.beginPath();
      ctx.moveTo(-12, 0); ctx.lineTo(12, 0);
      ctx.lineTo(14, 48); ctx.lineTo(-14, 48);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f2c14e";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Sabaton boot
      ctx.fillStyle = "#d9a938";
      ctx.beginPath();
      ctx.moveTo(-15, 42); ctx.lineTo(15, 42);
      ctx.lineTo(19 * side + (side < 0 ? -4 : 4), 54);
      ctx.lineTo(-14, 54);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#2b1c08";
      ctx.stroke();
      ctx.restore();
    }

    // Layered waist tassets & crimson tabard
    ctx.fillStyle = "#8a1e1e";
    ctx.beginPath();
    ctx.moveTo(-16, 20); ctx.lineTo(16, 20);
    ctx.lineTo(22, 66); ctx.lineTo(0, 76); ctx.lineTo(-22, 66);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f5cb62";
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Sculpted plate cuirass
    const armorG = ctx.createLinearGradient(-34, -26, 34, 30);
    armorG.addColorStop(0, "#fff0b8");
    armorG.addColorStop(0.28, "#d4a442");
    armorG.addColorStop(0.7, "#7d591f");
    armorG.addColorStop(1, "#3d290c");
    ctx.fillStyle = armorG;
    ctx.beginPath();
    ctx.moveTo(-36, -24);
    ctx.quadraticCurveTo(0, -34, 36, -24);
    ctx.lineTo(28, 28);
    ctx.quadraticCurveTo(0, 38, -28, 28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#291b07";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Glowing solar rune crest on chest
    ctx.save();
    ctx.fillStyle = "#fff5c4";
    ctx.shadowColor = "#ffd04d";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(0, -10); ctx.lineTo(10, 4); ctx.lineTo(0, 18); ctx.lineTo(-10, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Belt with ornate gold buckle
    ctx.fillStyle = "#362010";
    ctx.fillRect(-30, 22, 60, 10);
    ctx.fillStyle = "#ffd970";
    ctx.fillRect(-10, 20, 20, 14);
    ctx.strokeStyle = "#291b07";
    ctx.strokeRect(-10, 20, 20, 14);

    // Ornate layered Winged Pauldrons
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 38, -18);
      ctx.rotate(side * 0.22);
      const pG = ctx.createLinearGradient(-16, -16, 16, 16);
      pG.addColorStop(0, "#ffeaa0");
      pG.addColorStop(0.55, "#c9922c");
      pG.addColorStop(1, "#4f3611");
      ctx.fillStyle = pG;
      ctx.beginPath();
      ctx.moveTo(-22 * side, 0);
      ctx.quadraticCurveTo(0, -28, 24 * side, -8);
      ctx.lineTo(18 * side, 18);
      ctx.quadraticCurveTo(0, 22, -18 * side, 14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#291b07";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    }

    // Winged Greathelm
    ctx.save();
    ctx.translate(0, -56);
    // Golden feathered plume bursting back
    const plumeWave = Math.sin(t * 9.5) * 7;
    ctx.fillStyle = "#d93b2b";
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.quadraticCurveTo(-34, -44 + plumeWave, -56, -24 + plumeWave);
    ctx.quadraticCurveTo(-30, -14 + plumeWave * 0.5, -10, -20);
    ctx.closePath();
    ctx.fill();

    // Helm shell
    const hG = ctx.createLinearGradient(-28, -28, 28, 26);
    hG.addColorStop(0, "#fff2be");
    hG.addColorStop(0.35, "#d4a442");
    hG.addColorStop(0.8, "#6e4d1c");
    hG.addColorStop(1, "#33220a");
    ctx.fillStyle = hG;
    ctx.beginPath();
    ctx.moveTo(-26, -10);
    ctx.quadraticCurveTo(0, -36, 26, -10);
    ctx.lineTo(24, 20);
    ctx.lineTo(0, 29);
    ctx.lineTo(-24, 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#241706";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Helm side wings
    for (const s of [-1, 1]) {
      ctx.fillStyle = "#f7d981";
      ctx.beginPath();
      ctx.moveTo(s * 24, -6);
      ctx.lineTo(s * 42, -26);
      ctx.lineTo(s * 34, -6);
      ctx.lineTo(s * 44, -10);
      ctx.lineTo(s * 26, 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#3b2609";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Dark T-visor & piercing blue-white eyes
    ctx.fillStyle = "#121014";
    ctx.beginPath();
    ctx.moveTo(-18, -4); ctx.lineTo(18, -4);
    ctx.lineTo(15, 9); ctx.lineTo(4, 10); ctx.lineTo(4, 20); ctx.lineTo(-4, 20); ctx.lineTo(-4, 10); ctx.lineTo(-15, 9);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#9ef0ff";
    ctx.shadowColor = "#38cfff";
    ctx.shadowBlur = 12;
    ctx.fillRect(-13, 0, 8, 5);
    ctx.fillRect(5, 0, 8, 5);
    ctx.shadowBlur = 0;
    ctx.restore();

    // Off-hand left armored arm + golden kite shield
    ctx.save();
    const shieldBob = Math.sin(t * 3.6 + 0.6) * 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Upper arm + forearm
    ctx.strokeStyle = "#5c4119";
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(-30, -10);
    ctx.lineTo(-46, 12 + shieldBob);
    ctx.lineTo(-34, 28 + shieldBob);
    ctx.stroke();
    ctx.strokeStyle = "#e0b34c";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(-30, -10);
    ctx.lineTo(-46, 12 + shieldBob);
    ctx.lineTo(-34, 28 + shieldBob);
    ctx.stroke();
    // Heraldic kite shield
    ctx.translate(-34, 24 + shieldBob);
    ctx.rotate(-0.14);
    ctx.fillStyle = "#8f1d1d";
    ctx.beginPath();
    ctx.moveTo(-18, -22);
    ctx.lineTo(18, -22);
    ctx.lineTo(18, 6);
    ctx.quadraticCurveTo(14, 24, 0, 34);
    ctx.quadraticCurveTo(-14, 24, -18, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f5cb62";
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = "#ffe68c";
    ctx.beginPath();
    ctx.arc(0, -1, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sword right arm connecting pauldron to gauntlet
    const ang = computeSwingAngle(swingT, "left");
    const handX = 36 + Math.cos(ang * 0.45) * 14;
    const handY = 4 + Math.sin(ang * 0.75) * 16;
    const elbowX = (28 + handX) * 0.5 + 8;
    const elbowY = (-10 + handY) * 0.5 + 8;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#3b260c";
    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.moveTo(28, -12);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    ctx.strokeStyle = "#d9a942";
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(28, -12);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    // Elbow cop
    ctx.fillStyle = "#ffe08a";
    ctx.beginPath();
    ctx.arc(elbowX, elbowY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Swinging Ornate Solar Greatblade
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(ang);

    if (swingT < 0.38) {
      const a = 1 - swingT / 0.38;
      ctx.save();
      const sG = ctx.createRadialGradient(0, 0, 48, 0, 0, 128);
      sG.addColorStop(0, "rgba(255,220,120,0)");
      sG.addColorStop(0.65, `rgba(255,225,130,${a * 0.72})`);
      sG.addColorStop(1, "rgba(255,255,220,0)");
      ctx.fillStyle = sG;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 128, -1.85, 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Gauntlet gripping hilt
    ctx.fillStyle = "#d9a938";
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2b1c08";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Ornate hilt & winged crossguard
    ctx.fillStyle = "#4d2717";
    ctx.fillRect(-20, -4.5, 22, 9);
    ctx.fillStyle = "#ffe082";
    ctx.beginPath();
    ctx.arc(-24, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2b1c08";
    ctx.stroke();

    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.moveTo(4, -22); ctx.lineTo(14, -14); ctx.lineTo(14, 14); ctx.lineTo(4, 22);
    ctx.lineTo(9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Beveled glowing solar blade with fuller
    const bG = ctx.createLinearGradient(14, -9, 134, 9);
    bG.addColorStop(0, "#d7e7f5");
    bG.addColorStop(0.55, "#fff8db");
    bG.addColorStop(1, "#ffbe3b");
    ctx.fillStyle = bG;
    ctx.beginPath();
    ctx.moveTo(14, -10);
    ctx.lineTo(114, -7);
    ctx.lineTo(138, 0);
    ctx.lineTo(114, 7);
    ctx.lineTo(14, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#402d11";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing blade center ridge
    ctx.strokeStyle = "#ffe27d";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(118, 0);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  // DETAILED ASHBOUND OBSIDIAN WARLORD
  function drawAshboundHero(ctx, cx, cy, sc, t, swingT, hovered) {
    const bob = Math.sin(t * 4.0 + 1.2) * 4.5;
    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.scale(sc, sc);

    // Massive billowing dual-layer volcanic cloak & torn scarf bursting right!
    drawClothCape(ctx, 10, -24, 1, 132, 34, 54, "#7a1d19", "#290d10", "#ff6d3d", t, hovered, 2.2);
    drawClothCape(ctx, 16, -16, 1, 158, 38, 66, "#d94f24", "#5c1710", "#ffbc6b", t, hovered, 0.5);

    // Contact shadow
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.beginPath();
    ctx.ellipse(0, 88 - bob, 46, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Obsidian armored legs
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 20, 36);
      const lG = ctx.createLinearGradient(-11, 0, 11, 52);
      lG.addColorStop(0, "#3a3240");
      lG.addColorStop(0.5, "#1f1924");
      lG.addColorStop(1, "#0f0c12");
      ctx.fillStyle = lG;
      ctx.beginPath();
      ctx.moveTo(-11, 0); ctx.lineTo(11, 0);
      ctx.lineTo(14, 48); ctx.lineTo(-14, 48);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#ff6a38";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = "#291e26";
      ctx.beginPath();
      ctx.moveTo(-14, 42); ctx.lineTo(14, 42);
      ctx.lineTo(18 * side + (side < 0 ? -4 : 4), 54);
      ctx.lineTo(-14, 54);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#ff854f";
      ctx.stroke();
      ctx.restore();
    }

    // Torn volcanic sash
    ctx.fillStyle = "#8a291a";
    ctx.beginPath();
    ctx.moveTo(-16, 20); ctx.lineTo(16, 20);
    ctx.lineTo(20, 68); ctx.lineTo(4, 58); ctx.lineTo(-8, 76); ctx.lineTo(-22, 62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ff8d52";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Obsidian chest plate with glowing magma veins
    const cG = ctx.createLinearGradient(-32, -26, 32, 30);
    cG.addColorStop(0, "#4a3f4f");
    cG.addColorStop(0.45, "#201924");
    cG.addColorStop(1, "#0d090f");
    ctx.fillStyle = cG;
    ctx.beginPath();
    ctx.moveTo(-34, -22);
    ctx.quadraticCurveTo(0, -32, 34, -22);
    ctx.lineTo(26, 28);
    ctx.quadraticCurveTo(0, 38, -26, 28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ff6d3d";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Glowing magma fissure veins on armor
    ctx.save();
    ctx.strokeStyle = "#ff964f";
    ctx.shadowColor = "#ff4e1c";
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-14, -12); ctx.lineTo(0, 4); ctx.lineTo(14, -12);
    ctx.moveTo(0, 4); ctx.lineTo(0, 22);
    ctx.stroke();
    ctx.restore();

    // Spiked obsidian pauldrons
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 38, -18);
      ctx.fillStyle = "#261e29";
      ctx.beginPath();
      ctx.moveTo(-18 * side, 12);
      ctx.lineTo(-10 * side, -18);
      ctx.lineTo(18 * side, -30);
      ctx.lineTo(20 * side, 4);
      ctx.lineTo(14 * side, 18);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#ff7840";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Horned Obsidian War-Helm & blazing eyes
    ctx.save();
    ctx.translate(0, -56);

    // Swept demonic horns
    for (const s of [-1, 1]) {
      ctx.fillStyle = "#2e232b";
      ctx.beginPath();
      ctx.moveTo(s * 16, -16);
      ctx.quadraticCurveTo(s * 42, -32, s * 46, -50);
      ctx.quadraticCurveTo(s * 30, -24, s * 22, -4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#ff8048";
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Helm crown
    const hhG = ctx.createLinearGradient(-26, -26, 26, 26);
    hhG.addColorStop(0, "#4f4454");
    hhG.addColorStop(0.5, "#1b141f");
    hhG.addColorStop(1, "#0a070d");
    ctx.fillStyle = hhG;
    ctx.beginPath();
    ctx.moveTo(-26, -6);
    ctx.quadraticCurveTo(0, -34, 26, -6);
    ctx.lineTo(22, 22);
    ctx.lineTo(0, 30);
    ctx.lineTo(-22, 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ff7840";
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Glowing fiery visor eyes
    ctx.fillStyle = "#ffbe6b";
    ctx.shadowColor = "#ff4e22";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(-16, -1); ctx.lineTo(-4, 3); ctx.lineTo(-14, 7); ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16, -1); ctx.lineTo(4, 3); ctx.lineTo(14, 7); ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();

    // Off-hand right armored arm with glowing ember fist
    ctx.save();
    const fistBob = Math.sin(t * 4.0 + 0.8) * 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#120c14";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(28, -10);
    ctx.lineTo(48, 12 + fistBob);
    ctx.lineTo(40, 32 + fistBob);
    ctx.stroke();
    ctx.strokeStyle = "#3b3040";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(28, -10);
    ctx.lineTo(48, 12 + fistBob);
    ctx.lineTo(40, 32 + fistBob);
    ctx.stroke();
    // Armored elbow & forearm glow trim
    ctx.fillStyle = "#ff7840";
    ctx.beginPath();
    ctx.arc(48, 12 + fistBob, 6.5, 0, Math.PI * 2);
    ctx.fill();
    // Clenched fist with glowing embers
    ctx.fillStyle = "#261c24";
    ctx.shadowColor = "#ff5c24";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(40, 34 + fistBob, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ff9d52";
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    // Sword left arm connecting pauldron to gauntlet
    const ang = computeSwingAngle(swingT, "right");
    const handX = -34 - Math.cos(ang * 0.45) * 14;
    const handY = 4 - Math.sin(ang * 0.75) * 16;
    const elbowX = (-26 + handX) * 0.5 - 8;
    const elbowY = (-10 + handY) * 0.5 + 8;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#120c14";
    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.moveTo(-26, -12);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    ctx.strokeStyle = "#3b3040";
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(-26, -12);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    ctx.fillStyle = "#ff7840";
    ctx.beginPath();
    ctx.arc(elbowX, elbowY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Swinging Jagged Obsidian Magma Greatsword
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(ang);

    if (swingT < 0.38) {
      const a = 1 - swingT / 0.38;
      ctx.save();
      const sG = ctx.createRadialGradient(0, 0, 48, 0, 0, 134);
      sG.addColorStop(0, "rgba(255,100,40,0)");
      sG.addColorStop(0.65, `rgba(255,112,48,${a * 0.78})`);
      sG.addColorStop(1, "rgba(255,200,90,0)");
      ctx.fillStyle = sG;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 134, Math.PI - 0.4, Math.PI + 1.85);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Gauntlet
    ctx.fillStyle = "#291e29";
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ff7840";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Hilt & spiked crossguard
    ctx.fillStyle = "#3b1c17";
    ctx.fillRect(-2, -4.5, 22, 9);
    ctx.fillStyle = "#ff914d";
    ctx.beginPath();
    ctx.arc(24, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#291a1c";
    ctx.beginPath();
    ctx.moveTo(-4, -26); ctx.lineTo(-16, -12); ctx.lineTo(-16, 12); ctx.lineTo(-4, 26);
    ctx.lineTo(-9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ff8548";
    ctx.stroke();

    // Jagged obsidian blade with molten glowing edge
    const obG = ctx.createLinearGradient(-16, 0, -142, 0);
    obG.addColorStop(0, "#291d24");
    obG.addColorStop(0.55, "#872919");
    obG.addColorStop(1, "#ffca61");
    ctx.fillStyle = obG;
    ctx.beginPath();
    ctx.moveTo(-16, -11);
    ctx.lineTo(-68, -10);
    ctx.lineTo(-82, -14);
    ctx.lineTo(-116, -7);
    ctx.lineTo(-144, 0);
    ctx.lineTo(-116, 7);
    ctx.lineTo(-82, 14);
    ctx.lineTo(-68, 10);
    ctx.lineTo(-16, 11);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ff984f";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Glowing magma blade core
    ctx.strokeStyle = "#ffd370";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(-124, 0);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  function drawSideEmbers(ctx, w, h, side, t) {
    for (const p of embers) {
      if (p.side !== side) continue;
      p.x += p.vx * 0.016 * 12;
      p.y += p.vy * 0.016 * 12;
      if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
      if (p.x < 0 || p.x > 1) p.x = (p.x + 1) % 1;

      const px = side === "left" ? p.x * (w * 0.5) : w * 0.5 + p.x * (w * 0.5);
      const py = p.y * h;
      const alpha = p.a * (0.5 + Math.sin(t * 4.5 + p.phase) * 0.5);
      ctx.fillStyle = side === "left"
        ? `rgba(255, 224, 130, ${alpha})`
        : `rgba(255, 118, 60, ${alpha})`;
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function updateAndDrawSparks(ctx) {
    for (let i = slashSparks.length - 1; i >= 0; i--) {
      const s = slashSparks[i];
      s.life -= 0.016;
      s.x += s.vx * 0.016;
      s.y += s.vy * 0.016;
      s.vy += 180 * 0.016;
      if (s.life <= 0) {
        slashSparks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawRift(ctx, pts, t) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Outer violet-gold plasma aura
    ctx.strokeStyle = "rgba(182, 128, 255, 0.58)";
    ctx.lineWidth = 22 + Math.sin(t * 9) * 5;
    ctx.shadowColor = "#b57bff";
    ctx.shadowBlur = 28;
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();

    // Inner bright electric core
    ctx.shadowBlur = 10;
    ctx.strokeStyle = "#fff6de";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();

    // Branching sparks
    ctx.shadowBlur = 0;
    for (let i = 1; i < pts.length - 1; i += 2) {
      const p = pts[i];
      const ox = Math.sin(t * 7 + i * 2.1) * 18;
      ctx.fillStyle = i % 4 === 1 ? "#ffe184" : "#ff9b70";
      ctx.beginPath();
      ctx.arc(p.x + ox, p.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  return { draw };
})();
