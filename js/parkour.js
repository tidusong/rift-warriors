// Rift Warriors — Pure 2D Side-Scrolling Parkour Engine
// 5 dungeon themes, stone brick platforms, moving ledges, spring bounce pads, floating coins, spikes & slime stomp

const Parkour = (() => {
  const INK = "#1b1210";
  const GRAVITY = 1580;
  const JUMP_VEL = -610;
  const BOUNCE_VEL = -720;
  const SPRING_VEL = -860;
  const MOVE_SPEED = 295;

  let active = false;
  let courseIdx = 0; // 0 = Run 1, 1 = Run 2
  let factionId = "sunforged";
  let theme = null;
  let bgId = "greenwood";
  const bgImgs = {};
  function getBgImg(id) {
    if (!id || typeof Image === "undefined") return null;
    if (!bgImgs[id]) {
      const img = new Image();
      img.src = `assets/arenas/${id}.jpg`;
      bgImgs[id] = img;
    }
    const img = bgImgs[id];
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }
  let onComplete = null;
  let onFail = null;
  let onCoin = null;
  let onSlimeStomp = null;
  let onRelic = null;
  let onLifeLost = null;
  let relic = null;
  let wantRelic = false;
  let lives = 2;
  let spawnX = 110;
  let spawnY = 360;
  let doubleJumpReady = true;
  let prevJumpDown = false;
  let runElapsed = 0;

  let p = null;
  let camX = 0;
  let platforms = [];
  let spikes = [];
  let slimes = [];
  let coins = [];
  let springs = [];
  let goalX = 1800;
  let goalY = 380;
  let particles = [];
  let time = 0;

  function buildCourse(idx, vw, vh) {
    const baseY = Math.round(Math.min(540, Math.max(360, vh * 0.68)));
    if (idx === 0) {
      // Run 1: Canopy / Entry Run
      platforms = [
        { x: 0,    y: baseY,      w: 360, h: 260 },
        { x: 455,  y: baseY - 25, w: 320, h: 72 },
        { x: 870,  y: baseY - 10, w: 220, h: 56, moveX: 70, moveSpd: 1.4, baseX: 870 },
        { x: 1265, y: baseY - 60, w: 320, h: 72 },
        { x: 1690, y: baseY - 20, w: 380, h: 260 }
      ];
      spikes = [
        { x: 590,  y: baseY - 25, w: 48 },
        { x: 1410, y: baseY - 60, w: 48 }
      ];
      slimes = [
        { x: 520,  y: baseY - 25, minX: 470, maxX: 565, vx: 60, alive: true, r: 16 },
        { x: 1345, y: baseY - 60, minX: 1285, maxX: 1390, vx: -68, alive: true, r: 16 },
        { x: 1525, y: baseY - 60, minX: 1475, maxX: 1565, vx: 62, alive: true, r: 16 }
      ];
      springs = [
        { x: 740, y: baseY - 25 }
      ];
      coins = [
        { x: 410, y: baseY - 95, taken: false },
        { x: 495, y: baseY - 82, taken: false },
        { x: 615, y: baseY - 115, taken: false },
        { x: 980, y: baseY - 80, taken: false },
        { x: 1180, y: baseY - 140, taken: false },
        { x: 1435, y: baseY - 150, taken: false },
        { x: 1630, y: baseY - 110, taken: false }
      ];
      goalX = 1890;
      goalY = baseY - 20;
    } else {
      // Run 2: Harder Trial with moving ledges, springs & more slime stomps!
      platforms = [
        { x: 0,    y: baseY,       w: 310, h: 280 },
        { x: 410,  y: baseY - 50,  w: 260, h: 66 },
        { x: 775,  y: baseY - 95,  w: 220, h: 56, moveX: 85, moveSpd: 1.7, baseX: 775 },
        { x: 1175, y: baseY - 40,  w: 330, h: 66 },
        { x: 1615, y: baseY - 115, w: 290, h: 66 },
        { x: 2010, y: baseY - 45,  w: 380, h: 280 }
      ];
      spikes = [
        { x: 510,  y: baseY - 50,  w: 48 },
        { x: 1320, y: baseY - 40,  w: 64 },
        { x: 1745, y: baseY - 115, w: 48 }
      ];
      slimes = [
        { x: 445,  y: baseY - 50,  minX: 422, maxX: 492, vx: 55, alive: true, r: 16 },
        { x: 1235, y: baseY - 40,  minX: 1195, maxX: 1300, vx: 72, alive: true, r: 16 },
        { x: 1415, y: baseY - 40,  minX: 1395, maxX: 1495, vx: -70, alive: true, r: 16 },
        { x: 1675, y: baseY - 115, minX: 1635, maxX: 1725, vx: 75, alive: true, r: 16 },
        { x: 1840, y: baseY - 115, minX: 1805, maxX: 1885, vx: -65, alive: true, r: 16 }
      ];
      springs = [
        { x: 635, y: baseY - 50 },
        { x: 1480, y: baseY - 40 }
      ];
      coins = [
        { x: 365, y: baseY - 110, taken: false },
        { x: 535, y: baseY - 140, taken: false },
        { x: 880, y: baseY - 160, taken: false },
        { x: 1090, y: baseY - 125, taken: false },
        { x: 1350, y: baseY - 135, taken: false },
        { x: 1555, y: baseY - 210, taken: false },
        { x: 1765, y: baseY - 205, taken: false },
        { x: 1955, y: baseY - 130, taken: false }
      ];
      goalX = 2215;
      goalY = baseY - 45;
    }

    p = {
      x: 110,
      y: baseY - 40,
      vx: 0,
      vy: 0,
      w: 28,
      h: 40,
      facing: 1,
      grounded: false,
      coyote: 0
    };
    spawnX = 110;
    spawnY = baseY - 40;
    camX = 0;
    particles = [];
    relic = wantRelic ? { x: idx === 0 ? 1180 : 1555, y: baseY - 195, taken: false } : null;
  }

  function start(idx, fId, vw, vh, cbComplete, cbFail, opts = {}) {
    courseIdx = idx;
    factionId = fId || "sunforged";
    theme = opts.theme || null;
    bgId = opts.expId || (factionId === "ashbound" ? "cinder_mines" : "greenwood");
    onComplete = cbComplete;
    onFail = cbFail;
    onCoin = opts.onCoin || null;
    onSlimeStomp = opts.onSlimeStomp || null;
    onRelic = opts.onRelic || null;
    onLifeLost = opts.onLifeLost || null;
    wantRelic = !!opts.wantRelic;
    lives = 2;
    doubleJumpReady = true;
    runElapsed = 0;
    buildCourse(idx, vw, vh);
    active = true;
    time = 0;
  }

  function stop() { active = false; }
  function isActive() { return active; }

  function spawnSplash(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 70 + Math.random() * 190;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 90,
        r: 3 + Math.random() * 4,
        color,
        life: 0.4 + Math.random() * 0.25,
        maxLife: 0.65
      });
    }
  }

  function update(dt, keys, vw, vh) {
    if (!active || !p) return;
    time += dt;

    // Update moving platforms first & record horizontal delta
    for (const pl of platforms) {
      if (pl.moveX) {
        const prev = pl.x;
        pl.x = pl.baseX + Math.sin(time * pl.moveSpd) * pl.moveX;
        pl.dx = pl.x - prev;
      } else {
        pl.dx = 0;
      }
    }

    let mx = 0;
    if (keys["a"] || keys["arrowleft"] || keys["_pLeft"]) mx -= 1;
    if (keys["d"] || keys["arrowright"] || keys["_pRight"]) mx += 1;
    p.vx = mx * MOVE_SPEED;
    if (mx !== 0) p.facing = mx > 0 ? 1 : -1;

    if (p.grounded) { p.coyote = 0.12; doubleJumpReady = true; }
    else p.coyote = Math.max(0, p.coyote - dt);

    const jumpPressed = !!(keys[" "] || keys["w"] || keys["arrowup"] || keys["_pJump"]);
    const freshJump = jumpPressed && !prevJumpDown;
    prevJumpDown = jumpPressed;
    if (jumpPressed && p.coyote > 0) {
      p.vy = JUMP_VEL;
      p.grounded = false;
      p.coyote = 0;
      if (typeof AudioSFX !== "undefined") AudioSFX.swing();
      spawnSplash(p.x, p.y + 18, (theme && theme.accent) || "#d6f5b0", 7);
    } else if (freshJump && doubleJumpReady && !p.grounded) {
      p.vy = JUMP_VEL * 0.92;
      doubleJumpReady = false;
      if (typeof AudioSFX !== "undefined") AudioSFX.swing();
      spawnSplash(p.x, p.y + 18, "#fff5cc", 10);
    }
    runElapsed += dt;

    const prevBottom = p.y + p.h / 2;
    p.vy = Math.min(980, p.vy + GRAVITY * dt);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.x < 24) p.x = 24;

    p.grounded = false;
    const newBottom = p.y + p.h / 2;
    for (const pl of platforms) {
      const horiz = p.x + p.w * 0.4 > pl.x && p.x - p.w * 0.4 < pl.x + pl.w;
      if (horiz && p.vy >= 0 && prevBottom <= pl.y + 14 && newBottom >= pl.y) {
        p.y = pl.y - p.h / 2;
        p.vy = 0;
        p.grounded = true;
        if (pl.dx) p.x += pl.dx; // carry hero smoothly on moving platforms!
      }
    }

    // Spring bounce pads!
    for (const sp of springs) {
      if (Math.abs(p.x - sp.x) < 24 && p.vy >= 0 && Math.abs(newBottom - sp.y) < 18) {
        p.vy = SPRING_VEL;
        p.grounded = false;
        if (typeof AudioSFX !== "undefined") AudioSFX.castSun();
        spawnSplash(sp.x, sp.y - 6, "#ffe26a", 12);
      }
    }

    // Collectible floating gold coins (+5g each!)
    for (const c of coins) {
      if (c.taken) continue;
      if (Math.hypot(p.x - c.x, p.y - c.y) < 28) {
        c.taken = true;
        if (typeof AudioSFX !== "undefined") AudioSFX.coin();
        spawnSplash(c.x, c.y, "#ffd64d", 8);
        if (onCoin) onCoin(5);
      }
    }
    // Glowing Quest Relic (for the Village Lost Relic Collector!)
    if (relic && !relic.taken && Math.hypot(p.x - relic.x, (p.y - 12) - relic.y) < 38) {
      relic.taken = true;
      if (typeof AudioSFX !== "undefined") AudioSFX.levelUp();
      spawnSplash(relic.x, relic.y, "#7cf8ff", 22);
      if (onRelic) onRelic();
    }

    // Slime stomp / side hit
    for (const s of slimes) {
      if (!s.alive) continue;
      s.x += s.vx * dt;
      if (s.x < s.minX) { s.x = s.minX; s.vx = Math.abs(s.vx); }
      if (s.x > s.maxX) { s.x = s.maxX; s.vx = -Math.abs(s.vx); }

      const sy = s.y - s.r;
      if (Math.abs(p.x - s.x) < s.r + 14 && Math.abs(p.y - sy) < s.r + 18) {
        if (p.vy > 0 && p.y < sy + 4) {
          s.alive = false;
          p.vy = BOUNCE_VEL;
          p.grounded = false;
          if (typeof AudioSFX !== "undefined") { AudioSFX.hit(); AudioSFX.coin(); }
          spawnSplash(s.x, sy, (theme && theme.accent) || "#6ef07a", 18);
          if (onSlimeStomp) onSlimeStomp();
        } else {
          failRun("A Slime knocked you back! Redo the wave (nothing lost!).");
          return;
        }
      }
    }

    // Spikes
    for (const sp of spikes) {
      if (p.x + 10 > sp.x + 4 && p.x - 10 < sp.x + sp.w - 4 && p.y + p.h / 2 > sp.y - 16 && p.y - p.h / 2 < sp.y) {
        failRun("Hit spikes! Redo the combat wave (nothing lost!).");
        return;
      }
    }

    // Fall into chasm
    if (p.y > vh + 120) {
      failRun("Fell into the chasm! Redo the combat wave (nothing lost!).");
      return;
    }

    // Goal Flag
    if (p.x >= goalX - 24 && Math.abs(p.y - (goalY - 24)) < 90) {
      active = false;
      const medal = runElapsed < 14 ? "🥇 GOLD" : runElapsed < 22 ? "🥈 SILVER" : "🥉 BRONZE";
      if (typeof AudioSFX !== "undefined") AudioSFX.train();
      if (onComplete) onComplete(runElapsed, medal);
      return;
    }

    const targetCam = Math.max(0, Math.min(goalX - vw * 0.58, p.x - vw * 0.34));
    camX += (targetCam - camX) * Math.min(1, dt * 8);

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 460 * dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  function failRun(msg) {
    if (lives > 1) {
      lives--;
      p.x = spawnX;
      p.y = spawnY;
      p.vx = 0;
      p.vy = 0;
      camX = 0;
      if (typeof AudioSFX !== "undefined") AudioSFX.crit();
      spawnSplash(spawnX, spawnY, "#ff7766", 18);
      if (onLifeLost) onLifeLost(lives);
      return;
    }
    active = false;
    if (typeof AudioSFX !== "undefined") AudioSFX.crit();
    if (onFail) onFail(msg);
  }

  function render(ctx, vw, vh, faction) {
    if (!active || !p) return;
    const isSun = factionId === "sunforged";
    const th = theme || {
      floor: isSun ? "#1e2e24" : "#24191e",
      wall: isSun ? "#162026" : "#1c1317",
      wallTop: isSun ? "#2b3d38" : "#3b2429",
      accent: isSun ? "#63c95b" : "#ff8c42",
      glow: isSun ? "#ffe484" : "#ffbb4a",
      crystal: isSun ? "#5cd67d" : "#ff7733"
    };

    // Rich themed sky/cavern gradient background filling 100% viewport (plus illustrated dungeon artwork!)
    const bgImg = getBgImg(bgId);
    if (bgImg) {
      const iw = bgImg.naturalWidth, ih = bgImg.naturalHeight;
      const sc = Math.max((vw + 160) / iw, vh / ih);
      const dw = iw * sc, dh = ih * sc;
      const px = -((camX * 0.14) % 160);
      ctx.drawImage(bgImg, px, (vh - dh) / 2, dw, dh);
      ctx.fillStyle = "rgba(8, 10, 18, 0.44)";
      ctx.fillRect(0, 0, vw, vh);
    } else {
      const bgG = ctx.createLinearGradient(0, 0, 0, vh);
      bgG.addColorStop(0, th.wall);
      bgG.addColorStop(0.55, th.floor);
      bgG.addColorStop(1, "#090a12");
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, vw, vh);
    }

    // Subtle parallax pillars/ruins in background
    ctx.save();
    for (let i = 0; i < 12; i++) {
      const px = ((i * 220) - camX * 0.25 + 4000) % (vw + 260) - 100;
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      ctx.fillRect(px, 60 + (i % 3) * 40, 44 + (i % 2) * 20, vh);
      ctx.fillStyle = th.crystal;
      ctx.globalAlpha = 0.16;
      ctx.fillRect(px + 12, 95 + (i % 3) * 40, 12, 48);
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    ctx.save();
    ctx.translate(-camX, 0);

    // Platforms
    for (const pl of platforms) {
      ctx.fillStyle = th.wall;
      ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.strokeRect(pl.x, pl.y, pl.w, pl.h);

      // Moving platform glow trim
      if (pl.moveX) {
        ctx.strokeStyle = th.glow;
        ctx.lineWidth = 2;
        ctx.strokeRect(pl.x + 3, pl.y + 8, pl.w - 6, pl.h - 12);
      }

      // Lush themed top lip
      ctx.fillStyle = th.accent;
      ctx.fillRect(pl.x - 2, pl.y - 4, pl.w + 4, 10);
    }

    // Floating gold coins
    for (const c of coins) {
      if (c.taken) continue;
      const bob = Math.sin(time * 5 + c.x * 0.05) * 4;
      ctx.fillStyle = "#ffd64d";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c.x, c.y + bob, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Glowing Quest Relic
    if (relic && !relic.taken) {
      const bob = Math.sin(time * 4) * 7;
      ctx.save();
      ctx.shadowColor = "#6efaff";
      ctx.shadowBlur = 22 + Math.sin(time * 6) * 6;
      ctx.translate(relic.x, relic.y + bob);
      ctx.rotate(Math.sin(time * 2.5) * 0.2);
      ctx.fillStyle = "#7cf8ff";
      ctx.strokeStyle = "#fff8d6";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(13, 0);
      ctx.lineTo(0, 18);
      ctx.lineTo(-13, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Spring bounce pads
    for (const sp of springs) {
      ctx.fillStyle = "#e04c4c";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y - 4, 20, 8, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe26a";
      ctx.fillRect(sp.x - 8, sp.y - 10, 16, 4);
    }

    // Spikes
    for (const sp of spikes) {
      const count = Math.max(2, Math.floor(sp.w / 16));
      for (let i = 0; i < count; i++) {
        const sx = sp.x + i * 16;
        ctx.beginPath();
        ctx.moveTo(sx, sp.y);
        ctx.lineTo(sx + 8, sp.y - 20);
        ctx.lineTo(sx + 16, sp.y);
        ctx.closePath();
        ctx.fillStyle = "#d4dce8";
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Bouncy Slime Blocks
    for (const s of slimes) {
      if (!s.alive) continue;
      const squash = 1 + Math.sin(time * 7 + s.x) * 0.08;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(squash, 1 / squash);
      ctx.beginPath();
      ctx.arc(0, -10, s.r, Math.PI, 0);
      ctx.lineTo(s.r, 0);
      ctx.lineTo(-s.r, 0);
      ctx.closePath();
      ctx.fillStyle = th.accent;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-5, -12, 3.2, 0, Math.PI * 2);
      ctx.arc(5, -12, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-4.5, -11.5, 1.6, 0, Math.PI * 2);
      ctx.arc(5.5, -11.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const cb = Math.sin(time * 6) * 3;
      ctx.strokeStyle = "#ffe270";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(s.x - 6, s.y - 38 + cb);
      ctx.lineTo(s.x, s.y - 32 + cb);
      ctx.lineTo(s.x + 6, s.y - 38 + cb);
      ctx.stroke();
    }

    // Flag Goal
    ctx.strokeStyle = "#e8dfc8";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(goalX, goalY);
    ctx.lineTo(goalX, goalY - 88);
    ctx.stroke();
    const wave = Math.sin(time * 5) * 6;
    ctx.fillStyle = faction.primary;
    ctx.beginPath();
    ctx.moveTo(goalX, goalY - 86);
    ctx.lineTo(goalX + 46 + wave, goalY - 70);
    ctx.lineTo(goalX, goalY - 52);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Hero
    if (typeof CartoonSprites !== "undefined") {
      CartoonSprites.drawHero(
        ctx,
        { x: p.x, y: p.y + 4, angle: p.facing > 0 ? 0 : Math.PI, attackCd: 0, shield: 0, weaponTier: 0, armorTier: 0 },
        faction,
        time,
        Math.abs(p.vx) > 10
      );
    }

    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // Top progress banner
    const bw = Math.min(460, vw * 0.62);
    const bx = (vw - bw) / 2;
    ctx.save();
    ctx.fillStyle = "rgba(18, 22, 36, 0.9)";
    ctx.strokeStyle = "#d4ad55";
    ctx.lineWidth = 2;
    ctx.fillRect(bx, 16, bw, 58);
    ctx.strokeRect(bx, 16, bw, 58);
    ctx.font = "bold 17px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f3ce78";
    ctx.fillText(courseIdx === 0 ? "Canopy Run" : "Rootbound Trial", vw / 2, 38);
    ctx.font = "600 11.5px 'Segoe UI', sans-serif";
    ctx.fillStyle = "#d6dce8";
    ctx.fillText("Grab coins • Use bounce pads • Stomp slimes • Avoid spikes!", vw / 2, 54);
    const prog = Math.max(0, Math.min(1, p.x / goalX));
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(bx + 26, 62, bw - 52, 5);
    ctx.fillStyle = th.accent;
    ctx.fillRect(bx + 26, 62, (bw - 52) * prog, 5);
    ctx.restore();

    // Screen-space 2D Parkour Lives Indicator (current + backup life!)
    ctx.save();
    ctx.fillStyle = "rgba(14, 16, 28, 0.84)";
    ctx.strokeStyle = "#d4ad55";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(vw / 2 - 74, 16, 148, 36, 18);
    ctx.fill();
    ctx.stroke();
    ctx.font = "bold 16px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff3d1";
    ctx.fillText(`Lives: ${lives >= 1 ? "❤️" : "🖤"} ${lives >= 2 ? "❤️" : "🖤"}  •  ${runElapsed.toFixed(1)}s`, vw / 2, 40);
    ctx.restore();
  }

  return { start, stop, isActive, update, render };
})();
