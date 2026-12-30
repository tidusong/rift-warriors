// Full-screen animated cinematic story cutscene engine
// 6 choreographed painted scenes with Ken Burns camera motion, crackling rift,
// marching armies, roaring fires, king duel, crown tumble, crystal aura, and fade-out

const Cutscene = (() => {
  const imgs = {
    kingdom: loadImg("assets/story_kingdom.jpg"),
    market: loadImg("assets/story_market.jpg"),
    riftHall: loadImg("assets/story_rift_hall.jpg"),
    throne: loadImg("assets/story_throne.jpg"),
    sunGate: loadImg("assets/bg_sunforged.jpg"),
    ashGate: loadImg("assets/bg_ashbound.jpg"),
    ashPanorama: loadImg("assets/ash_panorama.jpg"),
    ashBridge: loadImg("assets/ash_bridge.jpg"),
    ashRiftHall: loadImg("assets/ash_rift_hall.jpg"),
    ashThrone: loadImg("assets/ash_throne.jpg")
  };

  function loadImg(src) {
    const im = new Image();
    im.src = src;
    return im;
  }

  const TOTAL_DUR = 36.5;
  let active = false;
  let paused = false;
  let t = 0;
  let chosenFaction = "sunforged";
  let onComplete = null;
  let prevHitPlayed = false;
  let prevRiftPlayed = false;

  const fireSparks = [];
  for (let i = 0; i < 65; i++) {
    fireSparks.push({
      x: Math.random(),
      y: Math.random(),
      r: 1.5 + Math.random() * 3,
      vx: (Math.random() - 0.5) * 0.04,
      vy: -0.08 - Math.random() * 0.14,
      a: 0.4 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2
    });
  }

  function start(factionId, callback) {
    chosenFaction = factionId || "sunforged";
    onComplete = callback;
    t = 0;
    paused = false;
    active = true;
    prevHitPlayed = false;
    prevRiftPlayed = false;
    if (typeof AudioSFX !== "undefined") AudioSFX.startTitleMusic();
  }

  function stop(skipCallback = false) {
    active = false;
    const cb = onComplete;
    onComplete = null;
    if (!skipCallback && cb) cb();
  }

  function togglePause() {
    paused = !paused;
    return paused;
  }

  function isActive() { return active; }
  function isPaused() { return paused; }

  function update(dt) {
    if (!active || paused) return;
    t += dt;
    // Dramatic sound cues
    if (t >= 9.6 && !prevRiftPlayed) {
      prevRiftPlayed = true;
      if (typeof AudioSFX !== "undefined") AudioSFX.horn();
    }
    if (t >= 27.2 && !prevHitPlayed) {
      prevHitPlayed = true;
      if (typeof AudioSFX !== "undefined") {
        AudioSFX.crit();
        AudioSFX.castAsh();
      }
    }
    if (t >= TOTAL_DUR) {
      stop(false);
    }
  }

  // Converts normalized image coordinates (0..1, 0..1) into exact viewport pixels
  // matching drawCover() with exact foot-anchoring so characters NEVER drift into walls or clip!
  function mapPt(img, ix, iy, w, h, zoom = 1.0, panX = 0, panY = 0) {
    if (!img || !img.complete || img.naturalWidth === 0) {
      return { x: ix * w, y: iy * h };
    }
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const sc = Math.max(w / iw, h / ih) * zoom;
    const sw = w / sc;
    const sh = h / sc;
    const sx = Math.max(0, Math.min(iw - sw, (iw - sw) / 2 + panX));
    const sy = Math.max(0, Math.min(ih - sh, (ih - sh) / 2 + panY));
    return {
      x: (ix * iw - sx) * sc,
      y: (iy * ih - sy) * sc
    };
  }

  // Feet-anchored wrappers so passing (x, y) puts the character's BOOTS exactly on that stone tile!
  function drawKingAtFeet(ctx, x, y, sc, kind, t, aura = 0, fallen = false, lighting = "warm", swordBoost = 0) {
    drawKing(ctx, x, fallen ? y - 20 * sc : y - 54 * sc, sc, kind, t, aura, fallen, lighting, swordBoost);
  }
  function drawSoldierAtFeet(ctx, x, y, sc, kind, t, seed, lighting = "warm") {
    drawSoldier(ctx, x, y - 34 * sc, sc, kind, t, seed, lighting);
  }
  function drawVillagerAtFeet(ctx, x, y, sc, hair, tunic, t, seed, mood = "happy", lighting = "warm") {
    drawVillager(ctx, x, y - 29 * sc, sc, hair, tunic, t, seed, mood, lighting);
  }

  function drawCover(ctx, img, w, h, zoom = 1.04, panX = 0, panY = 0) {
    if (!img || !img.complete || img.naturalWidth === 0) {
      ctx.fillStyle = "#120f17";
      ctx.fillRect(0, 0, w, h);
      return;
    }
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const sc = Math.max(w / iw, h / ih) * zoom;
    const sw = w / sc;
    const sh = h / sc;
    const sx = Math.max(0, Math.min(iw - sw, (iw - sw) / 2 + panX));
    const sy = Math.max(0, Math.min(ih - sh, (ih - sh) / 2 + panY));
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  }

  function getScript() {
    const isSun = chosenFaction === "sunforged";
    return {
      isSun,
      ourKing: isSun ? "King Aurelian" : "King Vaelgor",
      rivalKing: isSun ? "King Vaelgor" : "King Aurelian",
      ourCity: isSun ? "Dawnspire" : "Emberfall",
      rivalArmy: isSun ? "Vaelgor's warriors" : "Aurelian's knights",
      ourPrimary: isSun ? "#f2c14e" : "#ff6d3d",
      ourDark: isSun ? "#3d5585" : "#401b16",
      rivalPrimary: isSun ? "#ff5c33" : "#ffd25a",
      rivalGlow: isSun ? "#ff4e22" : "#b973ff",
      panoramaImg: isSun ? imgs.kingdom : imgs.ashPanorama,
      streetImg: isSun ? imgs.market : imgs.ashBridge,
      riftImg: isSun ? imgs.riftHall : imgs.ashRiftHall,
      throneImg: isSun ? imgs.throne : imgs.ashThrone,
      gateImg: isSun ? imgs.sunGate : imgs.ashGate,
      sub1: isSun
        ? "Under King Aurelian, the markets of Dawnspire flourished."
        : "On Bell Day, King Vaelgor walked the bridges of Emberfall.",
      sub3a: isSun
        ? "Vaelgor's warriors set the streets of Dawnspire ablaze."
        : "Aurelian's knights burned the ember towers.",
      sub5: isSun
        ? "Vaelgor claimed the castle. No one dared ring the bells."
        : "Aurelian claimed Emberfall Citadel. The ember bells fell silent."
    };
  }

  function render(ctx, w, h) {
    if (!active) return;
    const sc = getScript();
    const barH = Math.max(48, Math.round(h * 0.08));
    const viewY = barH;
    const viewH = h - barH * 2;
    let subtitle = "";

    ctx.fillStyle = "#060609";
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, viewY, w, viewH);
    ctx.clip();
    ctx.translate(0, viewY);

    // Subtle screen shake during duel clash
    let shakeX = 0, shakeY = 0;
    if (t >= 27.1 && t <= 28.0) {
      const p = 1 - (t - 27.1) / 0.9;
      shakeX = (Math.random() - 0.5) * 26 * p;
      shakeY = (Math.random() - 0.5) * 18 * p;
      ctx.translate(shakeX, shakeY);
    }

    if (t < 5.2) {
      // SCENE 1A: Sweeping Kingdom Panorama
      const p = t / 5.2;
      const z = 1.03 + p * 0.06;
      const px = -22 + p * 44;
      drawCover(ctx, sc.panoramaImg, w, viewH, z, px, 0);
      if (!sc.isSun) {
        const bp = mapPt(sc.panoramaImg, 0.56 + p * 0.14, 0.85, w, viewH, z, px, 0);
        drawSailboat(ctx, bp.x, bp.y + Math.sin(t * 2.5) * 2.5, 0.82);
      }
      drawSunMotes(ctx, w, viewH, t, sc.isSun ? "rgba(255,232,150," : "rgba(255,160,110,");
      subtitle = sc.sub1;
    } else if (t < 9.5) {
      // SCENE 1B: Peaceful Market Street / Citadel Bridge (10x10 grid-verified floor coordinates!)
      const localT = t - 5.2;
      const p = localT / 4.3;
      const z = 1.0;
      drawCover(ctx, sc.streetImg, w, viewH, z, 0, 0);
      const stMood = sc.isSun ? "warm" : "dusk";

      // Back villagers on narrower middle road (y = 0.77, x: 0.42..0.57)
      const vBackL = mapPt(sc.streetImg, 0.42, 0.77, w, viewH, z, 0, 0);
      const vBackR = mapPt(sc.streetImg, 0.57, 0.77, w, viewH, z, 0, 0);
      // Front villagers on wide open foreground cobblestone road (y = 0.86, x: 0.36..0.62)
      const vFrontL = mapPt(sc.streetImg, 0.36, 0.86, w, viewH, z, 0, 0);
      const vFrontR = mapPt(sc.streetImg, 0.62, 0.86, w, viewH, z, 0, 0);
      // King walks smoothly down dead-center road toward viewer!
      const kingY = 0.79 + p * 0.06;
      const kp = mapPt(sc.streetImg, 0.49, kingY, w, viewH, z, 0, 0);
      const kScale = (0.72 + p * 0.16) * Math.min(1.0, viewH / 520);

      drawVillagerAtFeet(ctx, vBackL.x, vBackL.y, 0.68, "#4f6b3a", "#9c8248", localT, 3.0, "happy", stMood);
      drawVillagerAtFeet(ctx, vBackR.x, vBackR.y, 0.68, "#6e4228", "#9c4e38", localT, 2.2, "happy", stMood);
      drawKingAtFeet(ctx, kp.x, kp.y, kScale, sc.isSun ? "sun" : "ash", localT, 0, false, stMood);
      drawVillagerAtFeet(ctx, vFrontL.x, vFrontL.y, 0.88, "#7d5432", "#47698f", localT, 0, "happy", stMood);
      drawVillagerAtFeet(ctx, vFrontR.x, vFrontR.y, 0.88, "#b57a4a", "#a38f73", localT, 1.3, "happy", stMood);
      subtitle = sc.sub1;
    } else if (t < 16.5) {
      // SCENE 2: A rift tore open — rival King marches down the EXACT open floor between braziers!
      const localT = t - 9.5;
      const p = localT / 7.0;
      const z = 1.0;
      drawCover(ctx, sc.riftImg, w, viewH, z, 0, 0);

      // Vertical glowing portal rift dead-center inside each hall's actual archway
      const pp = mapPt(sc.riftImg, 0.50, sc.isSun ? 0.50 : 0.35, w, viewH, z, 0, 0);
      const portalH = sc.isSun ? viewH * 0.50 : viewH * 0.38;
      if (localT < 4.5) {
        const riftW = localT < 1.2 ? (localT / 1.2) * 34 : Math.max(0, 34 * (1 - (localT - 3.2) / 1.3));
        drawVerticalPortal(ctx, pp.x, pp.y, riftW, portalH, sc.rivalGlow, localT);
      }

      // Dramatic lightning shockwave ring when the rift opens
      if (localT > 0.4 && localT < 1.6) {
        const rp = (localT - 0.4) / 1.2;
        ctx.save();
        ctx.globalAlpha = (1 - rp) * 0.7;
        ctx.strokeStyle = sc.rivalGlow;
        ctx.lineWidth = 6 * (1 - rp);
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, 20 + rp * 220, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Panicked villagers running straight OUT into the open foreground corners (completely clearing ALL braziers!)
      if (localT < 3.4) {
        const fleeP = Math.min(1, localT / 2.6);
        const startY = sc.isSun ? 0.80 : 0.74;
        const lp = mapPt(sc.riftImg, 0.43 - fleeP * 0.16, startY + fleeP * 0.11, w, viewH, z, 0, 0);
        const rp = mapPt(sc.riftImg, 0.57 + fleeP * 0.16, startY + fleeP * 0.11, w, viewH, z, 0, 0);
        drawVillagerAtFeet(ctx, lp.x, lp.y, 0.74 + fleeP * 0.22, "#5e2a30", "#7d683d", localT * 2.5, 0.5, "scared", "rift");
        drawVillagerAtFeet(ctx, rp.x, rp.y, 0.74 + fleeP * 0.22, "#364f7a", "#7a6640", localT * 2.5, 1.8, "scared", "rift");
      }

      // Rival army marching down the open stone floor (story_rift_hall: y 0.72..0.85, x 0.39..0.61; ash_rift_hall: cyan rune circle y 0.65..0.84, x 0.34..0.66)
      if (localT > 1.3) {
        const march = Math.min(1, (localT - 1.3) / 3.6);
        const backBaseY = sc.isSun ? 0.73 : 0.65;
        const frontBaseY = sc.isSun ? 0.78 : 0.71;
        const marchDist = sc.isSun ? 0.08 : 0.11;
        const maxSpan = sc.isSun ? 0.044 : 0.068;

        for (let row = 0; row < 2; row++) {
          const count = 4;
          const ry = (row === 0 ? backBaseY : frontBaseY) + march * marchDist;
          const s = (row === 0 ? 0.54 : 0.66) + march * 0.14;
          for (let i = 0; i < count; i++) {
            const ix = 0.50 + (i - (count - 1) / 2) * maxSpan * (0.75 + march * 0.35);
            const sp = mapPt(sc.riftImg, ix, ry, w, viewH, z, 0, 0);
            drawSoldierAtFeet(ctx, sp.x, sp.y, s, !sc.isSun ? "sun" : "ash", localT, i + row * 4, "rift");
          }
        }
        const rkY = (sc.isSun ? 0.76 : 0.68) + march * (marchDist + 0.03);
        const rkp = mapPt(sc.riftImg, 0.50, rkY, w, viewH, z, 0, 0);
        const rkScale = 0.62 + march * 0.32;
        drawKingAtFeet(ctx, rkp.x, rkp.y, rkScale, !sc.isSun ? "sun" : "ash", localT, march > 0.75 ? 1 : 0, false, "rift");
      }
      subtitle = `A rift tore open. Through it marched ${sc.rivalKing}.`;
    } else if (t < 23.5) {
      // SCENE 3: Streets / bridge ablaze — fires ON actual roofs/canopies, combat strictly ON center road!
      const localT = t - 16.5;
      const p = localT / 7.0;
      const z = 1.0;
      drawCover(ctx, sc.streetImg, w, viewH, z, 0, 0);
      // Dramatic warm night fire atmosphere
      ctx.fillStyle = "rgba(38, 12, 16, 0.48)";
      ctx.fillRect(0, 0, w, viewH);

      // Exact grid-verified roof & canopy fire positions
      const fireSpots = sc.isSun
        ? [
            { x: 0.11, y: 0.56, s: 1.15, ph: 0 },
            { x: 0.25, y: 0.56, s: 0.82, ph: 1.3 },
            { x: 0.88, y: 0.55, s: 1.22, ph: 2.5 },
            { x: 0.66, y: 0.57, s: 0.78, ph: 0.7 }
          ]
        : [
            { x: 0.26, y: 0.60, s: 1.02, ph: 0.2 },
            { x: 0.37, y: 0.56, s: 0.72, ph: 1.5 },
            { x: 0.73, y: 0.60, s: 1.08, ph: 2.7 },
            { x: 0.62, y: 0.56, s: 0.74, ph: 0.9 }
          ];
      fireSpots.forEach((f) => {
        const fp = mapPt(sc.streetImg, f.x, f.y, w, viewH, z, 0, 0);
        drawRealisticFire(ctx, fp.x, fp.y, f.s, localT, f.ph);
      });
      drawFireSparks(ctx, w, viewH, localT);

      // Advancing enemy soldiers strictly INSIDE the open cobblestone center road (x: 0.49..0.60, y: 0.74..0.85)
      const adv = [
        { x: 0.50 - p * 0.01, y: 0.74 + p * 0.02, s: 0.56 },
        { x: 0.55 - p * 0.02, y: 0.76 + p * 0.02, s: 0.62 },
        { x: 0.59 - p * 0.03, y: 0.82 + p * 0.01, s: 0.70 },
        { x: 0.55 - p * 0.03, y: 0.85,            s: 0.74 }
      ];
      adv.forEach((a, i) => {
        const sp = mapPt(sc.streetImg, a.x, a.y, w, viewH, z, 0, 0);
        drawSoldierAtFeet(ctx, sp.x, sp.y, a.s, !sc.isSun ? "sun" : "ash", localT * 1.4, i, "fire");
      });

      // Heroic King guarding scared child strictly on the open left-center cobblestone lane!
      const childP = mapPt(sc.streetImg, 0.37 + Math.min(0.02, p * 0.03), 0.88, w, viewH, z, 0, 0);
      const kingP = mapPt(sc.streetImg, 0.45, 0.86, w, viewH, z, 0, 0);
      const kSwing = localT > 3.2 && localT < 3.8 ? Math.sin(((localT - 3.2) / 0.6) * Math.PI) * 1.2 : 0;
      drawKingAtFeet(ctx, kingP.x, kingP.y, Math.min(0.92, viewH / 540), sc.isSun ? "sun" : "ash", localT, 0, false, "fire", kSwing);
      drawVillagerAtFeet(ctx, childP.x, childP.y, 0.68, "#9c7b52", "#4b6285", localT * 1.8, 0.2, "scared", "fire");

      subtitle = localT < 3.4 ? sc.sub3a : `${sc.ourKing} turned back for one last child.`;
    } else if (t < 31.0) {
      // SCENE 4: The Duel of Kings — full bodies visible + REAL lunge & sword clash! (User LOVED this!)
      const localT = t - 23.5;
      const z = 1.02 + Math.min(0.04, localT * 0.006);
      drawCover(ctx, sc.gateImg, w, viewH, z, 0, 28);
      ctx.fillStyle = "rgba(10, 8, 16, 0.24)";
      ctx.fillRect(0, 0, w, viewH);

      const duelLight = sc.isSun ? "warm" : "dusk";
      const guardSpots = sc.isSun
        ? [0.16, 0.22, 0.39, 0.61, 0.78, 0.84]
        : [0.18, 0.27, 0.38, 0.62, 0.73, 0.82];
      guardSpots.forEach((gxPct, i) => {
        const gp = mapPt(sc.gateImg, gxPct, 0.76, w, viewH, z, 0, 28);
        drawSoldierAtFeet(ctx, gp.x, gp.y, 0.64, !sc.isSun ? "sun" : "ash", localT, i, duelLight);
      });

      const clashTime = 3.7;
      const lungeStart = clashTime - 0.34;
      const fallen = localT >= clashTime;
      const auraBuild = localT > 1.7 && localT < clashTime + 1.5;

      let rkIx = 0.60;
      let rkSwing = 0;
      if (localT >= lungeStart && localT < clashTime) {
        const lp = (localT - lungeStart) / 0.34;
        const ease = lp * lp;
        rkIx = 0.60 - ease * 0.145;
        rkSwing = -1.6 + ease * 3.1;
      } else if (localT >= clashTime) {
        const recP = Math.min(1, (localT - clashTime) / 0.6);
        rkIx = 0.455 + recP * 0.055;
        rkSwing = 1.4 - recP * 1.1;
      }
      const rkp = mapPt(sc.gateImg, rkIx, 0.85, w, viewH, z, 0, 28);
      const okp = mapPt(sc.gateImg, 0.40, 0.85, w, viewH, z, 0, 28);

      if (auraBuild) {
        drawCrystalAura(ctx, rkp.x, rkp.y - 54, 82, sc.rivalGlow, localT);
      }

      ctx.save();
      if (!fallen) {
        drawKingAtFeet(ctx, okp.x, okp.y, Math.min(0.96, viewH / 520), sc.isSun ? "sun" : "ash", localT, 0, false, duelLight, 0);
      } else {
        const fallP = Math.min(1, (localT - clashTime) / 0.45);
        const fkp = mapPt(sc.gateImg, 0.40 - fallP * 0.05, 0.85 + fallP * 0.02, w, viewH, z, 0, 28);
        ctx.save();
        ctx.translate(fkp.x, fkp.y - 26);
        ctx.rotate(-fallP * Math.PI * 0.48);
        drawKing(ctx, 0, 0, Math.min(0.96, viewH / 520), sc.isSun ? "sun" : "ash", localT, 0, true, duelLight, 0);
        ctx.restore();

        const rollP = Math.min(1, (localT - clashTime) / 1.4);
        const crp = mapPt(sc.gateImg, 0.32 - rollP * 0.09, 0.86, w, viewH, z, 0, 28);
        const crY = crp.y - Math.abs(Math.sin(rollP * Math.PI * 2.5)) * 22 * (1 - rollP);
        ctx.save();
        ctx.translate(crp.x, crY);
        ctx.rotate(-rollP * 3.4);
        drawMiniCrown(ctx, sc.ourPrimary);
        ctx.restore();
      }
      ctx.restore();

      if (localT >= clashTime - 0.16 && localT <= clashTime + 0.32) {
        const sp = 1 - Math.abs(localT - clashTime) / 0.24;
        const slashX = (okp.x + rkp.x) * 0.5;
        const slashY = okp.y - 60;
        ctx.save();
        ctx.globalAlpha = Math.max(0, sp);
        ctx.strokeStyle = sc.rivalPrimary;
        ctx.lineWidth = 18 * sp;
        ctx.lineCap = "round";
        ctx.shadowColor = sc.rivalGlow;
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.arc(slashX + 26, slashY, 86, Math.PI * 0.72, Math.PI * 1.48);
        ctx.stroke();
        ctx.strokeStyle = "#fff9e0";
        ctx.lineWidth = 6 * sp;
        ctx.beginPath();
        ctx.arc(slashX + 26, slashY, 86, Math.PI * 0.78, Math.PI * 1.42);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = `rgba(255, 240, 200, ${sp * 0.52})`;
        ctx.fillRect(0, 0, w, viewH);
      }

      drawKingAtFeet(ctx, rkp.x, rkp.y, Math.min(0.96, viewH / 520), !sc.isSun ? "sun" : "ash", localT, auraBuild ? 1 : 0, false, duelLight, rkSwing);
      subtitle = fallen ? `That night, ${sc.ourKing} fell.` : `${sc.ourKing} stood alone against ${sc.rivalKing}.`;
    } else {
      // SCENE 5: The Throne Claimed — guards strictly ON the carpet, ZERO brazier or pillar hits!
      const localT = t - 31.0;
      const p = localT / 5.5;
      const z = 1.0 + p * 0.06;
      drawCover(ctx, sc.throneImg, w, viewH, z, 0, 0);

      // Victorious Rival King centered right in front of the actual throne stairs/dais!
      const kingPos = mapPt(sc.throneImg, 0.50, sc.isSun ? 0.50 : 0.44, w, viewH, z, 0, 0);
      if (!sc.isSun) {
        drawCrystalWings(ctx, kingPos.x, kingPos.y - 54, 118, localT);
      }
      drawCrystalAura(ctx, kingPos.x, kingPos.y - 48, 92, sc.rivalGlow, localT);
      drawKingAtFeet(ctx, kingPos.x, kingPos.y, Math.min(0.96, viewH / 520), !sc.isSun ? "sun" : "ash", localT, 1, false, "throne", 0);

      if (sc.isSun) {
        // grid_story_throne.jpg: red carpet runs cleanly x: 0.39..0.61 at y=0.84, 0.43..0.57 at y=0.58!
        const rows = [
          { y: 0.62, dx: 0.075, s: 0.62 },
          { y: 0.73, dx: 0.090, s: 0.70 },
          { y: 0.84, dx: 0.105, s: 0.78 }
        ];
        rows.forEach((r, i) => {
          const lp = mapPt(sc.throneImg, 0.50 - r.dx, r.y, w, viewH, z, 0, 0);
          const rp = mapPt(sc.throneImg, 0.50 + r.dx, r.y, w, viewH, z, 0, 0);
          drawSoldierAtFeet(ctx, lp.x, lp.y, r.s, "ash", localT, i, "throne");
          drawSoldierAtFeet(ctx, rp.x, rp.y, r.s, "ash", localT, i + 4, "throne");
        });
      } else {
        // grid_ash_throne.jpg: circular crimson carpet strictly x: 0.30..0.70, y: 0.47..0.90!
        const arcGuards = [
          { y: 0.60, dx: 0.11, s: 0.62 },
          { y: 0.72, dx: 0.16, s: 0.70 },
          { y: 0.83, dx: 0.11, s: 0.78 }
        ];
        arcGuards.forEach((r, i) => {
          const lp = mapPt(sc.throneImg, 0.50 - r.dx, r.y, w, viewH, z, 0, 0);
          const rp = mapPt(sc.throneImg, 0.50 + r.dx, r.y, w, viewH, z, 0, 0);
          drawSoldierAtFeet(ctx, lp.x, lp.y, r.s, "sun", localT, i, "throne");
          drawSoldierAtFeet(ctx, rp.x, rp.y, r.s, "sun", localT, i + 4, "throne");
        });
      }

      if (p > 0.62) {
        const fade = (p - 0.62) / 0.38;
        ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, fade)})`;
        ctx.fillRect(0, 0, w, viewH);
      }
      subtitle = sc.sub5;
    }

    // Subtle film edge shadow inside viewport
    const vg = ctx.createRadialGradient(w / 2, viewH / 2, viewH * 0.35, w / 2, viewH / 2, w * 0.7);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, viewH);

    ctx.restore();

    // Letterbox black bars top & bottom
    ctx.fillStyle = "#060609";
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);

    // Subtitle text in lower letterbox
    ctx.font = `600 ${Math.max(17, Math.min(26, Math.round(w * 0.02)))}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f4efe4";
    ctx.fillText(subtitle, w / 2, h - barH * 0.52);

    // Smooth auto-advancing golden progress bar along the bottom edge
    const pct = Math.min(1, t / TOTAL_DUR);
    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    ctx.fillRect(0, h - 5, w, 5);
    ctx.fillStyle = sc.ourPrimary;
    ctx.fillRect(0, h - 5, w * pct, 5);
  }

  // Subtle ambient lighting filter so characters blend naturally into each painted background
  function getSceneFilter(lighting) {
    if (lighting === "rift") return "brightness(0.76) saturate(0.78) hue-rotate(-10deg)";
    if (lighting === "fire") return "brightness(0.84) saturate(0.95) sepia(0.28)";
    if (lighting === "dusk") return "brightness(0.82) saturate(0.82) sepia(0.18)";
    if (lighting === "throne") return "brightness(0.88) saturate(0.88) sepia(0.14)";
    return "brightness(0.92) saturate(0.85)";
  }

  // Detailed Kings matching the exact armor, helmets, capes, arms, and swords from the opening split screen!
  function drawKing(ctx, x, y, sc, kind, t, aura = 0, fallen = false, lighting = "warm", swordBoost = 0) {
    const isSun = kind === "sun";
    const bob = fallen ? 0 : Math.sin(t * 4.0) * 3.5;
    ctx.save();
    ctx.filter = getSceneFilter(lighting);
    ctx.translate(x, y + bob);
    ctx.scale(sc, sc);

    // Contact shadow
    if (!fallen) {
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.beginPath();
      ctx.ellipse(0, 56 - bob, 36, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Billowing multi-wave royal cape matching the opening warriors
    if (!fallen) {
      const wave = Math.sin(t * 7.2) * 14;
      const capeG = ctx.createLinearGradient(0, -24, 0, 56);
      if (isSun) {
        capeG.addColorStop(0, "#a82424");
        capeG.addColorStop(0.65, "#5e1116");
        capeG.addColorStop(1, "#f5c453");
      } else {
        capeG.addColorStop(0, "#d94f24");
        capeG.addColorStop(0.65, "#421111");
        capeG.addColorStop(1, "#ffbc6b");
      }
      ctx.fillStyle = capeG;
      ctx.beginPath();
      ctx.moveTo(-26, -20);
      ctx.lineTo(26, -20);
      ctx.quadraticCurveTo(46 + wave, 18, 42 + wave * 1.2, 54);
      ctx.lineTo(0 + wave * 0.4, 48);
      ctx.lineTo(-42 + wave * 0.6, 54);
      ctx.quadraticCurveTo(-46 + wave * 0.4, 18, -26, -20);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = isSun ? "#f5c453" : "#ff7d47";
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Armored greaves & sabatons
    for (const s of [-1, 1]) {
      ctx.fillStyle = isSun ? "#6b4f24" : "#1f1924";
      ctx.fillRect(s * 14 - 8, 22, 16, 28);
      ctx.strokeStyle = isSun ? "#f2c14e" : "#ff6a38";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(s * 14 - 8, 22, 16, 28);
      ctx.fillStyle = isSun ? "#d9a938" : "#291e26";
      ctx.fillRect(s * 14 - 9, 44, 18, 9);
    }

    // Tabard / volcanic sash
    ctx.fillStyle = isSun ? "#8a1e1e" : "#8a291a";
    ctx.beginPath();
    ctx.moveTo(-12, 14); ctx.lineTo(12, 14); ctx.lineTo(15, 48); ctx.lineTo(0, 54); ctx.lineTo(-15, 48);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isSun ? "#f5cb62" : "#ff8d52";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Sculpted armor cuirass
    const armorG = ctx.createLinearGradient(-26, -20, 26, 24);
    if (isSun) {
      armorG.addColorStop(0, "#fff0b8");
      armorG.addColorStop(0.32, "#d4a442");
      armorG.addColorStop(0.75, "#7d591f");
      armorG.addColorStop(1, "#3d290c");
    } else {
      armorG.addColorStop(0, "#4a3f4f");
      armorG.addColorStop(0.5, "#201924");
      armorG.addColorStop(1, "#0d090f");
    }
    ctx.fillStyle = armorG;
    ctx.beginPath();
    ctx.moveTo(-26, -18);
    ctx.quadraticCurveTo(0, -26, 26, -18);
    ctx.lineTo(20, 20);
    ctx.quadraticCurveTo(0, 28, -20, 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isSun ? "#291b07" : "#ff6d3d";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Chest emblem (Sun diamond vs Magma fissure veins)
    if (isSun) {
      ctx.fillStyle = "#fff5c4";
      ctx.shadowColor = "#ffd04d";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(0, -8); ctx.lineTo(8, 3); ctx.lineTo(0, 14); ctx.lineTo(-8, 3);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      ctx.strokeStyle = "#ff964f";
      ctx.shadowColor = "#ff4e1c";
      ctx.shadowBlur = 10;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-11, -9); ctx.lineTo(0, 4); ctx.lineTo(11, -9);
      ctx.moveTo(0, 4); ctx.lineTo(0, 16);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Layered Winged / Spiked Pauldrons
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(s * 28, -14);
      if (isSun) {
        ctx.fillStyle = "#c9922c";
        ctx.beginPath();
        ctx.moveTo(-14 * s, 0); ctx.quadraticCurveTo(0, -20, 18 * s, -6); ctx.lineTo(13 * s, 14); ctx.lineTo(-12 * s, 10);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#291b07";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else {
        ctx.fillStyle = "#261e29";
        ctx.beginPath();
        ctx.moveTo(-12 * s, 10); ctx.lineTo(-6 * s, -14); ctx.lineTo(15 * s, -24); ctx.lineTo(14 * s, 4); ctx.lineTo(10 * s, 14);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#ff7840";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Both armored arms (shield/fist off-hand + sword arm)
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const offS = isSun ? -1 : 1;
    ctx.strokeStyle = isSun ? "#d9a942" : "#3b3040";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(offS * 24, -10);
    ctx.lineTo(offS * 36, 8);
    ctx.lineTo(offS * 28, 22);
    ctx.stroke();
    if (isSun) {
      // Sunforged heraldic kite shield
      ctx.translate(offS * 28, 20);
      ctx.fillStyle = "#8f1d1d";
      ctx.beginPath();
      ctx.moveTo(-13, -15); ctx.lineTo(13, -15); ctx.lineTo(13, 4); ctx.quadraticCurveTo(10, 16, 0, 24); ctx.quadraticCurveTo(-10, 16, -13, 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f5cb62";
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else {
      // Ashbound glowing ember fist
      ctx.fillStyle = "#261c24";
      ctx.shadowColor = "#ff5c24";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(offS * 28, 22, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ff9d52";
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.restore();

    // Sword arm
    const swS = isSun ? 1 : -1;
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = isSun ? "#d9a942" : "#3b3040";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(swS * 24, -10);
    ctx.lineTo(swS * 36, 4);
    ctx.lineTo(swS * 30, 12);
    ctx.stroke();
    ctx.restore();

    // Matching Helm (Winged Greathelm vs Horned Obsidian War-Helm)
    ctx.save();
    ctx.translate(0, -40);
    if (isSun) {
      // Winged side crests
      for (const s of [-1, 1]) {
        ctx.fillStyle = "#f7d981";
        ctx.beginPath();
        ctx.moveTo(s * 18, -4); ctx.lineTo(s * 30, -18); ctx.lineTo(s * 24, -4); ctx.lineTo(s * 30, -6); ctx.lineTo(s * 19, 6);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#d4a442";
      ctx.beginPath();
      ctx.moveTo(-19, -8); ctx.quadraticCurveTo(0, -26, 19, -8); ctx.lineTo(18, 14); ctx.lineTo(0, 21); ctx.lineTo(-18, 14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#241706";
      ctx.lineWidth = 2;
      ctx.stroke();
      // T-visor & electric blue eyes
      ctx.fillStyle = "#121014";
      ctx.fillRect(-13, -3, 26, 9);
      ctx.fillStyle = "#9ef0ff";
      ctx.shadowColor = "#38cfff";
      ctx.shadowBlur = 10;
      ctx.fillRect(-10, -1, 6, 4);
      ctx.fillRect(4, -1, 6, 4);
      ctx.shadowBlur = 0;
    } else {
      // Swept obsidian horns
      for (const s of [-1, 1]) {
        ctx.fillStyle = "#2e232b";
        ctx.beginPath();
        ctx.moveTo(s * 12, -12); ctx.quadraticCurveTo(s * 30, -24, s * 34, -36); ctx.quadraticCurveTo(s * 22, -16, s * 16, -2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#ff8048";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.fillStyle = "#1b141f";
      ctx.beginPath();
      ctx.moveTo(-19, -6); ctx.quadraticCurveTo(0, -25, 19, -6); ctx.lineTo(17, 15); ctx.lineTo(0, 22); ctx.lineTo(-17, 15);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#ff7840";
      ctx.lineWidth = 2;
      ctx.stroke();
      // Fiery angled eyes
      ctx.fillStyle = aura ? "#ffcf66" : "#ff8552";
      ctx.shadowColor = "#ff4e22";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(-12, -1); ctx.lineTo(-3, 2); ctx.lineTo(-10, 5); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(12, -1); ctx.lineTo(3, 2); ctx.lineTo(10, 5); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Royal Crown (when not knocked off)
    if (!fallen) {
      ctx.save();
      ctx.translate(0, -22);
      drawMiniCrown(ctx, isSun ? "#ffd86b" : "#ff7e47");
      ctx.restore();
    }
    ctx.restore();

    // Matching Signature Greatsword (rotates dynamically when lunging/striking in the duel!)
    ctx.save();
    ctx.translate(swS * 30, 10);
    ctx.rotate((isSun ? -0.35 + Math.sin(t * 3) * 0.08 : 0.35 - Math.sin(t * 3) * 0.08) + (isSun ? swordBoost : -swordBoost));
    if (isSun) {
      const bG = ctx.createLinearGradient(0, 0, 0, -76);
      bG.addColorStop(0, "#d7e7f5");
      bG.addColorStop(0.6, "#fff8db");
      bG.addColorStop(1, "#ffbe3b");
      ctx.fillStyle = bG;
      ctx.shadowColor = "#ffd04d";
      ctx.shadowBlur = aura ? 18 : 8;
      ctx.beginPath();
      ctx.moveTo(-6, 6); ctx.lineTo(-5, -62); ctx.lineTo(0, -76); ctx.lineTo(5, -62); ctx.lineTo(6, 6);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#f2c14e";
      ctx.fillRect(-14, 4, 28, 6);
    } else {
      const obG = ctx.createLinearGradient(0, 0, 0, -78);
      obG.addColorStop(0, "#291d24");
      obG.addColorStop(0.55, "#a62e19");
      obG.addColorStop(1, "#ffca61");
      ctx.fillStyle = obG;
      ctx.shadowColor = "#ff5c24";
      ctx.shadowBlur = aura ? 18 : 8;
      ctx.beginPath();
      ctx.moveTo(-6, 6); ctx.lineTo(-6, -34); ctx.lineTo(-10, -44); ctx.lineTo(-5, -64); ctx.lineTo(0, -78);
      ctx.lineTo(5, -64); ctx.lineTo(10, -44); ctx.lineTo(6, -34); ctx.lineTo(6, 6);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#291a1c";
      ctx.fillRect(-15, 4, 30, 6);
      ctx.strokeStyle = "#ff8548";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-15, 4, 30, 6);
    }
    ctx.restore();

    ctx.restore();
  }

  function drawSoldier(ctx, x, y, sc, kind, t, seed, lighting = "warm") {
    const isSun = kind === "sun";
    const step = Math.sin(t * 7.2 + seed * 1.15);
    const bob = Math.abs(step) * 3.0;
    ctx.save();
    ctx.filter = getSceneFilter(lighting);
    ctx.translate(x, y - bob);
    ctx.scale(sc, sc);

    // Contact shadow
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.beginPath();
    ctx.ellipse(0, 34 + bob, 17, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flowing short cloak behind soldier
    const cWave = Math.sin(t * 6.5 + seed) * 5;
    ctx.fillStyle = isSun ? "#223c6e" : "#4a1714";
    ctx.beginPath();
    ctx.moveTo(-11, -6); ctx.lineTo(11, -6);
    ctx.lineTo(14 + cWave, 26); ctx.lineTo(-14 + cWave * 0.5, 26);
    ctx.closePath();
    ctx.fill();

    // Armored legs & marching boots
    for (const s of [-1, 1]) {
      const ly = s * step * 3.2;
      ctx.fillStyle = isSun ? "#4c596e" : "#1c1621";
      ctx.fillRect(s * 6 - 4, 16 + ly * 0.4, 8, 15);
      ctx.fillStyle = isSun ? "#b88f32" : "#2e2229";
      ctx.fillRect(s * 6 - 5, 28 + ly * 0.5, 10, 6);
    }

    // Layered armor cuirass & belt
    const bodyG = ctx.createLinearGradient(-12, -8, 12, 20);
    if (isSun) {
      bodyG.addColorStop(0, "#5b7bb5");
      bodyG.addColorStop(0.55, "#2f497a");
      bodyG.addColorStop(1, "#1c2c4a");
    } else {
      bodyG.addColorStop(0, "#463a4a");
      bodyG.addColorStop(0.55, "#221a26");
      bodyG.addColorStop(1, "#110d14");
    }
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.moveTo(-12, -8); ctx.quadraticCurveTo(0, -12, 12, -8);
    ctx.lineTo(10, 18); ctx.lineTo(-10, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isSun ? "#f0c254" : "#ff6e3d";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Belt & center stripe
    ctx.fillStyle = isSun ? "#f0c254" : "#ff723d";
    ctx.fillRect(-10, 11, 20, 3.5);
    ctx.fillRect(-2.5, -8, 5, 24);

    // Shoulder pauldrons
    for (const s of [-1, 1]) {
      ctx.fillStyle = isSun ? "#d6a940" : "#2e222e";
      ctx.beginPath();
      ctx.arc(s * 12, -4, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isSun ? "#382609" : "#ff7840";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Off-hand arm & shield
    ctx.strokeStyle = isSun ? "#c99b38" : "#3a2e3f";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-12, -3); ctx.lineTo(-17, 10);
    ctx.stroke();
    ctx.fillStyle = isSun ? "#8f1d1d" : "#29181b";
    ctx.beginPath();
    ctx.moveTo(-24, -1); ctx.lineTo(-11, -1); ctx.lineTo(-11, 13); ctx.lineTo(-17.5, 21); ctx.lineTo(-24, 13);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isSun ? "#f2c14e" : "#ff7a42";
    ctx.lineWidth = 1.7;
    ctx.stroke();

    // Weapon arm & detailed halberd / spear
    ctx.strokeStyle = isSun ? "#c99b38" : "#3a2e3f";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(12, -3); ctx.lineTo(17, 9);
    ctx.stroke();

    ctx.strokeStyle = "#543a24";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(17, 24); ctx.lineTo(17, -28);
    ctx.stroke();
    // Spearhead
    ctx.fillStyle = isSun ? "#e8f4ff" : "#ff9b59";
    ctx.beginPath();
    ctx.moveTo(17, -40); ctx.lineTo(22, -24); ctx.lineTo(17, -27); ctx.lineTo(12, -24);
    ctx.closePath();
    ctx.fill();

    // Helmet with plume / crest
    if (isSun) {
      // Blue-gold knight helmet plume
      ctx.fillStyle = "#c93228";
      ctx.beginPath();
      ctx.moveTo(0, -29); ctx.quadraticCurveTo(-8, -38, -14, -27); ctx.quadraticCurveTo(-4, -28, 2, -27);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#d9ae48";
    } else {
      // Short obsidian side horns
      for (const s of [-1, 1]) {
        ctx.fillStyle = "#2b2029";
        ctx.beginPath();
        ctx.moveTo(s * 7, -26); ctx.lineTo(s * 14, -36); ctx.lineTo(s * 10, -21);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#1c1621";
    }
    ctx.beginPath();
    ctx.moveTo(-11, -18); ctx.quadraticCurveTo(0, -33, 11, -18);
    ctx.lineTo(10, -10); ctx.lineTo(0, -6); ctx.lineTo(-10, -10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isSun ? "#3b280a" : "#ff7840";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Visor slit & glowing eyes
    ctx.fillStyle = "#0e0c12";
    ctx.fillRect(-8, -19, 16, 6);
    ctx.fillStyle = isSun ? "#8ce8ff" : "#ff7a42";
    ctx.fillRect(-6, -17.5, 4, 3);
    ctx.fillRect(2, -17.5, 4, 3);

    ctx.restore();
  }

  function drawVillager(ctx, x, y, sc, hair, tunic, t, seed, mood = "happy", lighting = "warm") {
    const isScared = mood === "scared";
    const walk = Math.sin(t * (isScared ? 10.5 : 5.2) + seed);
    const bob = Math.abs(walk) * (isScared ? 3.2 : 2.4);
    const isChild = sc < 0.75;
    const blink = !isScared && Math.sin(t * 1.4 + seed * 3.7) > 0.96;
    const propKind = isScared ? 99 : Math.floor(seed * 3) % 3; // 0: basket/bread, 1: lantern, 2: waving hand
    ctx.save();
    ctx.filter = getSceneFilter(lighting);
    ctx.translate(x, y - bob);
    ctx.scale(sc, sc);

    // Contact shadow
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.beginPath();
    ctx.ellipse(0, 29 + bob, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs & boots
    for (const s of [-1, 1]) {
      const ly = s * walk * 2.6;
      ctx.fillStyle = "#4d382b";
      ctx.fillRect(s * 5 - 3, 14 + ly * 0.4, 6, 12);
      ctx.fillStyle = "#2b1c14";
      ctx.beginPath();
      ctx.ellipse(s * 5, 26 + ly * 0.4, 4.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layered peasant tunic / dress with apron & belt
    const tunG = ctx.createLinearGradient(-11, -5, 11, 20);
    tunG.addColorStop(0, tunic);
    tunG.addColorStop(1, "rgba(20, 14, 18, 0.45)");
    ctx.fillStyle = tunic;
    ctx.beginPath();
    ctx.moveTo(-9, -6); ctx.lineTo(9, -6);
    ctx.lineTo(13, 18); ctx.lineTo(-13, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = tunG;
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.38)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Light linen apron & brown leather belt
    ctx.fillStyle = "#efe5d1";
    ctx.beginPath();
    ctx.moveTo(-6, 5); ctx.lineTo(6, 5); ctx.lineTo(8, 18); ctx.lineTo(-8, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#543420";
    ctx.fillRect(-10, 4, 20, 3.5);
    ctx.fillStyle = "#e0b34c";
    ctx.fillRect(-2.5, 3.5, 5, 4.5);

    // Arms (panicked trembling arms raised when scared, calm props/wave when happy)
    ctx.lineCap = "round";
    ctx.strokeStyle = tunic;
    ctx.lineWidth = 5.5;
    if (isScared) {
      const shake = Math.sin(t * 22 + seed) * 2.5;
      ctx.beginPath();
      ctx.moveTo(-9, -2); ctx.lineTo(-16 + shake, -18);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(9, -2); ctx.lineTo(16 - shake, -18);
      ctx.stroke();
      ctx.fillStyle = "#e8c2a2";
      ctx.beginPath();
      ctx.arc(-16 + shake, -18, 3.3, 0, Math.PI * 2);
      ctx.arc(16 - shake, -18, 3.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(-9, -2);
      ctx.lineTo(-14, propKind === 2 ? -6 - Math.sin(t * 5 + seed) * 2 : 8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(9, -2);
      ctx.lineTo(14, 7 + walk * 1.5);
      ctx.stroke();

      // Hands
      ctx.fillStyle = "#f2cfb0";
      ctx.beginPath();
      ctx.arc(-14, propKind === 2 ? -6 - Math.sin(t * 5 + seed) * 2 : 8, 3.3, 0, Math.PI * 2);
      ctx.arc(14, 7 + walk * 1.5, 3.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cute market props!
    if (propKind === 0 && !isChild) {
      // Basket with warm bread loaf
      ctx.fillStyle = "#a36c36";
      ctx.fillRect(10, 5, 11, 7);
      ctx.fillStyle = "#e8ad52";
      ctx.beginPath();
      ctx.ellipse(15.5, 5, 5.5, 3.5, 0, Math.PI, 0);
      ctx.fill();
    } else if (propKind === 1) {
      // Glowing warm lantern
      ctx.fillStyle = "#ffcb66";
      ctx.shadowColor = "#ff9d2e";
      ctx.shadowBlur = 10;
      ctx.fillRect(12, 6, 6, 8);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#332215";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(12, 6, 6, 8);
    }

    // Neck & head with soft cheek blush
    ctx.fillStyle = "#e0b592";
    ctx.fillRect(-3, -10, 6, 5);
    ctx.fillStyle = "#f5d3b5";
    ctx.beginPath();
    ctx.arc(0, -17, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(70, 42, 24, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Rosy cheeks
    ctx.fillStyle = "rgba(235, 115, 105, 0.38)";
    ctx.beginPath();
    ctx.ellipse(-5.5, -14.5, 2.5, 1.4, 0, 0, Math.PI * 2);
    ctx.ellipse(5.5, -14.5, 2.5, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expressive eyes & mouth matching mood!
    ctx.fillStyle = "#2b1d18";
    if (isScared) {
      // Wide startled eyes
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(-3.8, -17, 2.8, 0, Math.PI * 2);
      ctx.arc(3.8, -17, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1f1512";
      ctx.beginPath();
      ctx.arc(-3.8, -17, 1.3, 0, Math.PI * 2);
      ctx.arc(3.8, -17, 1.3, 0, Math.PI * 2);
      ctx.fill();
      // Worried eyebrows
      ctx.strokeStyle = "#3d261a";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6.5, -20.5); ctx.lineTo(-2, -22);
      ctx.moveTo(6.5, -20.5); ctx.lineTo(2, -22);
      ctx.stroke();
      // Open panicked mouth
      ctx.fillStyle = "#4d1a1a";
      ctx.beginPath();
      ctx.ellipse(0, -12.2, 2.6, 3.1, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sweat drop
      ctx.fillStyle = "#9ee2ff";
      ctx.beginPath();
      ctx.arc(10.5, -20 + Math.sin(t * 9 + seed) * 1.5, 2.0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      if (blink) {
        ctx.fillRect(-5.5, -17, 3.5, 1.2);
        ctx.fillRect(2, -17, 3.5, 1.2);
      } else {
        ctx.beginPath();
        ctx.arc(-3.8, -17, 1.7, 0, Math.PI * 2);
        ctx.arc(3.8, -17, 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(-4.3, -17.6, 0.6, 0, Math.PI * 2);
        ctx.arc(3.3, -17.6, 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      // Small smile
      ctx.strokeStyle = "#6e4232";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, -14, 2.6, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }

    // Styled hair bangs / straw hat for variety
    if (isChild) {
      // Straw cap
      ctx.fillStyle = "#e8c468";
      ctx.beginPath();
      ctx.ellipse(0, -24, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -24, 9, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#c94b38";
      ctx.fillRect(-9, -25.5, 18, 2.5);
    } else {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.arc(0, -19, 10.8, Math.PI * 0.92, Math.PI * 2.08);
      ctx.quadraticCurveTo(6, -21, 0, -23);
      ctx.quadraticCurveTo(-6, -21, -10.8, -18);
      ctx.closePath();
      ctx.fill();
      // Side locks
      ctx.fillRect(-11, -19, 3.2, 10);
      ctx.fillRect(7.8, -19, 3.2, 10);
    }

    ctx.restore();
  }

  function drawMiniCrown(ctx, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-16, 8);
    ctx.lineTo(-18, -10);
    ctx.lineTo(-7, -1);
    ctx.lineTo(0, -14);
    ctx.lineTo(7, -1);
    ctx.lineTo(18, -10);
    ctx.lineTo(16, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#332106";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  function drawVerticalPortal(ctx, cx, cy, pw, ph, color, t) {
    if (pw <= 1) return;
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 32;
    const pg = ctx.createRadialGradient(cx, cy, 4, cx, cy, pw * 1.4);
    pg.addColorStop(0, "#12091c");
    pg.addColorStop(0.55, color);
    pg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, pw * 1.6, ph * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#08040d";
    ctx.beginPath();
    ctx.ellipse(cx, cy, pw * 0.55, ph * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Jagged lightning arcs spilling from the rift
    ctx.strokeStyle = "#fff1c9";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const sy = cy + (i - 1.5) * 55;
      ctx.beginPath();
      ctx.moveTo(cx + side * pw * 0.5, sy);
      ctx.lineTo(cx + side * (pw + 35 + Math.sin(t * 14 + i) * 18), sy + Math.cos(t * 11 + i) * 24);
      ctx.lineTo(cx + side * (pw + 78), sy + 14);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSailboat(ctx, x, y, sc) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    // Hull
    ctx.fillStyle = "#5c3322";
    ctx.beginPath();
    ctx.moveTo(-24, 0); ctx.lineTo(24, 0); ctx.lineTo(16, 12); ctx.lineTo(-16, 12);
    ctx.closePath();
    ctx.fill();
    // Mast & warm striped sail
    ctx.strokeStyle = "#361e12";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, -38);
    ctx.stroke();
    ctx.fillStyle = "#f2e2c4";
    ctx.beginPath();
    ctx.moveTo(0, -36); ctx.lineTo(20, -8); ctx.lineTo(0, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#d95b38";
    ctx.beginPath();
    ctx.moveTo(-2, -32); ctx.lineTo(-14, -8); ctx.lineTo(-2, -8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCrystalWings(ctx, cx, cy, span, t) {
    ctx.save();
    ctx.translate(cx, cy);
    const flap = 1 + Math.sin(t * 2.6) * 0.05;
    ctx.shadowColor = "#7be8ff";
    ctx.shadowBlur = 24;
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.scale(s * flap, 1);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(175, 240, 255, 0.72)" : "rgba(110, 200, 255, 0.55)";
        ctx.strokeStyle = "#e8fbff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(16, -6);
        ctx.lineTo(span * (0.65 + i * 0.14), -74 + i * 24);
        ctx.lineTo(span * (0.48 + i * 0.1), -28 + i * 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawCrystalAura(ctx, cx, cy, r, color, t) {
    ctx.save();
    ctx.translate(cx, cy);
    const pulse = 1 + Math.sin(t * 8) * 0.08;
    ctx.strokeStyle = color;
    ctx.fillStyle = "rgba(255, 220, 140, 0.22)";
    ctx.lineWidth = 2.5;
    ctx.shadowColor = color;
    ctx.shadowBlur = 22;
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i / 8) * Math.PI * 2 + Math.sin(t * 1.6) * 0.12);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.35);
      ctx.lineTo(14, -r * 0.65 * pulse);
      ctx.lineTo(0, -r * 1.15 * pulse);
      ctx.lineTo(-14, -r * 0.65 * pulse);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Multi-tongue animated fantasy fire with curling smoke plumes, warm light bounce, and peeling sparks
  function drawRealisticFire(ctx, x, y, sc, t, phase) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);

    // Rising billowing dark smoke puffs behind the flames
    for (let i = 0; i < 4; i++) {
      const sp = ((t * 0.45 + phase + i * 0.25) % 1);
      const sx = Math.sin(t * 2.2 + i * 1.9 + phase) * (10 + sp * 22);
      const sy = -28 - sp * 96;
      const sr = 18 + sp * 34;
      ctx.fillStyle = `rgba(24, 18, 20, ${(1 - sp) * 0.42})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft ambient warm firelight bounce onto roof/stalls
    const glow = ctx.createRadialGradient(0, -24, 6, 0, -24, 118);
    glow.addColorStop(0, `rgba(255, 165, 50, ${0.34 + Math.sin(t * 14 + phase) * 0.06})`);
    glow.addColorStop(0.5, "rgba(255, 85, 20, 0.14)");
    glow.addColorStop(1, "rgba(200, 30, 10, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -24, 118, 0, Math.PI * 2);
    ctx.fill();

    // 5 undulating flickering flame tongues (outer crimson-orange -> mid amber -> white-gold core)
    const tongues = [
      { ox: -28, h: 52, w: 18, f: 11.2, ph: 0.2 },
      { ox: 26,  h: 48, w: 17, f: 12.6, ph: 1.4 },
      { ox: -12, h: 72, w: 22, f: 9.8,  ph: 2.3 },
      { ox: 12,  h: 66, w: 20, f: 10.7, ph: 3.1 },
      { ox: 0,   h: 88, w: 28, f: 8.9,  ph: 0.8 }
    ];
    tongues.forEach((tg) => {
      const sway = Math.sin(t * tg.f + tg.ph + phase) * 10;
      const stretch = 1 + Math.cos(t * (tg.f * 1.15) + tg.ph + phase) * 0.14;
      const tipX = tg.ox + sway;
      const tipY = -tg.h * stretch;

      // Outer crimson-orange tongue
      ctx.fillStyle = "rgba(230, 62, 18, 0.86)";
      ctx.beginPath();
      ctx.moveTo(tg.ox - tg.w, 6);
      ctx.quadraticCurveTo(tg.ox - tg.w * 1.15, tipY * 0.45, tipX, tipY);
      ctx.quadraticCurveTo(tg.ox + tg.w * 1.15, tipY * 0.45, tg.ox + tg.w, 6);
      ctx.closePath();
      ctx.fill();

      // Mid bright amber tongue
      ctx.fillStyle = "rgba(255, 165, 35, 0.92)";
      ctx.beginPath();
      ctx.moveTo(tg.ox - tg.w * 0.65, 5);
      ctx.quadraticCurveTo(tg.ox - tg.w * 0.72, tipY * 0.36, tipX * 0.96, tipY * 0.74);
      ctx.quadraticCurveTo(tg.ox + tg.w * 0.72, tipY * 0.36, tg.ox + tg.w * 0.65, 5);
      ctx.closePath();
      ctx.fill();

      // Hot white-gold flame heart
      ctx.fillStyle = "rgba(255, 245, 165, 0.96)";
      ctx.beginPath();
      ctx.moveTo(tg.ox - tg.w * 0.32, 4);
      ctx.quadraticCurveTo(tg.ox - tg.w * 0.3, tipY * 0.25, tipX * 0.88, tipY * 0.46);
      ctx.quadraticCurveTo(tg.ox + tg.w * 0.3, tipY * 0.25, tg.ox + tg.w * 0.32, 4);
      ctx.closePath();
      ctx.fill();
    });

    ctx.restore();
  }

  function drawFireSparks(ctx, w, h, t) {
    for (const s of fireSparks) {
      const px = ((s.x + t * s.vx + 10) % 1) * w;
      const py = ((s.y + t * s.vy + 10) % 1) * h;
      ctx.fillStyle = `rgba(255, 190, 80, ${s.a})`;
      ctx.beginPath();
      ctx.arc(px, py, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSunMotes(ctx, w, h, t, rgbaPrefix) {
    for (let i = 0; i < 32; i++) {
      const px = ((Math.sin(i * 4.1) * 0.5 + 0.5) + t * 0.015) % 1 * w;
      const py = ((Math.cos(i * 2.7) * 0.5 + 0.5) - t * 0.01 + 10) % 1 * h;
      const a = 0.25 + Math.sin(t * 3 + i) * 0.2;
      ctx.fillStyle = `${rgbaPrefix}${a})`;
      ctx.beginPath();
      ctx.arc(px, py, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return { start, stop, togglePause, isActive, isPaused, update, render };
})();
