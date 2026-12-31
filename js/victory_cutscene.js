// Rift Warriors — Animated 4-Panel Final Victory Cutscene (The Shattered Eclipse)

const VictoryCutscene = (() => {
  const PANELS = [
    {
      img: "assets/victory_1.jpg",
      title: "The Final Blow",
      text: "With one thunderous strike, the hero pierces the eclipse lightning and shatters the fallen titan's crown!",
      dur: 5.4,
      zoomFrom: 1.0, zoomTo: 1.12,
      flash: true
    },
    {
      img: "assets/victory_2.jpg",
      title: "The Eclipse Shatters",
      text: "Dark clouds tear apart in blazing golden light as the rival king's echo dissolves into drifting starlight.",
      dur: 5.4,
      zoomFrom: 1.1, zoomTo: 1.02,
      flash: false
    },
    {
      img: "assets/victory_3.jpg",
      title: "Two Crowns Reunited",
      text: "Sunforged Knights and Ashbound warriors lower their blades at last. The Crown of Peace shines between them.",
      dur: 5.8,
      zoomFrom: 1.0, zoomTo: 1.10,
      flash: false
    },
    {
      img: "assets/victory_4.jpg",
      title: "Champion's Homecoming",
      text: "Banners fly, fireworks burst across the sky, and the entire realm cheers your name. Peace has returned!",
      dur: 6.2,
      zoomFrom: 1.08, zoomTo: 1.0,
      flash: false
    }
  ];

  let active = false;
  let idx = 0;
  let timer = 0;
  let flashAlpha = 0;
  let onDone = null;
  let imgs = {};
  let sparks = [];

  function ensureImg(src) {
    if (typeof Image === "undefined") return null;
    if (!imgs[src]) {
      const im = new Image();
      im.src = src;
      imgs[src] = im;
    }
    const im = imgs[src];
    return im && im.complete && im.naturalWidth > 0 ? im : null;
  }

  function spawnConfetti(vw, vh, count = 42) {
    const colors = ["#ffe169", "#ff5c7a", "#7cf8ff", "#ffffff", "#ffaa44"];
    for (let i = 0; i < count; i++) {
      sparks.push({
        x: Math.random() * vw,
        y: Math.random() * vh,
        vx: (Math.random() - 0.5) * 65,
        vy: -30 - Math.random() * 60,
        r: 2.5 + Math.random() * 3.5,
        c: colors[i % colors.length],
        life: 2.5 + Math.random() * 3
      });
    }
  }

  function speakPanel(text) {
    try {
      if (typeof speechSynthesis === "undefined") return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.02;
      u.pitch = 0.96;
      const voices = speechSynthesis.getVoices ? speechSynthesis.getVoices() : [];
      const gb = voices.find((v) => /en-GB/i.test(v.lang) && /ryan|george|oliver|natural/i.test(v.name))
        || voices.find((v) => /en-GB/i.test(v.lang));
      if (gb) u.voice = gb;
      speechSynthesis.speak(u);
    } catch (_) {}
  }

  function goPanel(i) {
    idx = i;
    timer = 0;
    const p = PANELS[idx];
    if (!p) {
      finish();
      return;
    }
    if (p.flash) flashAlpha = 1.0;
    if (typeof AudioSFX !== "undefined") {
      if (idx === 0) AudioSFX.crit();
      else AudioSFX.levelUp();
    }
    speakPanel(p.text);
  }

  function start(cbDone, vw = 1280, vh = 720) {
    active = true;
    onDone = cbDone;
    sparks = [];
    spawnConfetti(vw, vh, 55);
    PANELS.forEach((p) => ensureImg(p.img));
    if (typeof AudioSFX !== "undefined") AudioSFX.horn();
    goPanel(0);
  }

  function next() {
    if (!active) return;
    if (idx < PANELS.length - 1) goPanel(idx + 1);
    else finish();
  }

  function finish() {
    active = false;
    try { if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); } catch (_) {}
    if (onDone) {
      const cb = onDone;
      onDone = null;
      cb();
    }
  }

  function update(dt) {
    if (!active) return;
    timer += dt;
    if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 1.6);
    sparks.forEach((s) => {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.y < -10) s.y = 820;
    });
    const p = PANELS[idx];
    if (p && timer >= p.dur) next();
  }

  function render(ctx, vw, vh) {
    if (!active) return;
    const p = PANELS[idx];
    if (!p) return;
    ctx.fillStyle = "#08060e";
    ctx.fillRect(0, 0, vw, vh);

    const t = Math.min(1, timer / p.dur);
    const zoom = p.zoomFrom + (p.zoomTo - p.zoomFrom) * t;
    const im = ensureImg(p.img);
    if (im) {
      const iw = im.naturalWidth, ih = im.naturalHeight;
      const baseScale = Math.max(vw / iw, vh / ih) * zoom;
      const dw = iw * baseScale, dh = ih * baseScale;
      const panX = (t - 0.5) * 32;
      ctx.drawImage(im, (vw - dw) / 2 + panX, (vh - dh) / 2, dw, dh);
    }

    // Animated floating victory sparks & golden confetti
    ctx.save();
    sparks.forEach((s) => {
      ctx.globalAlpha = Math.max(0, Math.min(0.85, s.life / 2));
      ctx.fillStyle = s.c;
      ctx.beginPath(); ctx.arc(s.x % Math.max(1, vw), s.y, s.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    // Cinematic bottom vignette & story caption bar
    const grad = ctx.createLinearGradient(0, vh * 0.68, 0, vh);
    grad.addColorStop(0, "rgba(8, 6, 14, 0)");
    grad.addColorStop(1, "rgba(8, 6, 14, 0.92)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, vh * 0.68, vw, vh * 0.32);

    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "900 13px Segoe UI, sans-serif";
    ctx.fillStyle = "#ffd166";
    ctx.fillText(`FINALE • ${idx + 1} / ${PANELS.length}  —  ${p.title.toUpperCase()}`, vw / 2, vh - 96);

    ctx.font = "700 22px Georgia, serif";
    ctx.fillStyle = "#fff8e8";
    ctx.shadowColor = "rgba(0,0,0,0.9)";
    ctx.shadowBlur = 10;
    ctx.fillText(p.text, vw / 2, vh - 58);

    ctx.font = "600 12.5px Segoe UI, sans-serif";
    ctx.fillStyle = "#d0d6e8";
    ctx.fillText("Click or press Space to advance  •  Esc to skip", vw / 2, vh - 26);
    ctx.restore();

    // Dramatic final-hit white/gold slash flash on Panel 1!
    if (flashAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = flashAlpha;
      ctx.fillStyle = "#fff8dc";
      ctx.fillRect(0, 0, vw, vh);
      ctx.restore();
    }
  }

  return {
    start,
    next,
    finish,
    update,
    render,
    isActive: () => active
  };
})();
