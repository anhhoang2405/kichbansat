// Âm thanh tổng hợp bằng Web Audio (không cần file âm thanh) + giọng đọc dẫn truyện.
(function () {
  let ctx = null, master, sfxBus, ambBus, voiceBus, noiseBuf, rainBuf;
  function impulse(sec, decay) {
    const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
    return b;
  }
  // ---------- giọng thu sẵn (file mp3 trong audio/<vụ án>/) ----------
  let voiceBase = null, manifest = {}, curEl = null, curDone = null; const urlCache = {};
  function setCase(caseId) {
    voiceBase = "audio/" + caseId + "/";
    fetch(voiceBase + "manifest.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).then((m) => { manifest = m || {}; }).catch(() => {});
  }
  const hasFile = (id) => !!(id && manifest[id]);
  function loadUrl(id) {
    const key = voiceBase + id;
    if (!urlCache[key]) urlCache[key] = fetch(voiceBase + id + ".mp3?v=" + manifest[id]).then((r) => { if (!r.ok) throw 0; return r.blob(); })
      .then((b) => URL.createObjectURL(b)).catch((e) => { delete urlCache[key]; throw e; });
    return urlCache[key];
  }
  function preload(ids) { init(); if (ctx) ids.filter(hasFile).forEach((id) => loadUrl(id).catch(() => {})); }
  function stopFile() {
    if (curEl) { try { curEl.pause(); curEl.src = ""; } catch (e) {} curEl = null; }
    if (curDone) { const fn = curDone; curDone = null; fn(); }
  }
  function playFile(id) {
    return loadUrl(id).then((url) => new Promise((resolve, reject) => {
      stopFile();
      const a = new Audio(url);
      a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true;
      a.playbackRate = settings.rate || 0.9;
      let routed = false;
      if (ctx && voiceBus) {
        try { ctx.createMediaElementSource(a).connect(voiceBus); routed = true; } catch (e) {}
      }
      if (!routed) a.volume = settings.muted ? 0 : settings.volume;
      curEl = a;
      let settled = false;
      const finish = () => {
        if (settled) return; settled = true;
        if (curEl === a) curEl = null;
        if (curDone === finish) curDone = null;
        if (ctx && ambBus) ambBus.gain.setTargetAtTime(ambLevel(), now(), 0.8);
        resolve();
      };
      curDone = finish;
      a.onended = finish;
      a.onerror = () => { if (!settled) { settled = true; if (curEl === a) curEl = null; curDone = null; reject(new Error("audio error")); } };
      if (ctx && ambBus) ambBus.gain.setTargetAtTime(ambLevel() * 0.33, now(), 0.3); // hạ âm nền khi có lời
      const p = a.play();
      if (p && p.catch) p.catch((err) => { if (!settled) { settled = true; if (curEl === a) curEl = null; curDone = null; reject(err); } });
    }));
  }
  const amb = { name: null, nodes: [], timers: [] };
  const settings = { volume: 0.8, voice: true, rate: 0.9, amb: 0.6, muted: false };
  const ambLevel = () => 0.55 * settings.amb;
  try { Object.assign(settings, JSON.parse(localStorage.getItem("kbs-audio") || "{}")); } catch (e) {}

  function save() { try { localStorage.setItem("kbs-audio", JSON.stringify(settings)); } catch (e) {} }

  function init() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = settings.muted ? 0 : settings.volume;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = ambLevel(); ambBus.connect(master);
    // giọng thu sẵn: thêm chút vang phòng gỗ cũ cho có không khí
    voiceBus = ctx.createGain(); voiceBus.gain.value = 1.15;
    const warm = ctx.createBiquadFilter(); warm.type = "lowshelf"; warm.frequency.value = 220; warm.gain.value = 3;
    voiceBus.connect(warm); warm.connect(master);
    const verb = ctx.createConvolver(); verb.buffer = impulse(2.6, 2.8);
    const wet = ctx.createGain(); wet.gain.value = 0.28; warm.connect(verb); verb.connect(wet); wet.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let b = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = 0.98 * b + 0.02 * w; d[i] = w * 0.6 + b * 2.5; }
    // tiếng mưa nền: nhiễu hồng stereo dài 9 giây (2 kênh khác nhau) nên nghe rộng, mềm và không lộ chỗ lặp
    rainBuf = ctx.createBuffer(2, ctx.sampleRate * 9, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const x = rainBuf.getChannelData(c); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < x.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        x[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
      }
      const f = ctx.sampleRate; // nối mượt đầu cuối để vòng lặp không bị "tách"
      for (let i = 0; i < f * 0.05; i++) { const k = i / (f * 0.05); x[i] = x[i] * k + x[x.length - Math.floor(f * 0.05) + i] * (1 - k); }
    }
  }

  const now = () => ctx.currentTime;
  function noise(dest, loop) { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = !!loop; s.connect(dest); return s; }
  function filt(type, f, q) { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q) n.Q.value = q; return n; }
  function gain(v) { const g = ctx.createGain(); g.gain.value = v; return g; }
  function env(g, t, a, peak, dcy) {
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dcy);
  }

  // ---------- Hiệu ứng ----------
  const SFX = {
    thunder() {
      const t = now(), g = gain(0), lp = filt("lowpass", 1800);
      g.connect(sfxBus); lp.connect(g);
      const n = noise(lp); n.start(t); n.stop(t + 6);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1.4, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.5, t + 0.5); g.gain.linearRampToValueAtTime(0.8, t + 1.2);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 5.5);
      lp.frequency.setValueAtTime(2200, t); lp.frequency.exponentialRampToValueAtTime(120, t + 4);
      const rum = ctx.createOscillator(), rg = gain(0); rum.type = "sine"; rum.frequency.value = 38;
      rum.connect(rg); rg.connect(sfxBus); env(rg, t + 0.1, 0.3, 0.6, 4); rum.start(t); rum.stop(t + 5);
    },
    rainUp() { setAmbience("storm"); },
    wind() {
      const t = now(), bp = filt("bandpass", 400, 3), g = gain(0);
      const n = noise(bp); bp.connect(g); g.connect(sfxBus);
      bp.frequency.setValueAtTime(300, t); bp.frequency.linearRampToValueAtTime(900, t + 2); bp.frequency.linearRampToValueAtTime(250, t + 5);
      env(g, t, 1.5, 0.7, 3.5); n.start(t); n.stop(t + 6);
    },
    glass() { bell(2400, 1.5, 0.25, 3); setTimeout(() => bell(2400, 1.2, 0.2, 3), 260); setTimeout(() => bell(2400, 1, 0.18, 3), 520); },
    chime1() { bell(392, 6, 0.6); },
    clockStrike() { [0, 1.6, 3.2].forEach((d, i) => setTimeout(() => bell(330, 5, 0.45 - i * 0.08), d * 1000)); },
    shatter() {
      const t = now();
      const hp = filt("highpass", 2500), g = gain(0); hp.connect(g); g.connect(sfxBus);
      const n = noise(hp); env(g, t, 0.005, 1.2, 0.5); n.start(t); n.stop(t + 1);
      const th = gain(0), lp = filt("lowpass", 300); lp.connect(th); th.connect(sfxBus);
      const n2 = noise(lp); env(th, t, 0.005, 1.5, 0.25); n2.start(t); n2.stop(t + 0.5);
      for (let i = 0; i < 18; i++) {
        const dt = 0.05 + Math.random() * 1.2;
        setTimeout(() => bell(3000 + Math.random() * 4000, 0.25 + Math.random() * 0.4, 0.05 + Math.random() * 0.12, 2), dt * 1000);
      }
    },
    powerDown() {
      const t = now(), o = ctx.createOscillator(), g = gain(0);
      o.type = "sawtooth"; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.2);
      const lp = filt("lowpass", 600); o.connect(lp); lp.connect(g); g.connect(sfxBus);
      env(g, t, 0.01, 0.4, 1.3); o.start(t); o.stop(t + 1.5);
      setAmbience("dark");
    },
    scream() {
      // tiếng rít chói kiểu phim kinh dị (stinger): chùm dây đàn nghịch tai + tiếng hét lọc
      const t = now(), out = gain(0); out.connect(sfxBus);
      out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.9, t + 0.03);
      out.gain.setValueAtTime(0.9, t + 0.9); out.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
      [880, 932, 1245, 1318, 622].forEach((f, i) => {
        const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(f, t);
        o.frequency.linearRampToValueAtTime(f * (1.04 + i * 0.01), t + 2.5);
        const vib = ctx.createOscillator(), vg = gain(f * 0.012); vib.frequency.value = 6 + i; vib.connect(vg); vg.connect(o.frequency);
        const bp = filt("bandpass", f * 1.5, 1.5); o.connect(bp); bp.connect(out);
        o.start(t); o.stop(t + 3.3); vib.start(t); vib.stop(t + 3.3);
      });
      const bp2 = filt("bandpass", 1500, 2), g2 = gain(0.5); bp2.connect(g2); g2.connect(out);
      const n = noise(bp2); n.start(t); n.stop(t + 1.5);
      const hit = gain(0), lp = filt("lowpass", 200); lp.connect(hit); hit.connect(sfxBus);
      const n2 = noise(lp); env(hit, t, 0.005, 2, 1.2); n2.start(t); n2.stop(t + 1.5);
    },
    sting() {
      const t = now(), out = gain(0); out.connect(sfxBus); env(out, t, 0.02, 0.7, 2.6);
      [55, 58.3, 110, 116.5, 233].forEach((f) => {
        const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f;
        const lp = filt("lowpass", 900); o.connect(lp); lp.connect(out); o.start(t); o.stop(t + 3);
      });
    },
    heartbeat() { heartbeat(6); },
    paper() {
      const t = now();
      for (let i = 0; i < 3; i++) {
        const bp = filt("bandpass", 3000 + Math.random() * 2000, 0.8), g = gain(0); bp.connect(g); g.connect(sfxBus);
        const n = noise(bp); env(g, t + i * 0.07, 0.01, 0.35, 0.12); n.start(t + i * 0.07); n.stop(t + i * 0.07 + 0.3);
      }
    },
    doorCreak() {
      const t = now(), o = ctx.createOscillator(), g = gain(0);
      o.type = "sawtooth"; o.frequency.setValueAtTime(70, t);
      for (let i = 1; i < 20; i++) o.frequency.linearRampToValueAtTime(60 + Math.random() * 60, t + i * 0.08);
      const bp = filt("bandpass", 900, 6); o.connect(bp); bp.connect(g); g.connect(sfxBus);
      env(g, t, 0.15, 0.5, 1.5); o.start(t); o.stop(t + 1.8);
    },
    fireCrackle() { crackles(25, 4); },
    dawn() {
      setAmbience("dawn");
      [523, 659, 784].forEach((f, i) => setTimeout(() => bell(f, 3, 0.15, 1.5), i * 400));
    },
    whoosh() {
      const t = now(), bp = filt("bandpass", 300, 1), g = gain(0);
      const n = noise(bp); bp.connect(g); g.connect(sfxBus);
      bp.frequency.setValueAtTime(200, t); bp.frequency.exponentialRampToValueAtTime(2500, t + 0.6);
      env(g, t, 0.3, 0.5, 0.5); n.start(t); n.stop(t + 1);
    },
    tick() { click(1800, 0.15); },
    message() { bell(1320, 0.4, 0.08, 2); },
    turn() { bell(660, 1.5, 0.25); setTimeout(() => bell(880, 1.5, 0.2), 180); },
  };

  function bell(f, dur, vol, ratioMode) {
    if (!ctx) return;
    const t = now(), out = gain(0); out.connect(sfxBus); env(out, t, 0.005, vol, dur);
    const partials = ratioMode === 2 ? [1, 2.7] : ratioMode === 3 ? [1, 2.1, 3.3] : [1, 2.01, 2.76, 4.07, 5.4];
    partials.forEach((r, i) => {
      const o = ctx.createOscillator(), g = gain(1 / (i + 1.5)); o.frequency.value = f * r;
      o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.1);
    });
  }
  function click(f, vol) {
    if (!ctx) return;
    const t = now(), bp = filt("bandpass", f, 8), g = gain(0); bp.connect(g); g.connect(ambBus);
    const n = noise(bp); env(g, t, 0.001, vol, 0.04); n.start(t); n.stop(t + 0.08);
  }
  function thump(t, vol) {
    const o = ctx.createOscillator(), g = gain(0); o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(35, t + 0.15);
    o.connect(g); g.connect(sfxBus); env(g, t, 0.01, vol, 0.25); o.start(t); o.stop(t + 0.35);
  }
  function heartbeat(n) { if (!ctx) return; const t = now(); for (let i = 0; i < n; i++) { thump(t + i * 0.9, 0.9); thump(t + i * 0.9 + 0.22, 0.6); } }
  function crackles(n, span) {
    for (let i = 0; i < n; i++) setTimeout(() => {
      if (!ctx) return; const t = now(), hp = filt("highpass", 1500 + Math.random() * 3000), g = gain(0);
      hp.connect(g); g.connect(ambBus); const s = noise(hp); env(g, t, 0.001, 0.1 + Math.random() * 0.25, 0.03); s.start(t); s.stop(t + 0.06);
    }, Math.random() * span * 1000);
  }

  // ---------- Âm nền theo cảnh ----------
  function stopAmbience() {
    amb.nodes.forEach((n) => { try { n.gain ? n.gain.setTargetAtTime(0, now(), 0.8) : null; } catch (e) {} });
    const old = amb.nodes.slice(); setTimeout(() => old.forEach((n) => { try { n.stop ? n.stop() : n.disconnect(); } catch (e) {} }), 3000);
    amb.timers.forEach(clearInterval); amb.nodes = []; amb.timers = [];
  }
  function drone(vol) {
    const g = gain(0); g.connect(ambBus); g.gain.setTargetAtTime(vol, now(), 2); amb.nodes.push(g);
    const lp = filt("lowpass", 260); lp.connect(g);
    [55, 55.4, 82.4, 110.7].forEach((f) => {
      const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.connect(lp); o.start(); amb.nodes.push(o);
    });
    const lfo = ctx.createOscillator(), lg = gain(90); lfo.frequency.value = 0.07; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(); amb.nodes.push(lfo);
  }
  function rain(vol) {
    // mưa nghe từ trong nhà: nhiễu hồng stereo, lọc rất nghẹt (dưới 900 Hz) nên êm, không xì xì như radio hỏng
    const g = gain(0); g.connect(ambBus); g.gain.setTargetAtTime(vol * 1.4, now(), 3); amb.nodes.push(g);
    const hp = filt("highpass", 120), lp = filt("lowpass", 900, 0.4), lp2 = filt("lowpass", 1400, 0.4);
    hp.connect(lp); lp.connect(lp2); lp2.connect(g);
    const s = ctx.createBufferSource(); s.buffer = rainBuf; s.loop = true; s.connect(hp); s.start(); amb.nodes.push(s);
    // gió hú xa, trầm, lên xuống rất chậm
    const wg = gain(0); wg.connect(ambBus); wg.gain.setTargetAtTime(vol * 0.5, now(), 4); amb.nodes.push(wg);
    const wbp = filt("bandpass", 220, 3); wbp.connect(wg); const wn = ctx.createBufferSource(); wn.buffer = rainBuf; wn.loop = true; wn.playbackRate.value = 0.7; wn.connect(wbp); wn.start(); amb.nodes.push(wn);
    const lfo = ctx.createOscillator(), lg = gain(90); lfo.frequency.value = 0.05; lfo.connect(lg); lg.connect(wbp.frequency); lfo.start(); amb.nodes.push(lfo);
  }
  // lớp rợn người: hợp âm nghịch tai rất khẽ, phồng lên rồi tắt; thỉnh thoảng tiếng gỗ cót két ở xa
  function eerie(vol) {
    const g = gain(0); g.connect(ambBus); amb.nodes.push(g);
    const lp = filt("lowpass", 700); lp.connect(g);
    [98, 103.8, 146.8, 155.6].forEach((f, i) => { const o = ctx.createOscillator(); o.type = i % 2 ? "triangle" : "sine"; o.frequency.value = f; o.detune.value = Math.random() * 8 - 4; o.connect(lp); o.start(); amb.nodes.push(o); });
    const swell = () => { if (!ctx) return; const t = now(); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(vol, t, 4); g.gain.setTargetAtTime(vol * 0.15, t + 9, 5); };
    swell(); amb.timers.push(setInterval(swell, 20000));
    amb.timers.push(setInterval(() => { if (Math.random() < 0.45) creak(vol * 2.2); }, 13000));
  }
  function creak(vol) {
    if (!ctx) return;
    const t = now(), o = ctx.createOscillator(), bp = filt("bandpass", 600, 4), cg = gain(0), pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    o.type = "sawtooth"; const f0 = 70 + Math.random() * 50; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * (0.6 + Math.random() * 0.3), t + 1.4);
    const am = ctx.createOscillator(), ag = gain(0.5); am.frequency.value = 18 + Math.random() * 14; am.connect(ag); ag.connect(cg.gain);
    o.connect(bp); bp.connect(cg); if (pan) { pan.pan.value = Math.random() * 1.6 - 0.8; cg.connect(pan); pan.connect(ambBus); } else cg.connect(ambBus);
    cg.gain.setValueAtTime(0, t); cg.gain.linearRampToValueAtTime(vol, t + 0.3); cg.gain.linearRampToValueAtTime(vol * 0.6, t + 1.1); cg.gain.linearRampToValueAtTime(0, t + 1.6);
    o.start(t); am.start(t); o.stop(t + 1.7); am.stop(t + 1.7);
  }
  function setAmbience(name) {
    if (!ctx || amb.name === name) return;
    stopAmbience(); amb.name = name;
    if (name === "storm") {
      rain(0.3); drone(0.12); eerie(0.05);
      amb.timers.push(setInterval(() => { if (Math.random() < 0.35) { SFX.thunder(); window.dispatchEvent(new CustomEvent("kbs-vfx", { detail: "lightning" })); } }, 22000));
    } else if (name === "dark") { rain(0.2); drone(0.2); eerie(0.07); }
    else if (name === "clock") {
      rain(0.12); drone(0.08);
      let tk = 0; amb.timers.push(setInterval(() => click(tk++ % 2 ? 1500 : 1900, 0.12), 1000));
    } else if (name === "fire") {
      rain(0.1); drone(0.07);
      const g = gain(0); g.connect(ambBus); g.gain.setTargetAtTime(0.1, now(), 2); amb.nodes.push(g);
      const lp = filt("lowpass", 500); lp.connect(g); const n = noise(lp, true); n.start(); amb.nodes.push(n);
      amb.timers.push(setInterval(() => crackles(6, 2), 2000));
    } else if (name === "heart") {
      drone(0.18); amb.timers.push(setInterval(() => heartbeat(1), 1100));
    } else if (name === "dawn") {
      // bình minh: mưa tạnh dần, thỉnh thoảng vài nốt chuông gió rất khẽ (không còn hợp âm kéo dài gây ù rè)
      rain(0.06);
      const notes = [523.25, 587.33, 659.25, 783.99, 880];
      amb.timers.push(setInterval(() => { if (Math.random() < 0.55) bell(notes[Math.floor(Math.random() * notes.length)], 2.4, 0.035, 3); }, 3500));
    }
  }

  // ---------- Giọng đọc ----------
  // Ưu tiên: giọng Claude (nếu trang chạy trong Artifact có tts) -> giọng tiếng Việt của trình duyệt -> chỉ phụ đề.
  let claudeTts = null, viVoice = null, speakingToken = 0;
  function pickVoice() {
    if (!window.speechSynthesis) return null;
    const vs = speechSynthesis.getVoices().filter((v) => /^vi/i.test(v.lang));
    const rank = (v) => (/natural|online|neural/i.test(v.name) ? 0 : 1) + (/google/i.test(v.name) ? 0 : 0.5);
    vs.sort((a, b) => rank(a) - rank(b));
    viVoice = vs[0] || null; return viVoice;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  (async () => {
    try { if (window.claude && window.claude.use) claudeTts = await window.claude.use("tts"); } catch (e) { claudeTts = null; }
  })();

  function voiceInfo() {
    if (Object.keys(manifest).length) return "Giọng dẫn truyện thu sẵn";
    if (claudeTts) return "Giọng Claude";
    if (viVoice) return "Giọng: " + viVoice.name;
    return null;
  }

  function speak(text, opts) {
    opts = opts || {};
    return new Promise((resolve) => {
      if (!settings.voice || !text) return resolve();
      if (ctx && hasFile(opts.audio)) { playFile(opts.audio).then(resolve, () => speakBrowser(text, opts).then(resolve)); return; }
      if (claudeTts) {
        claudeTts.speak(text, { language: "vi", voice: opts.voice === "old" ? "rounded" : "glassy", rate: settings.rate })
          .then(resolve, () => { claudeTts = null; speakBrowser(text, opts).then(resolve); });
        return;
      }
      speakBrowser(text, opts).then(resolve);
    });
  }
  function speakBrowser(text, opts) {
    return new Promise((resolve) => {
      if (settings.muted || !window.speechSynthesis || !(viVoice || pickVoice())) {
        // Không có giọng Việt: chờ theo độ dài câu để phụ đề kịp đọc.
        return setTimeout(resolve, Math.min(9000, 900 + text.length * 55));
      }
      const u = new SpeechSynthesisUtterance(text);
      u.voice = viVoice; u.lang = viVoice.lang;
      const M = { calm: [1, 0.9], slow: [0.85, 0.8], tense: [1.05, 0.95], shock: [1.12, 1.1], whisper: [0.8, 0.75], old: [0.82, 0.6] }[opts.mood || (opts.voice === "old" ? "old" : "calm")] || [1, 0.9];
      u.rate = settings.rate * M[0];
      u.pitch = M[1];
      u.volume = Math.min(1, settings.volume + 0.2);
      let done = false; const fin = () => { if (!done) { done = true; resolve(); } };
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, 4000 + text.length * 120); // chốt an toàn
      speechSynthesis.speak(u);
    });
  }
  function stopSpeech() {
    speakingToken++;
    try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {}
    stopFile();
    try { claudeTts && claudeTts.stop(); } catch (e) {}
  }

  // Đọc một chuỗi lời dẫn có kèm hiệu ứng; onLine(line) để hiển thị phụ đề.
  const LINE_GAP = { slow: 1100, whisper: 1100, calm: 800, old: 850, tense: 550, shock: 350 };
  async function narrate(lines, onLine) {
    init(); stopSpeech(); const tok = ++speakingToken;
    preload(lines.map((l) => l.audio));
    for (const line of lines) {
      if (tok !== speakingToken) return;
      onLine && onLine(line);
      if (line.sfx) play(line.sfx);
      if (line.vfx) window.dispatchEvent(new CustomEvent("kbs-vfx", { detail: line.vfx }));
      if (line.pause) await new Promise((r) => setTimeout(r, line.pause * 1000));
      if (line.say) {
        await speak(line.say, line);
        if (tok !== speakingToken) return;
        const gap = LINE_GAP[line.mood || (line.voice === "old" ? "old" : "calm")] || 800;
        await new Promise((r) => setTimeout(r, gap));
      }
    }
    onLine && onLine(null);
  }

  function play(name) { init(); if (ctx && SFX[name]) try { SFX[name](); } catch (e) { console.warn(e); } }

  window.KbsAudio = {
    init, play, setAmbience, narrate, setCase, preload, speak, stopSpeech, voiceInfo, settings,
    setVolume(v) { settings.volume = v; if (master && !settings.muted) master.gain.value = v; save(); },
    // tắt hẳn mọi âm thanh của game (giọng dẫn, tiếng nền, tiếng động); không ảnh hưởng gọi thoại
    setMuted(m) { settings.muted = !!m; if (master) master.gain.setTargetAtTime(m ? 0 : settings.volume, now(), 0.05); if (m) { try { speechSynthesis.cancel(); } catch (e) {} } save(); },
    setVoice(on) { settings.voice = on; if (!on) stopSpeech(); save(); },
    setRate(r) { settings.rate = r; if (curEl) curEl.playbackRate = r; save(); },
    setAmb(v) { settings.amb = v; if (ambBus && !curEl) ambBus.gain.setTargetAtTime(ambLevel(), now(), 0.2); save(); },
    hasVietnameseVoice() { return !!(Object.keys(manifest).length || claudeTts || viVoice || pickVoice()); },
  };
})();
