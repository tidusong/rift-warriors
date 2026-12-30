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
    gain.gain.setValueAtTime(vol, t);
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
  let stepIdx = 0;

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
      if (musicMuted) return false;
      const c = ensure();
      if (!c) return false;
      if (c.state === "suspended") {
        c.resume().catch(() => {});
      }
      if (musicPlaying) return true;
      musicMaster = c.createGain();
      musicMaster.gain.setValueAtTime(0.001, c.currentTime);
      musicMaster.gain.linearRampToValueAtTime(0.42, c.currentTime + 1.2);
      musicMaster.connect(c.destination);
      musicPlaying = true;
      stepIdx = 0;
      scheduleBar();
      return true;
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
  };
})();
