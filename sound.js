/* =====================================================
   SOUND ENGINE: every sound is generated in the browser,
   so there are no audio files to add.
   Needs SOUND_ON from data.js.
   ===================================================== */
const SFX = (() => {
  let ctx, master, noiseBuf, bus = null, live = [], on = SOUND_ON;
  const VOL = 0.6;   // overall volume: 0.3 = quieter, 1 = loud

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = on ? VOL : 0;
    master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  /* a musical note */
  function tone(f, t, dur, o = {}) {
    const { type = "sine", vol = .15, to = null, att = .01 } = o;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(bus);
    osc.start(t); osc.stop(t + dur + .05);
    live.push(osc);
  }

  /* a filtered burst of noise (whooshes, ticks, hats) */
  function noise(t, dur, o = {}) {
    const { f0 = 400, f1 = 3000, vol = .1, q = 1, type = "bandpass" } = o;
    const src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf; src.loop = true;
    fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f0, t);
    fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * .4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl); fl.connect(g); g.connect(bus);
    src.start(t); src.stop(t + dur + .05);
    live.push(src);
  }

  /* one sound pattern per animation type (t = start time) */
  const PATTERNS = {
    rib(t) {   // shimmering arpeggio + soft pad
      [130.8, 196].forEach(f => tone(f, t, 6, { vol: .05, att: 1.2 }));
      const n = [523, 659, 784, 988, 1175, 988, 784, 659];
      for (let i = 0; i < 20; i++) tone(n[i % 8], t + i * .3, .9, { vol: .05 });
    },
    orb(t) {   // rising sweep + pulses
      tone(180, t, 2, { type: "sawtooth", vol: .04, to: 900, att: .5 });
      for (let i = 0; i < 8; i++) tone(i % 2 ? 330 : 247, t + i * .7, .5, { vol: .06, type: "triangle" });
    },
    bars(t) {  // bass pulses + hi-hats
      for (let i = 0; i < 16; i++) {
        tone(95, t + i * .36, .3, { vol: .2, to: 45, att: .005 });
        noise(t + i * .36 + .18, .08, { f0: 6000, f1: 8000, vol: .03, type: "highpass" });
      }
    },
    reel(t) {  // fast ticking
      for (let i = 0; i < 60; i++) noise(t + i * .095, .04, { f0: 2500 + (i % 3) * 500, f1: 3000, vol: .05, q: 3 });
      tone(70, t, 6, { vol: .04, type: "sawtooth", att: 1 });
    },
    fan(t) {   // warm chord + bell pings
      [261.6, 329.6, 392, 523.3].forEach((f, i) => tone(f, t + i * .08, 4, { vol: .05, att: .6 }));
      [784, 988, 1175].forEach((f, i) => tone(f, t + 1 + i * .9, 1.4, { vol: .05 }));
    },
    aur(t) {   // airy wind + twinkles
      noise(t, 6, { f0: 500, f1: 900, vol: .025, q: .5, type: "lowpass" });
      for (let i = 0; i < 14; i++)
        tone(1046 + Math.floor(Math.random() * 6) * 180, t + .3 + i * .45 + Math.random() * .2, 1.2, { vol: .04 });
    },
    tri(t) {   // deep impact + swishes
      tone(85, t + .15, .9, { vol: .35, to: 32, att: .005 });
      noise(t + .1, .7, { f0: 2500, f1: 150, vol: .15, q: .7 });
      for (let i = 1; i < 6; i++) noise(t + .8 + i * .9, .6, { f0: 500, f1: 2500, vol: .05 });
    },
    wav(t) {   // drone + soft swells
      tone(220, t, 6, { vol: .03, att: 1.5 });
      for (let i = 0; i < 6; i++) noise(t + i, 1, { f0: 400, f1: 2200, vol: .05, q: .6 });
    }
  };

  /* rising ticks while numbers count up */
  function countUp(t) {
    for (let i = 0; i < 14; i++) tone(600 + i * 60, t + i * .1, .08, { type: "triangle", vol: .05 });
    tone(1568, t + 1.45, .4, { vol: .08 });
    tone(2093, t + 1.5, .5, { vol: .05 });
  }

  /* stop everything from the previous slide */
  function stop() {
    live.forEach(n => { try { n.stop(); } catch (e) {} });
    live = [];
    if (bus) {
      const b = bus;
      b.gain.setTargetAtTime(0, ctx.currentTime, .04);
      setTimeout(() => b.disconnect(), 300);
      bus = null;
    }
  }

  return {
    ready() { return !!ctx; },   // true once the first tap has created the audio engine
    unlock() {   // call on a tap (browsers block sound until then)
      init();
      if (ctx && ctx.state === "suspended" && !document.body.classList.contains("hold")) ctx.resume();
    },
    slide(kind, hasNums) {   // call when a slide appears
      if (!ctx) return;
      stop();
      if (!on || kind === "none") return;
      bus = ctx.createGain();
      bus.connect(master);
      const t = ctx.currentTime + .03;
      noise(t, .55, { f0: 300, f1: 3500, vol: .1, q: .8 });   // whoosh on every slide change
      if (PATTERNS[kind]) PATTERNS[kind](t + .1);
      if (hasNums) countUp(t + .2);
    },
    tick() {     // the live seconds counter
      if (ctx && on && bus) tone(1200, ctx.currentTime, .05, { vol: .06, type: "triangle" });
    },
    pause()  { if (ctx && ctx.state === "running") ctx.suspend(); },
    resume() { if (ctx && ctx.state === "suspended") ctx.resume(); },
    toggle() {
      init();
      on = !on;
      if (ctx) { master.gain.value = on ? VOL : 0; if (!on) stop(); }
      return on;
    },
    isOn: () => on
  };
})();