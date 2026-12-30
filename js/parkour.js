// Rift Warriors — Pure 2D Side-Scrolling Parkour Engine (Canopy Run & Rootbound Trial)
// Stone brick platforms, lush grass tops, sharp spikes, bouncy slime block enemies, flag goal & progress bar

const Parkour = (() => {
  const INK = "#1b1210";
  const GRAVITY = 1580;
  const JUMP_VEL = -610;
  const BOUNCE_VEL = -710;
  const MOVE_SPEED = 295;

  const bgGreen = new Image();
  bgGreen.src = "assets/story_sun_5.jpg";
  const bgEmber = new Image();
  bgEmber.src = "assets/story_ash_5.jpg";

  let active = false;
  let courseIdx = 0; // 0 = Run 1 (Canopy Run), 1 = Run 2 (Rootbound Trial)
  let factionId = "sunforged";
  let onComplete = null;
  let onFail = null;

  let p = null; // hero physics state
  let camX = 0;
  let platforms = [];
  let spikes = [];
  let slimes = [];
  let goalX = 1800;
  let goalY = 380;
  let particles = [];
  let time = 0;

  function buildCourse(idx, vw, vh) {
    const baseY = Math.round(Math.min(540, Math.max(360, vh * 0.68)));
    if (idx === 0) {
      // Run 1: Canopy Run (friendly intro jumps + bouncy slime blocks + spikes)
      platforms = [
        { x: 0,    y: baseY,      w: 360, h: 240 },
        { x: 455,  y: baseY - 25, w: 340, h: 72 },
        { x: 890,  y: baseY - 5,  w: 290, h: 72 },
        { x: 1275, y: baseY - 55, w: 320, h: 72 },
        { x: 1690, y: baseY - 20, w: 360, h: 240 }
      ];
      spikes = [
        { x: 600,  y: baseY - 25, w: 48 },
        { x: 1055, y: baseY - 5,  w: 48 }
      ];
      slimes = [
        { x: 520,  y: baseY - 25, minX: 470, maxX: 575, vx: 60, alive: true, r: 16 },
        { x: 960,  y: baseY - 5,  minX: 905, maxX: 1030, vx: -65, alive: true, r: 16 },
        { x: 1410, y: baseY - 55, minX: 1295, maxX: 1565, vx: 78, alive: true, r: 16 }
      ];
      goalX = 1885;
      goalY = baseY - 20;
    } else {
      // Run 2: Rootbound Trial (higher climbs, tighter gaps, more spikes & bouncy slimes!)
      platforms = [
        { x: 0,    y: baseY,       w: 310, h: 260 },
        { x: 410,  y: baseY - 50,  w: 260, h: 66 },
        { x: 775,  y: baseY - 95,  w: 300, h: 66 },
        { x: 1185, y: baseY - 40,  w: 330, h: 66 },
        { x: 1620, y: baseY - 105, w: 290, h: 66 },
        { x: 2010, y: baseY - 45,  w: 360, h: 260 }
      ];
      spikes = [
        { x: 510,  y: baseY - 50,  w: 48 },
        { x: 895,  y: baseY - 95,  w: 48 },
        { x: 1320, y: baseY - 40,  w: 64 },
        { x: 1745, y: baseY - 105, w: 48 }
      ];
      slimes = [
        { x: 445,  y: baseY - 50,  minX: 422, maxX: 492, vx: 55, alive: true, r: 16 },
        { x: 825,  y: baseY - 95,  minX: 790, maxX: 878, vx: 65, alive: true, r: 16 },
        { x: 1240, y: baseY - 40,  minX: 1200, maxX: 1300, vx: 72, alive: true, r: 16 },
        { x: 1415, y: baseY - 40,  minX: 1395, maxX: 1495, vx: -70, alive: true, r: 16 },
        { x: 1675, y: baseY - 105, minX: 1635, maxX: 1725, vx: 75, alive: true, r: 16 }
      ];
      goalX = 2205;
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
    camX = 0;
    particles = [];
  }

  function start(idx, fId, vw, vh, cbComplete, cbFail) {
    courseIdx = idx;
    factionId = fId || "sunforged";
    onComplete = cbComplete;
    onFail = cbFail;
    buildCourse(idx, vw, vh);
    active = true;
    time = 0;
  }

  function stop() {
    active = false;
  }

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

    // Horizontal input
    let mx = 0;
    if (keys["a"] || keys["arrowleft"] || keys["_pLeft"]) mx -= 1;
    if (keys["d"] || keys["arrowright"] || keys["_pRight"]) mx += 1;
    p.vx = mx * MOVE_SPEED;
    if (mx !== 0) p.facing = mx > 0 ? 1 : -1;

    // Coyote time + Jump
    if (p.grounded) p.coyote = 0.12;
    else p.coyote = Math.max(0, p.coyote - dt);

    const jumpPressed = keys[" "] || keys["w"] || keys["arrowup"] || keys["_pJump"];
    if (jumpPressed && p.coyote > 0) {
      p.vy = JUMP_VEL;
      p.grounded = false;
      p.coyote = 0;
      if (typeof AudioSFX !== "undefined") AudioSFX.swing();
      spawnSplash(p.x, p.y + 18, factionId === "sunforged" ? "#d6f5b0" : "#ffaa66", 7);
    }

    // Physics integration
    const prevBottom = p.y + p.h / 2;
    p.vy = Math.min(980, p.vy + GRAVITY * dt);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.x < 24) p.x = 24;

    // One-way top platform landings + solid block top
    p.grounded = false;
    const newBottom = p.y + p.h / 2;
    for (const pl of platforms) {
      const horiz = p.x + p.w * 0.4 > pl.x && p.x - p.w * 0.4 < pl.x + pl.w;
      if (horiz && p.vy >= 0 && prevBottom <= pl.y + 14 && newBottom >= pl.y) {
        p.y = pl.y - p.h / 2;
        p.vy = 0;
        p.grounded = true;
      }
    }

    // Slime block enemies: stomp from above to bounce & squash! Side touch = hazard
    for (const s of slimes) {
      if (!s.alive) continue;
      s.x += s.vx * dt;
      if (s.x < s.minX) { s.x = s.minX; s.vx = Math.abs(s.vx); }
      if (s.x > s.maxX) { s.x = s.maxX; s.vx = -Math.abs(s.vx); }

      const sy = s.y - s.r;
      const dx = Math.abs(p.x - s.x);
      const dy = Math.abs(p.y - sy);
      if (dx < s.r + 14 && dy < s.r + 18) {
        if (p.vy > 0 && p.y < sy + 4) {
          // Stomp bounce!
          s.alive = false;
          p.vy = BOUNCE_VEL;
          p.grounded = false;
          if (typeof AudioSFX !== "undefined") { AudioSFX.hit(); AudioSFX.coin(); }
          spawnSplash(s.x, sy, factionId === "sunforged" ? "#6ef07a" : "#ff8844", 18);
        } else {
          // Side contact -> redo wave (keep all loot!)
          failRun("A Slime knocked you back! Redo the wave (loot kept!).");
          return;
        }
      }
    }

    // Spikes check
    for (const sp of spikes) {
      if (
        p.x + 10 > sp.x + 4 &&
        p.x - 10 < sp.x + sp.w - 4 &&
        p.y + p.h / 2 > sp.y - 16 &&
        p.y - p.h / 2 < sp.y
      ) {
        failRun("Hit spikes! Redo the combat wave (nothing lost!).");
        return;
      }
    }

    // Fall into abyss check
    if (p.y > vh + 120) {
      failRun("Fell into the chasm! Redo the combat wave (nothing lost!).");
      return;
    }

    // Goal Flag reached!
    if (p.x >= goalX - 24 && Math.abs(p.y - (goalY - 24)) < 90) {
      active = false;
      if (typeof AudioSFX !== "undefined") AudioSFX.train();
      if (onComplete) onComplete();
      return;
    }

    // Smooth horizontal camera follow
    const targetCam = Math.max(0, Math.min(goalX - vw * 0.58, p.x - vw * 0.34));
    camX += (targetCam - camX) * Math.min(1, dt * 8);

    // Particles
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
    active = false;
    if (typeof AudioSFX !== "undefined") AudioSFX.crit();
    if (onFail) onFail(msg);
  }

  function render(ctx, vw, vh, faction) {
    if (!active || !p) return;
    const isSun = factionId === "sunforged";
    const bg = isSun ? bgGreen : bgEmber;

    // 1. Dark atmospheric backdrop with soft woodland clearing image
    ctx.fillStyle = isSun ? "#0e1a18" : "#170e12";
    ctx.fillRect(0, 0, vw, vh);
    if (bg.complete && bg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.52;
      const sc = Math.max(vw / bg.naturalWidth, vh / bg.naturalHeight);
      const dw = bg.naturalWidth * sc;
      const dh = bg.naturalHeight * sc;
      ctx.drawImage(bg, -camX * 0.14, (vh - dh) * 0.25, dw, dh);
      ctx.restore();
    }

    // Deep bottom chasm mist
    const mist = ctx.createLinearGradient(0, vh * 0.55, 0, vh);
    mist.addColorStop(0, "rgba(10, 14, 22, 0)");
    mist.addColorStop(1, isSun ? "rgba(8, 22, 22, 0.92)" : "rgba(22, 10, 12, 0.94)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, vh * 0.55, vw, vh * 0.45);

    ctx.save();
    ctx.translate(-camX, 0);

    // 2. Dark Stone Brick Platforms with Lush Grass Tops
    for (const pl of platforms) {
      // Main brick body
      ctx.fillStyle = isSun ? "#2b323d" : "#2f252b";
      ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.strokeRect(pl.x, pl.y, pl.w, pl.h);

      // Mortar brick rows
      ctx.strokeStyle = "rgba(180, 195, 210, 0.18)";
      ctx.lineWidth = 1.5;
      for (let ry = pl.y + 20; ry < pl.y + pl.h; ry += 20) {
        ctx.beginPath();
        ctx.moveTo(pl.x, ry);
        ctx.lineTo(pl.x + pl.w, ry);
        ctx.stroke();
        const off = ((ry - pl.y) / 20) % 2 === 0 ? 0 : 22;
        for (let rx = pl.x + off; rx < pl.x + pl.w; rx += 44) {
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx, Math.min(pl.y + pl.h, ry + 20));
          ctx.stroke();
        }
      }

      // Lush grassy top strip with blades
      ctx.fillStyle = isSun ? "#5db852" : "#d96c38";
      ctx.fillRect(pl.x - 2, pl.y - 4, pl.w + 4, 10);
      ctx.strokeStyle = isSun ? "#8ce072" : "#ffaa5c";
      ctx.lineWidth = 2;
      for (let gx = pl.x + 8; gx < pl.x + pl.w - 6; gx += 16) {
        ctx.beginPath();
        ctx.moveTo(gx, pl.y - 4);
        ctx.lineTo(gx - 3, pl.y - 11);
        ctx.moveTo(gx + 5, pl.y - 4);
        ctx.lineTo(gx + 8, pl.y - 10);
        ctx.stroke();
      }
    }

    // 3. Sharp Spikes
    for (const sp of spikes) {
      const count = Math.max(2, Math.floor(sp.w / 16));
      for (let i = 0; i < count; i++) {
        const sx = sp.x + i * 16;
        ctx.beginPath();
        ctx.moveTo(sx, sp.y);
        ctx.lineTo(sx + 8, sp.y - 20);
        ctx.lineTo(sx + 16, sp.y);
        ctx.closePath();
        ctx.fillStyle = "#c8d0dc";
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // 4. Bouncy Slime Block Enemies (with golden stomp chevron!)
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
      ctx.fillStyle = isSun ? "#47d15c" : "#ff6b35";
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Cute eyes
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

      // Bouncing downward chevron hint ("jump on me!")
      const cb = Math.sin(time * 6) * 3;
      ctx.strokeStyle = "#ffe270";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(s.x - 6, s.y - 38 + cb);
      ctx.lineTo(s.x, s.y - 32 + cb);
      ctx.lineTo(s.x + 6, s.y - 38 + cb);
      ctx.stroke();
    }

    // 5. Goal Victory Flag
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

    // 6. Hero Sprite (reusing our cartoon hero!)
    if (typeof CartoonSprites !== "undefined") {
      CartoonSprites.drawHero(
        ctx,
        {
          x: p.x,
          y: p.y + 4,
          angle: p.facing > 0 ? 0 : Math.PI,
          attackCd: 0,
          shield: 0,
          weaponTier: 0,
          armorTier: 0
        },
        faction,
        time,
        Math.abs(p.vx) > 10
      );
    }

    // Splash particles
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

    // 7. Top Parkour Progress Bar Banner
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
    ctx.fillText("Jump on slimes • Avoid spikes • Reach the Flag!", vw / 2, 54);

    // Track line
    const prog = Math.max(0, Math.min(1, p.x / goalX));
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(bx + 26, 62, bw - 52, 5);
    ctx.fillStyle = "#6fd3a7";
    ctx.fillRect(bx + 26, 62, (bw - 52) * prog, 5);
    ctx.restore();
  }

  return { start, stop, isActive, update, render };
})();
