// Rift Warriors — Synthesized Web Audio sound effects & soundtrack (zero external audio files needed)
const AudioSFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type = "sine", vol = 0.08, endFreq = null, delay = 0) {
    if (masterMuted || sfxVolume <= 0) return;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    }
    gain.gain.setValueAtTime(Math.max(0.0001, vol * sfxVolume), t);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  let musicTimer = null;
  let musicMaster = null;
  let musicPlaying = false;
  let musicMuted = false;
  let musicDucked = false;
  let masterMuted = false;
  let musicVolume = 0.5;
  let sfxVolume = 0.7;
  let voiceMuted = false;
  let activeAudio = null;
  const voiceCache = new Map();
  let musicMode = "title"; // "title" | "village"
  let stepIdx = 0;

  function createNoiseBuffer(c, dur = 1.0) {
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function playNoiseBurst(dur, vol, filterType = "bandpass", freq = 800, endFreq = null, delay = 0) {
    if (masterMuted || sfxVolume <= 0) return;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(c, dur + 0.05);
    const flt = c.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(freq, t);
    if (endFreq !== null) {
      flt.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
    }
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001, vol * sfxVolume), t + Math.min(0.05, dur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    src.connect(flt);
    flt.connect(gain);
    gain.connect(c.destination);
    src.start(t);
    src.stop(t + dur + 0.04);
  }

  function updateMusicGain() {
    if (!musicMaster || !ctx) return;
    const base = masterMuted || musicMuted ? 0.0001 : Math.max(0.0001, musicVolume * 0.72);
    const targetVol = musicDucked ? base * 0.34 : base;
    try {
      musicMaster.gain.cancelScheduledValues(ctx.currentTime);
      musicMaster.gain.setTargetAtTime(targetVol, ctx.currentTime, 0.16);
    } catch (_) {}
  }

  function pickNarratorVoice() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    const preferred = [
      "Google UK English Male",
      "Microsoft George",
      "Microsoft Ryan",
      "Microsoft Guy",
      "Microsoft David",
      "Daniel",
      "Arthur",
      "Oliver"
    ];
    for (const name of preferred) {
      const hit = voices.find((v) => v.name && v.name.includes(name));
      if (hit) return hit;
    }
    return voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en-gb"))
      || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en"))
      || null;
  }

  // Epic D-minor fantasy progression (Sunforged vs Ashbound theme)
  const CHORDS = [
    { bass: 73.42, pad: [146.83, 174.61, 220.0], arp: [293.66, 349.23, 440.0, 587.33, 440.0, 349.23] }, // Dm
    { bass: 58.27, pad: [116.54, 174.61, 233.08], arp: [233.08, 349.23, 466.16, 587.33, 466.16, 349.23] }, // Bb
    { bass: 65.41, pad: [130.81, 196.0, 261.63], arp: [261.63, 392.0, 523.25, 659.25, 523.25, 392.0] }, // C
    { bass: 55.0,  pad: [110.0, 164.81, 220.0], arp: [220.0, 329.63, 440.0, 554.37, 440.0, 329.63] }  // A
  ];

  function playNote(freq, dur, type, vol, target, filterHz = null, delay = 0) {
    const c = ensure();
    if (!c || !target) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + Math.min(0.28, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    if (filterHz) {
      const flt = c.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(filterHz, t);
      osc.connect(flt);
      flt.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(target);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  function playDrum(vol, target, delay = 0, pitch = 92) {
    const c = ensure();
    if (!c || !target) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + 0.36);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.42);
    osc.connect(gain);
    gain.connect(target);
    osc.start(t);
    osc.stop(t + 0.45);
  }

  function scheduleBar() {
    if (!musicPlaying || musicMuted) return;
    const c = ensure();
    if (!c || !musicMaster) return;

    const ch = CHORDS[stepIdx % CHORDS.length];
    if (musicMode && musicMode.startsWith("dungeon:")) {
      const z = musicMode.slice(8);
      const barDur = 3.6;
      const baseHz = z === "cinder_mines" ? 65.4 : z === "prism_caverns" ? 130.8 : z === "skyfall_ruins" ? 110 : z === "royal_citadel" ? 98 : 82.4;
      playNote(baseHz, barDur + 0.6, "sine", 0.032, musicMaster, 340, 0);
      playNote(baseHz * 1.5, barDur + 0.4, "triangle", 0.018, musicMaster, 520, 0.12);
      if (z === "prism_caverns" || z === "skyfall_ruins") {
        ch.arp.forEach((f, i) => playNote(f * 1.5, 0.9, "sine", 0.024, musicMaster, 2200, i * 0.62));
      } else if (z === "cinder_mines") {
        playDrum(0.11, musicMaster, 0.2, 62);
        playDrum(0.08, musicMaster, 2.0, 56);
      } else {
        ch.arp.slice(0, 3).forEach((f, i) => playNote(f, 1.1, "triangle", 0.022, musicMaster, 1200, i * 0.85));
      }
      stepIdx++;
      musicTimer = setTimeout(scheduleBar, barDur * 1000);
      return;
    }
    if (musicMode === "village") {
      // Gentle cozy acoustic-harp village loop (no heavy war drums!)
      const barDur = 3.8;
      ch.pad.forEach((f, idx) => {
        playNote(f, barDur + 0.5, "sine", 0.028, musicMaster, 620, idx * 0.08);
      });
      ch.arp.forEach((f, i) => {
        playNote(f, 1.15, "triangle", 0.036, musicMaster, 1450, i * 0.58);
      });
      stepIdx++;
      musicTimer = setTimeout(scheduleBar, barDur * 1000);
      return;
    }

    const barDur = 3.2;

    // Deep war-horn bass drone
    playNote(ch.bass, barDur + 0.25, "sawtooth", 0.09, musicMaster, 220, 0);
    playNote(ch.bass * 2, barDur + 0.15, "triangle", 0.06, musicMaster, 420, 0);

    // Lush celestial choir/pad swell
    ch.pad.forEach((f, idx) => {
      playNote(f, barDur + 0.4, "triangle", 0.042, musicMaster, 760, idx * 0.04);
      playNote(f * 1.004, barDur + 0.35, "sine", 0.032, musicMaster, 900, 0.08);
    });

    // Shimmering fantasy harp arpeggio
    ch.arp.forEach((f, i) => {
      playNote(f, 0.85, "triangle", 0.038, musicMaster, 1800, i * 0.48);
    });

    // Distant war-drum heartbeat
    playDrum(0.22, musicMaster, 0.0, 96);
    playDrum(0.11, musicMaster, 1.6, 74);
    playDrum(0.16, musicMaster, 2.25, 86);

    stepIdx++;
    musicTimer = setTimeout(scheduleBar, barDur * 1000);
  }

  return {
    unlock() { ensure(); },
    startTitleMusic() {
      musicMode = "title";
      if (musicMuted) return false;
      const c = ensure();
      if (!c) return false;
      if (c.state === "suspended") {
        c.resume().catch(() => {});
      }
      if (musicPlaying) return true;
      musicMaster = c.createGain();
      musicMaster.gain.setValueAtTime(0.001, c.currentTime);
      musicMaster.gain.linearRampToValueAtTime(musicDucked ? 0.001 : Math.max(0.001, musicVolume * 0.72), c.currentTime + 1.2);
      musicMaster.connect(c.destination);
      musicPlaying = true;
      stepIdx = 0;
      scheduleBar();
      return true;
    },
    startVillageMusic() {
      musicMode = "village";
      if (musicMuted) return false;
      const c = ensure();
      if (!c) return false;
      if (c.state === "suspended") c.resume().catch(() => {});
      if (musicPlaying) return true;
      musicMaster = c.createGain();
      musicMaster.gain.setValueAtTime(0.001, c.currentTime);
      musicMaster.gain.linearRampToValueAtTime(Math.max(0.001, musicVolume * 0.65), c.currentTime + 1.0);
      musicMaster.connect(c.destination);
      musicPlaying = true;
      stepIdx = 0;
      scheduleBar();
      return true;
    },
    startDungeonMusic(zoneId) {
      musicMode = `dungeon:${zoneId || "greenwood"}`;
      if (musicMuted) return false;
      const c = ensure();
      if (!c) return false;
      if (c.state === "suspended") c.resume().catch(() => {});
      if (musicPlaying) return true;
      musicMaster = c.createGain();
      musicMaster.gain.setValueAtTime(0.001, c.currentTime);
      musicMaster.gain.linearRampToValueAtTime(Math.max(0.001, musicVolume * 0.58), c.currentTime + 1.0);
      musicMaster.connect(c.destination);
      musicPlaying = true;
      stepIdx = 0;
      scheduleBar();
      return true;
    },
    splash() {
      playNoiseBurst(0.28, 0.08, "bandpass", 1600, 520, 0.0);
      tone(680, 0.14, "sine", 0.05, 980, 0.04);
      tone(980, 0.2, "sine", 0.04, 1320, 0.11);
    },
    stopTitleMusic() {
      musicPlaying = false;
      if (musicTimer) {
        clearTimeout(musicTimer);
        musicTimer = null;
      }
      if (musicMaster && ctx) {
        try {
          const g = musicMaster;
          g.gain.cancelScheduledValues(ctx.currentTime);
          g.gain.setValueAtTime(Math.max(0.001, g.gain.value), ctx.currentTime);
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
          setTimeout(() => { try { g.disconnect(); } catch (_) {} }, 650);
        } catch (_) {}
      }
      musicMaster = null;
    },
    toggleTitleMusic() {
      musicMuted = !musicMuted;
      if (musicMuted) {
        this.stopTitleMusic();
      } else {
        this.startTitleMusic();
      }
      return !musicMuted;
    },
    isMusicOn() {
      return !musicMuted;
    },
    swing() {
      tone(280, 0.09, "triangle", 0.07, 90);
    },
    hit() {
      tone(140, 0.08, "sawtooth", 0.06, 55);
    },
    crit() {
      tone(520, 0.09, "square", 0.05, 190);
      tone(260, 0.14, "sawtooth", 0.05, 80, 0.03);
    },
    castSun() {
      tone(440, 0.18, "triangle", 0.07, 780);
      tone(660, 0.22, "sine", 0.05, 880, 0.05);
    },
    castAsh() {
      tone(190, 0.22, "sawtooth", 0.08, 70);
      tone(110, 0.28, "triangle", 0.07, 45, 0.04);
    },
    heal() {
      tone(392, 0.16, "sine", 0.06, 523);
      tone(523, 0.22, "sine", 0.05, 659, 0.08);
    },
    coin() {
      tone(988, 0.07, "sine", 0.05, 1318);
      tone(1318, 0.12, "sine", 0.04, 1568, 0.05);
    },
    train() {
      tone(523, 0.14, "triangle", 0.08, 523);
      tone(659, 0.14, "triangle", 0.08, 659, 0.09);
      tone(784, 0.25, "sine", 0.09, 1046, 0.18);
    },
    levelUp() {
      [440, 554, 659, 880].forEach((f, i) => {
        tone(f, 0.24, "triangle", 0.08, f, i * 0.09);
      });
    },
    horn() {
      tone(130, 0.65, "sawtooth", 0.08, 125);
      tone(196, 0.65, "triangle", 0.06, 190, 0.04);
    },
    click() {
      tone(620, 0.04, "sine", 0.04, 480);
    },
    // Cinematic Story Cutscene Sound Design
    storyPeace(isSun) {
      const notes = isSun ? [293.66, 440, 587.33, 880] : [220, 329.63, 440, 659.25];
      notes.forEach((f, i) => tone(f, 1.4, "triangle", 0.045, f, i * 0.22));
      // Distant town bell chime
      tone(isSun ? 587.33 : 440, 2.2, "sine", 0.055, isSun ? 584 : 437, 0.9);
      tone(isSun ? 1174.66 : 880, 1.4, "sine", 0.02, null, 0.9);
    },
    storyRift() {
      // Sub thunder rumble + electric dimensional tear + war horn
      tone(82, 1.6, "sawtooth", 0.10, 32, 0.0);
      playNoiseBurst(1.1, 0.12, "bandpass", 1400, 260, 0.05);
      playNoiseBurst(0.35, 0.09, "highpass", 1800, 600, 0.18);
      tone(130, 1.2, "sawtooth", 0.075, 118, 0.22);
      tone(196, 1.1, "triangle", 0.055, 185, 0.28);
    },
    storyFire() {
      // Crackling fire burst + distant alarm war drums
      playNoiseBurst(1.8, 0.065, "bandpass", 950, 520, 0.0);
      for (let i = 0; i < 6; i++) {
        playNoiseBurst(0.08, 0.05, "highpass", 2200, 1200, 0.15 + i * 0.38);
      }
      tone(110, 0.45, "sine", 0.11, 38, 0.35);
      tone(102, 0.45, "sine", 0.09, 36, 1.15);
    },
    storyClash() {
      // Heavy metallic sword/axe clash + bass shockwave + sparks
      tone(118, 0.85, "sine", 0.16, 30, 0.22);
      playNoiseBurst(0.55, 0.14, "lowpass", 1200, 180, 0.22);
      tone(980, 0.65, "triangle", 0.08, 620, 0.22);
      tone(1520, 0.45, "sine", 0.06, 980, 0.24);
      tone(2180, 0.3, "square", 0.028, 1340, 0.23);
    },
    storyOath(isSun) {
      // Heroic rising brass-like chord + hopeful dawn bell
      const chord = isSun ? [146.83, 220, 293.66, 369.99, 440] : [130.81, 196, 261.63, 329.63, 392];
      chord.forEach((f, i) => {
        tone(f, 2.2, i < 2 ? "sawtooth" : "triangle", i < 2 ? 0.032 : 0.042, f * 1.005, i * 0.12);
      });
      tone(isSun ? 880 : 784, 1.8, "sine", 0.045, null, 0.7);
    },
    // Studio-quality pre-recorded narrator MP3 playback (auto-ducks music!)
    speakStory(text, onDone, audioSrc = null) {
      this.stopSpeech();
      if (voiceMuted) {
        musicDucked = false;
        updateMusicGain();
        if (onDone) onDone();
        return;
      }

      if (audioSrc && typeof Audio !== "undefined") {
        try {
          let el = voiceCache.get(audioSrc);
          if (!el) {
            el = new Audio(audioSrc);
            el.preload = "auto";
            voiceCache.set(audioSrc, el);
          }
          el.currentTime = 0;
          el.volume = 1.0;
          activeAudio = el;
          musicDucked = true;
          updateMusicGain();

          let finished = false;
          const finish = () => {
            if (finished) return;
            finished = true;
            el.onended = null;
            el.onerror = null;
            if (activeAudio === el) {
              activeAudio = null;
              musicDucked = false;
              updateMusicGain();
            }
            if (onDone) onDone();
          };
          el.onended = finish;
          el.onerror = finish;
          const p = el.play();
          if (p && typeof p.catch === "function") {
            p.catch(() => finish());
          }
          return;
        } catch (_) {
          // Fall through if Audio API unavailable
        }
      }

      // Silent fallback if no audio file available (e.g. headless test env)
      musicDucked = false;
      updateMusicGain();
      if (onDone) onDone();
    },
    stopSpeech() {
      if (activeAudio) {
        try {
          activeAudio.onended = null;
          activeAudio.onerror = null;
          activeAudio.pause();
          activeAudio.currentTime = 0;
        } catch (_) {}
        activeAudio = null;
      }
      musicDucked = false;
      updateMusicGain();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
    },
    pauseSpeech() {
      if (activeAudio) {
        try { activeAudio.pause(); } catch (_) {}
      }
    },
    resumeSpeech() {
      if (activeAudio && !voiceMuted) {
        try {
          const p = activeAudio.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
      }
    },
    toggleVoice() {
      voiceMuted = !voiceMuted;
      if (voiceMuted) this.stopSpeech();
      return !voiceMuted;
    },
    isVoiceOn() {
      return !voiceMuted;
    },
    setMusicVolume(v) {
      musicVolume = Math.max(0, Math.min(1, v));
      musicMuted = musicVolume <= 0;
      updateMusicGain();
    },
    getMusicVolume() {
      return musicVolume;
    },
    setSfxVolume(v) {
      sfxVolume = Math.max(0, Math.min(1, v));
    },
    getSfxVolume() {
      return sfxVolume;
    },
    setMuted(m) {
      masterMuted = !!m;
      if (masterMuted) this.stopSpeech();
      updateMusicGain();
    },
    isMuted() {
      return masterMuted;
    },
  };
})();
