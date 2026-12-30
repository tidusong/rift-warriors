// Rift Warriors — Animated Graphic-Novel Storyboard Cutscene Engine
// 5 custom-illustrated widescreen comic keyframes per faction (zero wall-clipping!)
// Smooth Ken Burns camera motion, crossfades, lightning flashes, embers, shake & interactive panel controls

const Cutscene = (() => {
  function loadImg(src) {
    const im = new Image();
    im.src = src;
    return im;
  }

  const PANEL_DUR = 4.2; // reading time when Voice is muted
  const POST_SPEECH_PAUSE = 0.4; // crisp cinematic beat after narrator finishes
  const PANEL_MAX_DUR = 9.5; // safety ceiling if audio playback never fires onend
  const PANEL_COUNT = 5;
  const TOTAL_DUR = PANEL_DUR * PANEL_COUNT;
  const FADE_DUR = 0.65;

  const SCRIPTS = {
    sunforged: {
      accent: "#f2c14e",
      glow: "#ffe484",
      panels: [
        {
          img: loadImg("assets/story_sun_1.jpg"),
          voice: "assets/audio/sun_1.mp3",
          chapter: "Chapter I • Golden Peace",
          text: "Under King Aurelian, the sunlit markets of Dawnspire flourished in peace.",
          zoomFrom: 1.03, zoomTo: 1.11, panFromX: -18, panToX: 18, panFromY: -4, panToY: 4,
          fx: "motes"
        },
        {
          img: loadImg("assets/story_sun_2.jpg"),
          voice: "assets/audio/sun_2.mp3",
          chapter: "Chapter II • The Rift Opens",
          text: "Then a violet rift tore through the Great Hall—and Vaelgor's Ashbound marched out.",
          zoomFrom: 1.10, zoomTo: 1.02, panFromX: 0, panToX: 0, panFromY: -10, panToY: 6,
          fx: "rift"
        },
        {
          img: loadImg("assets/story_sun_3.jpg"),
          voice: "assets/audio/sun_3.mp3",
          chapter: "Chapter III • Night of Embers",
          text: "Dawnspire burned. King Aurelian stood in the smoke to shield the last of his people.",
          zoomFrom: 1.04, zoomTo: 1.12, panFromX: 16, panToX: -16, panFromY: 4, panToY: -4,
          fx: "fire"
        },
        {
          img: loadImg("assets/story_sun_4.jpg"),
          voice: "assets/audio/sun_4.mp3",
          chapter: "Chapter IV • Clash of Crowns",
          text: "Beneath a crimson eclipse, King Aurelian and King Vaelgor struck the blow that shattered both realms.",
          zoomFrom: 1.02, zoomTo: 1.13, panFromX: -12, panToX: 12, panFromY: 0, panToY: -6,
          fx: "clash"
        },
        {
          img: loadImg("assets/story_sun_5.jpg"),
          voice: "assets/audio/sun_5.mp3",
          chapter: "Chapter V • Oath of Dawn",
          text: "You survived. Take up the golden blade, march through the War-Gate, and avenge King Aurelian.",
          zoomFrom: 1.08, zoomTo: 1.01, panFromX: 0, panToX: 0, panFromY: 8, panToY: -6,
          fx: "dawn"
        }
      ]
    },
    ashbound: {
      accent: "#f05a32",
      glow: "#ff9b5e",
      panels: [
        {
          img: loadImg("assets/story_ash_1.jpg"),
          voice: "assets/audio/ash_1.mp3",
          chapter: "Chapter I • Ember Harmony",
          text: "Under King Vaelgor, the lantern bridges of Emberfall glowed in proud peace.",
          zoomFrom: 1.03, zoomTo: 1.11, panFromX: 18, panToX: -18, panFromY: -4, panToY: 4,
          fx: "motes"
        },
        {
          img: loadImg("assets/story_ash_2.jpg"),
          voice: "assets/audio/ash_2.mp3",
          chapter: "Chapter II • The Rift Opens",
          text: "Then a blinding golden rift cracked the Obsidian Hall—and Aurelian's knights poured through.",
          zoomFrom: 1.10, zoomTo: 1.02, panFromX: 0, panToX: 0, panFromY: -10, panToY: 6,
          fx: "rift"
        },
        {
          img: loadImg("assets/story_ash_3.jpg"),
          voice: "assets/audio/ash_3.mp3",
          chapter: "Chapter III • Bridges Ablaze",
          text: "Emberfall burned. King Vaelgor raised his molten axe to defend every last survivor.",
          zoomFrom: 1.04, zoomTo: 1.12, panFromX: -16, panToX: 16, panFromY: 4, panToY: -4,
          fx: "fire"
        },
        {
          img: loadImg("assets/story_ash_4.jpg"),
          voice: "assets/audio/ash_4.mp3",
          chapter: "Chapter IV • Clash of Crowns",
          text: "Beneath a crimson eclipse, King Vaelgor and King Aurelian struck the blow that shattered both realms.",
          zoomFrom: 1.02, zoomTo: 1.13, panFromX: 12, panToX: -12, panFromY: 0, panToY: -6,
          fx: "clash"
        },
        {
          img: loadImg("assets/story_ash_5.jpg"),
          voice: "assets/audio/ash_5.mp3",
          chapter: "Chapter V • Oath of Ash",
          text: "You survived. Grip the molten axe, step into the War-Gate, and avenge King Vaelgor.",
          zoomFrom: 1.08, zoomTo: 1.01, panFromX: 0, panToX: 0, panFromY: 8, panToY: -6,
          fx: "dawn"
        }
      ]
    }
  };

  let active = false;
  let paused = false;
  let panelIdx = 0;
  let panelTime = 0;
  let speechDone = false;
  let speechDoneAt = null;
  let chosenFaction = "sunforged";
  let onComplete = null;

  function triggerPanelAudio(idx) {
    if (typeof AudioSFX === "undefined") return;
    const sc = SCRIPTS[chosenFaction];
    const panel = sc.panels[idx];
    const isSun = chosenFaction === "sunforged";
    speechDone = false;
    speechDoneAt = null;

    if (panel.fx === "motes") AudioSFX.storyPeace(isSun);
    else if (panel.fx === "rift") AudioSFX.storyRift();
    else if (panel.fx === "fire") AudioSFX.storyFire();
    else if (panel.fx === "clash") AudioSFX.storyClash();
    else if (panel.fx === "dawn") AudioSFX.storyOath(isSun);

    const tokenIdx = idx;
    AudioSFX.speakStory(panel.text, () => {
      if (active && panelIdx === tokenIdx && !speechDone) {
        speechDone = true;
        speechDoneAt = panelTime;
      }
    }, panel.voice);
  }

  function start(factionId, callback) {
    chosenFaction = SCRIPTS[factionId] ? factionId : "sunforged";
    onComplete = callback;
    panelIdx = 0;
    panelTime = 0;
    paused = false;
    active = true;
    if (typeof AudioSFX !== "undefined") AudioSFX.startTitleMusic();
    triggerPanelAudio(0);
  }

  function stop(skipCallback = false) {
    active = false;
    if (typeof AudioSFX !== "undefined") AudioSFX.stopSpeech();
    const cb = onComplete;
    onComplete = null;
    if (!skipCallback && cb) cb();
  }

  function togglePause() {
    paused = !paused;
    if (typeof AudioSFX !== "undefined") {
      if (paused) AudioSFX.pauseSpeech();
      else AudioSFX.resumeSpeech();
    }
    return paused;
  }

  function nextPanel() {
    if (!active) return;
    if (panelIdx >= PANEL_COUNT - 1) {
      stop(false);
    } else {
      panelIdx++;
      panelTime = 0;
      triggerPanelAudio(panelIdx);
    }
  }

  function prevPanel() {
    if (!active) return;
    panelIdx = Math.max(0, panelIdx - 1);
    panelTime = 0;
    triggerPanelAudio(panelIdx);
  }

  function isActive() { return active; }
  function isPaused() { return paused; }

  function update(dt) {
    if (!active || paused) return;
    panelTime += dt;
    const voiceOn = typeof AudioSFX !== "undefined" && AudioSFX.isVoiceOn();
    const readyToAdvance = voiceOn
      ? (speechDone && speechDoneAt !== null && panelTime - speechDoneAt >= POST_SPEECH_PAUSE) || panelTime >= PANEL_MAX_DUR
      : panelTime >= PANEL_DUR;
    if (readyToAdvance) {
      nextPanel();
    }
  }

  function drawCover(ctx, img, w, h, zoom = 1.04, panX = 0, panY = 0) {
    if (!img || !img.complete || img.naturalWidth === 0) {
      ctx.fillStyle = "#100d14";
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

  function drawPanelImage(ctx, panel, localT, w, h, alpha = 1) {
    const p = Math.max(0, Math.min(1, localT / PANEL_DUR));
    // Smooth ease-in-out camera motion
    const ease = p * p * (3 - 2 * p);
    const z = panel.zoomFrom + (panel.zoomTo - panel.zoomFrom) * ease;
    const px = panel.panFromX + (panel.panToX - panel.panFromX) * ease;
    const py = panel.panFromY + (panel.panToY - panel.panFromY) * ease;

    ctx.save();
    ctx.globalAlpha = alpha;
    drawCover(ctx, panel.img, w, h, z, px, py);
    ctx.restore();
  }

  function drawAtmosphere(ctx, fx, localT, w, h, isSun) {
    const tClock = panelIdx * PANEL_DUR + localT;
    if (fx === "motes" || fx === "dawn") {
      const col = isSun ? "rgba(255, 232, 150," : "rgba(255, 168, 108,";
      for (let i = 0; i < 28; i++) {
        const x = (((Math.sin(i * 4.3) * 0.5 + 0.5) + tClock * 0.015) % 1) * w;
        const y = (((Math.cos(i * 2.9) * 0.5 + 0.5) - tClock * 0.012 + 10) % 1) * h;
        const a = 0.25 + Math.sin(tClock * 2.8 + i) * 0.2;
        ctx.fillStyle = `${col}${a})`;
        ctx.beginPath();
        ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx === "fire") {
      for (const e of embers) {
        const x = ((e.x + tClock * e.vx + 10) % 1) * w;
        const y = ((e.y + tClock * e.vy + 10) % 1) * h;
        ctx.fillStyle = `rgba(255, 168, 64, ${e.a * (0.7 + Math.sin(tClock * 8 + e.ph) * 0.3)})`;
        ctx.beginPath();
        ctx.arc(x, y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx === "rift") {
      // Subtle periodic lightning flash when the rift tears open
      if ((localT > 0.15 && localT < 0.32) || (localT > 1.8 && localT < 1.92)) {
        ctx.fillStyle = isSun ? "rgba(190, 120, 255, 0.26)" : "rgba(255, 238, 165, 0.30)";
        ctx.fillRect(0, 0, w, h);
      }
    } else if (fx === "clash") {
      // Impact burst flash & rising sparks
      if (localT > 0.22 && localT < 0.52) {
        const sp = 1 - (localT - 0.22) / 0.30;
        ctx.fillStyle = `rgba(255, 240, 195, ${sp * 0.45})`;
        ctx.fillRect(0, 0, w, h);
      }
      for (const e of embers) {
        const x = ((e.x + tClock * e.vx * 1.4 + 10) % 1) * w;
        const y = ((e.y + tClock * e.vy * 1.2 + 10) % 1) * h;
        ctx.fillStyle = `rgba(255, 210, 95, ${e.a * 0.85})`;
        ctx.beginPath();
        ctx.arc(x, y, e.r * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const embers = [];
  for (let i = 0; i < 48; i++) {
    embers.push({
      x: Math.random(),
      y: Math.random(),
      r: 1.4 + Math.random() * 2.8,
      vx: (Math.random() - 0.5) * 0.035,
      vy: -0.05 - Math.random() * 0.11,
      a: 0.35 + Math.random() * 0.55,
      ph: Math.random() * Math.PI * 2
    });
  }

  function render(ctx, w, h) {
    if (!active) return;
    const sc = SCRIPTS[chosenFaction];
    const isSun = chosenFaction === "sunforged";
    const curIdx = panelIdx;
    const localT = panelTime;
    const curPanel = sc.panels[curIdx];

    const topBar = Math.max(46, Math.round(h * 0.075));
    const botBar = Math.max(82, Math.round(h * 0.13));
    const viewY = topBar;
    const viewH = Math.max(120, h - topBar - botBar);

    // Letterbox backdrop
    ctx.fillStyle = "#060609";
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, viewY, w, viewH);
    ctx.clip();
    ctx.translate(0, viewY);

    // Subtle impact screen shake on Kings' Duel panel
    if (curPanel.fx === "clash" && localT > 0.25 && localT < 0.85) {
      const p = 1 - (localT - 0.25) / 0.6;
      const sx = (Math.random() - 0.5) * 18 * p;
      const sy = (Math.random() - 0.5) * 12 * p;
      ctx.translate(sx, sy);
    }

    // Current panel
    drawPanelImage(ctx, curPanel, localT, w, viewH, 1);

    // Smooth crossfade from previous panel during first FADE_DUR seconds
    if (curIdx > 0 && localT < FADE_DUR) {
      const prevAlpha = 1 - localT / FADE_DUR;
      drawPanelImage(ctx, sc.panels[curIdx - 1], PANEL_DUR, w, viewH, prevAlpha);
    }

    // Atmospheric sparks / motes / flashes
    drawAtmosphere(ctx, curPanel.fx, localT, w, viewH, isSun);

    // Subtle cinematic edge vignette
    const vg = ctx.createRadialGradient(w / 2, viewH / 2, viewH * 0.38, w / 2, viewH / 2, w * 0.72);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.42)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, viewH);

    // Smooth fade to black at the very end into the starter village
    if (curIdx === PANEL_COUNT - 1 && speechDone && localT > PANEL_DUR - 0.9) {
      const fade = Math.min(1, (localT - (PANEL_DUR - 0.9)) / 0.9);
      ctx.fillStyle = `rgba(0, 0, 0, ${fade})`;
      ctx.fillRect(0, 0, w, viewH);
    }

    ctx.restore();

    // Crisp chapter badge centered in top bar
    ctx.save();
    ctx.font = `700 ${Math.max(12, Math.min(15, Math.round(w * 0.012)))}px 'Segoe UI', system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = sc.accent;
    ctx.fillText(curPanel.chapter.toUpperCase(), w / 2, topBar * 0.52);

    // Graphic-novel caption bar text (lower letterbox)
    ctx.font = `600 ${Math.max(16, Math.min(24, Math.round(w * 0.0185)))}px Georgia, serif`;
    ctx.fillStyle = "#f4efe4";
    ctx.fillText(curPanel.text, w / 2, h - botBar * 0.62);

    // Scene indicator dots + click hint
    const dotY = h - botBar * 0.25;
    const dotSpacing = 18;
    const startX = w / 2 - ((PANEL_COUNT - 1) * dotSpacing) / 2;
    for (let i = 0; i < PANEL_COUNT; i++) {
      ctx.beginPath();
      ctx.arc(startX + i * dotSpacing, dotY, i === curIdx ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = i === curIdx ? sc.accent : "rgba(255, 255, 255, 0.28)";
      ctx.fill();
    }
    ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
    ctx.fillStyle = "rgba(220, 214, 200, 0.55)";
    ctx.textAlign = "right";
    ctx.fillText("Click or ← / → to browse panels", w - 20, dotY + 1);
    ctx.restore();

    // Bottom progress bar
    const pct = Math.min(1, (panelIdx + Math.min(1, panelTime / PANEL_DUR)) / PANEL_COUNT);
    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    ctx.fillRect(0, h - 5, w, 5);
    ctx.fillStyle = sc.accent;
    ctx.fillRect(0, h - 5, w * pct, 5);
  }

  return { start, stop, togglePause, nextPanel, prevPanel, isActive, isPaused, update, render };
})();
