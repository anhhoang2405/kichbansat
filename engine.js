// Bộ máy luật chơi, chạy trên máy chủ phòng (người tạo phòng). Không phụ thuộc giao diện.
(function (root) {
  const MAX_CHAT = 300;

  function createState(code, caseId, hostPid, hostName, variant) {
    return {
      v: 1, code, caseId, variant: variant || "", pace: 1, createdAt: Date.now(),
      hostPid,
      players: { [hostPid]: { pid: hostPid, name: hostName, charId: null, online: true, ready: false } },
      order: [hostPid],
      phase: -1, phaseEndsAt: null, paused: false, pausedRemaining: 0, phaseStartedAt: null,
      piles: {}, holders: {}, public: {}, searchesUsed: {},
      chat: [], seq: 1,
      spotlight: null,
      hintVotes: [], hintsGiven: 0,
      votes: {}, results: null,
      allowMissing: false,
    };
  }

  function Engine(caseData, state) {
    this.c = caseData;
    this.s = state;
    this.fx = []; // hiệu ứng chờ gửi: {to: pid|null, kind, ...}
  }
  const E = Engine.prototype;

  E.phaseDef = function () { return this.s.phase >= 0 ? this.c.phases[this.s.phase] : null; };
  E.charName = function (charId) { const ch = this.c.characters.find((x) => x.id === charId); return ch ? ch.name : "?"; };
  E.playerLabel = function (pid) {
    const p = this.s.players[pid]; if (!p) return "?";
    return p.charId ? this.c.characters.find((x) => x.id === p.charId).short + " (" + p.name + ")" : p.name;
  };
  E.seated = function () { return this.s.order.filter((pid) => this.s.players[pid] && this.s.players[pid].charId); };
  E.pidOfChar = function (charId) { return this.seated().find((pid) => this.s.players[pid].charId === charId) || null; };

  E.log = function (text, opts) {
    opts = opts || {};
    this.s.chat.push({ id: this.s.seq++, at: Date.now(), from: opts.from || "gm", to: opts.to || null, toAlso: opts.toAlso || null, text, kind: opts.kind || "gm" });
    if (this.s.chat.length > MAX_CHAT) this.s.chat.splice(0, this.s.chat.length - MAX_CHAT);
  };
  // tên dễ nhớ cho thẻ: "Manh mối 1, 2, 3…" theo thứ tự trong kịch bản
  E.cardName = function (id) {
    if (this.c.cardIds) return "Thẻ " + id; // vụ dùng mã thẻ riêng (A1, B2…) để lời giải nhắc tới được
    const vk = this.c.__variant || "";
    if (!this._cardNo || this._cardNoVer !== vk) { this._cardNo = {}; this._cardNoVer = vk; this.allCards().forEach((c, i) => (this._cardNo[c.id] = i + 1)); }
    return "Manh mối " + (this._cardNo[id] || id);
  };
  // thẻ của mọi chồng; "final" (tùy chọn) là hồ sơ cuối, chỉ mở bằng giai đoạn reveal: "final"
  E.allCards = function () { const k = this.c.cards; return [].concat(k.scene, k.r1, k.twist, k.r2, k.final || []); };
  E.emit = function (fx) { this.fx.push(fx); };
  E.takeFx = function () { const f = this.fx; this.fx = []; return f; };

  // ---------- Sảnh chờ ----------
  E.join = function (pid, name) {
    const s = this.s; name = String(name || "Khách").slice(0, 24).trim() || "Khách";
    if (this.isWatcher(pid)) { s.watchers[pid].online = true; s.watchers[pid].name = name; return { ok: true }; }
    if (s.banned && s.banned[pid]) return { ok: false, err: "Bạn đã bị mời ra khỏi phòng này." };
    if (s.players[pid]) { s.players[pid].online = true; s.players[pid].voice = false; s.players[pid].name = name; return { ok: true }; }
    if (s.banned && s.banned[pid]) return { ok: false, err: "Chủ phòng đã mời bạn ra khỏi phòng này." };
    if (s.locked) return { ok: false, err: "Chủ phòng đã khóa phòng, không nhận thêm người." };
    if (this.roomCount() >= this.roomMax()) return { ok: false, err: "Phòng đã đầy (tối đa " + this.roomMax() + " người)." };
    if (s.phase >= 0) { // đến muộn: vào xem ván đang chơi
      (s.watchers = s.watchers || {})[pid] = { pid, name, online: true, secret: false, late: true };
      this.log(name + " đến muộn, vào xem ván đang chơi.");
      return { ok: true, watch: true };
    }
    s.players[pid] = { pid, name, charId: null, online: true, ready: false };
    s.order.push(pid);
    this.log(name + " đã vào phòng.");
    return { ok: true };
  };
  // người xem: không nhận vai, không tính vào số người chơi, thấy hết mọi thứ, không ai trong bàn thấy họ
  E.isWatcher = function (pid) { return !!(this.s.watchers && this.s.watchers[pid]); };
  E.watchJoin = function (pid, name) {
    const s = this.s; s.watchers = s.watchers || {};
    if (s.players[pid]) return { ok: false, err: "Máy này đang là người chơi trong phòng." };
    s.watchers[pid] = { pid, name: String(name || "Người xem").slice(0, 24), online: true, secret: true };
    return { ok: true };
  };
  // chủ phòng chuyển người chơi thành người xem (và ngược lại), chỉ ở phòng chờ
  E.makeWatcher = function (pid) {
    const s = this.s, p = s.players[pid]; if (s.phase >= 0 || !p) return;
    delete s.players[pid]; s.order = s.order.filter((x) => x !== pid);
    (s.watchers = s.watchers || {})[pid] = { pid, name: p.name, online: p.online, secret: false };
    this.log(pid === s.hostPid ? "Chủ phòng " + p.name + " chỉ xem ván này, không nhận vai." : p.name + " được chủ phòng chuyển sang làm người xem.");
  };
  E.makePlayer = function (pid) {
    const s = this.s, w = s.watchers && s.watchers[pid]; if (s.phase >= 0 || !w || w.secret) return { ok: false };
    delete s.watchers[pid];
    s.players[pid] = { pid, name: w.name, charId: null, online: w.online, ready: false }; s.order.push(pid);
    this.log(pid === s.hostPid ? "Chủ phòng " + w.name + " vào chơi." : w.name + " được chủ phòng cho vào chơi.");
    return { ok: true };
  };
  // quản lý = người xem vào bằng mã bí mật: có toàn quyền như chủ phòng
  E.isAdmin = function (pid) { return !!(this.s.watchers && this.s.watchers[pid] && this.s.watchers[pid].secret); };
  E.isBoss = function (pid) { return pid === this.s.hostPid || this.isAdmin(pid); };
  // người xem được nói/chat: chủ phòng đang xem và quản lý
  E.watcherTalks = function (pid) { return this.isWatcher(pid) && (pid === this.s.hostPid || this.isAdmin(pid)); };
  E.watcherIds = function () { return Object.keys(this.s.watchers || {}); };
  // sức chứa phòng: người chơi + người xem do chủ phòng chọn (link xem riêng không tính)
  E.roomMax = function () { return this.c.roomMax || 10; };
  E.roomCount = function () { return this.s.order.length + Object.values(this.s.watchers || {}).filter((w) => !w.secret).length; };
  E.setOnline = function (pid, on) { if (this.isWatcher(pid)) { this.s.watchers[pid].online = on; return; } const p = this.s.players[pid]; if (p) { p.online = on; if (!on) p.voice = false; } };
  // gọi thoại: chỉ ghi ai đang ở trong kênh thoại, âm thanh đi thẳng giữa các máy
  E.setVoice = function (pid, on, muted) { const p = this.s.players[pid] || (this.isWatcher(pid) ? this.s.watchers[pid] : null); if (p) { p.voice = !!on; p.muted = !!muted || !(this.s.players[pid] || this.watcherTalks(pid)); } };

  E.pick = function (pid, charId) {
    const s = this.s; if (s.phase >= 0) return;
    const p = s.players[pid]; if (!p) return;
    if (charId && !this.c.characters.some((c) => c.id === charId)) return;
    if (charId && this.pidOfChar(charId) && this.pidOfChar(charId) !== pid) return;
    p.charId = charId || null;
  };
  E.shuffleSeats = function () {
    const s = this.s; if (s.phase >= 0) return;
    const ids = this.c.characters.map((c) => c.id).sort(() => Math.random() - 0.5);
    s.order.forEach((pid, i) => { s.players[pid].charId = ids[i] || null; });
  };
  E.canStart = function () {
    const seated = this.seated().length;
    if (seated === 0) return { ok: false, why: "Chưa ai chọn nhân vật." };
    const unseated = this.s.order.filter((pid) => !this.s.players[pid].charId).length;
    if (unseated) return { ok: false, why: "Còn " + unseated + " người chưa chọn nhân vật." };
    // bắt buộc đủ người theo vụ án; chơi thiếu người chỉ khi quản lý cho phép (thử kịch bản) hoặc bài thử trên máy cục bộ
    const testMissing = this.s.allowMissing && (this.s.adminMissing || root.KBS_TEST_ALLOW_MISSING || (typeof process !== "undefined" && process.env && process.env.KBS_TEST_ALLOW_MISSING));
    if (seated < this.c.players && !testMissing) return { ok: false, why: "Vụ án cần đủ " + this.c.players + " người (đang có " + seated + ")." };
    return { ok: true };
  };

  // ---------- Tiến trình ----------
  E.start = function (pace) {
    const s = this.s; const chk = this.canStart(); if (!chk.ok) return chk;
    s.pace = pace || s.pace || 1;
    const piles = {};
    ["r1", "r2"].forEach((r) => { piles[r] = {}; this.c.locations[r].forEach((loc) => (piles[r][loc] = [])); });
    this.c.cards.r1.forEach((c) => piles.r1[c.loc].push(c.id));
    this.c.cards.r2.forEach((c) => piles.r2[c.loc].push(c.id));
    s.piles = piles; s.holders = {}; s.public = {}; s.votes = {}; s.results = null;
    this.log("Ván chơi bắt đầu. Quản trò đã tắt đèn.");
    this.enterPhase(0);
    return { ok: true };
  };

  E.enterPhase = function (idx) {
    const s = this.s, ph = this.c.phases[idx];
    s.phase = idx; s.paused = false; s.phaseStartedAt = Date.now();
    s.phaseEndsAt = ph.minutes ? Date.now() + Math.round(ph.minutes * 60000 * s.pace) : null;
    Object.values(s.players).forEach((p) => (p.ready = false));
    s.searchesUsed = {}; s.hintVotes = []; s.spotlight = null;
    if (ph.reveal) {
      this.c.cards[ph.reveal].forEach((card) => { if (!s.public[card.id]) s.public[card.id] = { by: "gm", at: Date.now() }; });
      this.log("Quản trò mở " + this.c.cards[ph.reveal].length + " thẻ cho cả bàn: " + this.c.cards[ph.reveal].map((c) => this.cardName(c.id) + " (" + c.title + ")").join(", ") + ".");
    }
    if (ph.spotlight && ph.spotlight.startAtRemaining == null) this.startSpotlight();
    this.log("— " + ph.name + " —", { kind: "phase" });
    this.emit({ to: null, kind: "narrate", key: ph.narrate, phase: idx });
    this.emit({ to: null, kind: "ambience", name: ph.ambience });
  };

  E.exitPhase = function () {
    const s = this.s, ph = this.phaseDef(); if (!ph) return;
    if (ph.revealStarsAtEnd) {
      const upTo = ph.search && ph.search.round === "r1" ? ["r1"] : ["r1", "r2"]; // cuối vòng 1 chỉ mở thẻ ★ của vòng 1
      const stars = [].concat.apply([], upTo.map((r) => this.c.cards[r])).filter((c) => c.star && !s.holders[c.id] && !s.public[c.id]);
      stars.forEach((c) => {
        s.public[c.id] = { by: "gm", at: Date.now() };
        ["r1", "r2"].forEach((r) => Object.keys(s.piles[r] || {}).forEach((loc) => { s.piles[r][loc] = s.piles[r][loc].filter((x) => x !== c.id); }));
      });
      if (stars.length) this.log("Chưa ai tìm thấy, quản trò công khai: " + stars.map((c) => this.cardName(c.id) + " (" + c.title + ")").join(", ") + ".");
    }
    if (ph.vote) this.computeResults();
  };

  E.next = function () {
    const s = this.s; if (s.phase < 0 || s.phase >= this.c.phases.length - 1) return;
    this.exitPhase();
    this.enterPhase(s.phase + 1);
  };

  E.remaining = function () {
    const s = this.s; if (!s.phaseEndsAt) return null;
    return s.paused ? s.pausedRemaining : Math.max(0, s.phaseEndsAt - Date.now());
  };
  E.pause = function (on) {
    const s = this.s; if (!s.phaseEndsAt) return;
    if (on && !s.paused) {
      s.pausedRemaining = this.remaining(); s.paused = true;
      if (s.spotlight) s.spotlight.pausedLeft = Math.max(0, s.spotlight.endsAt - Date.now());
      this.log("Quản trò tạm dừng đồng hồ.");
    } else if (!on && s.paused) {
      s.phaseEndsAt = Date.now() + s.pausedRemaining;
      if (s.spotlight && s.spotlight.pausedLeft != null) { s.spotlight.endsAt = Date.now() + s.spotlight.pausedLeft; s.spotlight.pausedLeft = null; }
      s.paused = false; this.log("Đồng hồ chạy tiếp.");
    }
  };
  E.addTime = function (min) {
    const s = this.s; if (!s.phaseEndsAt) return;
    if (s.paused) s.pausedRemaining += min * 60000; else s.phaseEndsAt += min * 60000;
    this.log("Thêm " + min + " phút cho vòng này.");
  };

  // gọi đều đặn (mỗi giây)
  E.tick = function () {
    const s = this.s, ph = this.phaseDef(); if (!ph || s.paused) return false;
    let changed = false;
    const rem = this.remaining();
    if (ph.spotlight) {
      if (!s.spotlight && ph.spotlight.startAtRemaining != null && rem != null && rem <= ph.spotlight.startAtRemaining * 1000 * Math.max(s.pace, 0.2)) {
        this.startSpotlight(); changed = true;
      } else if (s.spotlight && !s.spotlight.done && Date.now() >= s.spotlight.endsAt) { this.nextSpeaker(); changed = true; }
    }
    if (ph.minutes && rem === 0) { this.next(); changed = true; }
    return changed;
  };

  // ---------- Lần lượt phát biểu ----------
  E.startSpotlight = function () {
    const ph = this.phaseDef(); const order = this.seated().slice().sort((a, b) => this.s.players[a].charId.localeCompare(this.s.players[b].charId));
    if (!order.length) return;
    const secs = Math.max(10, Math.round(ph.spotlight.seconds * Math.max(this.s.pace, 0.25)));
    this.s.spotlight = { order, idx: -1, endsAt: 0, label: ph.spotlight.label, seconds: secs, done: false };
    this.nextSpeaker();
  };
  E.nextSpeaker = function () {
    const sp = this.s.spotlight; if (!sp || sp.done) return;
    sp.idx++;
    if (sp.idx >= sp.order.length) {
      sp.done = true; this.log("Mọi người đã nói xong. Thảo luận tự do.");
      this.emit({ to: null, kind: "say", text: "Mọi người đã nói xong. Giờ là thảo luận tự do.", sfx: "turn", audio: "spot-done" });
      return;
    }
    sp.endsAt = Date.now() + sp.seconds * 1000;
    const pid = sp.order[sp.idx], ch = this.c.characters.find((c) => c.id === this.s.players[pid].charId);
    const fin = sp.label === "Kết luận";
    this.emit({ to: null, kind: "say", text: "Mời " + ch.name + ". " + (fin ? "Một phút, để nói kết luận của mình." : "Hãy tự giới thiệu, và khai mình đã ở đâu."), sfx: "turn", audio: (fin ? "call-final-" : "call-intros-") + ch.id, mood: "tense" });
  };
  E.doneSpeaking = function (pid) {
    const sp = this.s.spotlight; if (!sp || sp.done) return;
    if (sp.order[sp.idx] !== pid && pid !== this.s.hostPid) return;
    this.nextSpeaker();
  };

  // ---------- Sẵn sàng ----------
  E.setReady = function (pid, on) {
    const s = this.s, p = s.players[pid], ph = this.phaseDef(); if (!p || !ph || ph.final) return;
    p.ready = !!on;
    const seated = this.seated();
    if (seated.length && seated.every((x) => s.players[x].ready || !s.players[x].online)) {
      this.log("Mọi người đã sẵn sàng. Quản trò chuyển vòng.");
      this.next();
    }
  };

  // ---------- Lục soát và thẻ ----------
  E.searchInfo = function (pid) {
    const s = this.s, ph = this.phaseDef(); if (!ph || !ph.search) return null;
    const p = s.players[pid]; const round = ph.search.round;
    const locs = this.c.locations[round].map((loc) => ({
      loc, left: (s.piles[round][loc] || []).length,
      blocked: !ph.search.ownRoom && p && this.c.roomOwner[loc] && this.c.roomOwner[loc] === p.charId,
    }));
    return { round, locs, left: Math.max(0, ph.search.perPlayer - (s.searchesUsed[pid] || 0)), per: ph.search.perPlayer };
  };
  E.search = function (pid, loc) {
    const s = this.s, info = this.searchInfo(pid); if (!info || !s.players[pid] || !s.players[pid].charId) return;
    if (info.left <= 0) return this.emit({ to: pid, kind: "toast", text: "Bạn đã hết lượt lục soát vòng này." });
    const L = info.locs.find((x) => x.loc === loc); if (!L) return;
    if (L.blocked) return this.emit({ to: pid, kind: "toast", text: "Vòng này không được lục phòng của chính mình." });
    const pile = s.piles[info.round][loc]; if (!pile.length) return this.emit({ to: pid, kind: "toast", text: "Ở đây không còn gì để tìm." });
    const id = pile.shift();
    s.holders[id] = pid; s.searchesUsed[pid] = (s.searchesUsed[pid] || 0) + 1;
    this.log(this.playerLabel(pid) + " lục soát " + loc + " và cầm theo một thẻ.");
    this.emit({ to: pid, kind: "found", card: id });
  };
  E.revealCard = function (pid, id) {
    const s = this.s; if (s.holders[id] !== pid || s.public[id]) return;
    s.public[id] = { by: pid, at: Date.now() };
    const card = this.findCard(id);
    this.log(this.playerLabel(pid) + " công khai " + this.cardName(id) + ": " + card.title + ".", { kind: "reveal" });
    this.emit({ to: null, kind: "sfx", name: "paper" });
  };
  E.giveCard = function (pid, id, toPid) {
    const s = this.s; if (s.holders[id] !== pid || !s.players[toPid] || toPid === pid) return;
    s.holders[id] = toPid;
    this.log(this.playerLabel(pid) + " đưa cho " + this.playerLabel(toPid) + " " + this.cardName(id) + ".", { to: toPid, toAlso: pid, kind: "private" });
    this.emit({ to: toPid, kind: "found", card: id, given: true });
  };
  E.findCard = function (id) {
    return this.allCards().find((c) => c.id === id);
  };

  // ---------- Trò chuyện ----------
  E.chat = function (pid, text, to) {
    const s = this.s; text = String(text || "").slice(0, 600).trim(); if (!text || !(s.players[pid] || this.watcherTalks(pid))) return;
    if (to && !s.players[to] && !(to === s.hostPid && this.isWatcher(to))) to = null;
    this.log(text, { from: pid, to: to || null, kind: to ? "dm" : "chat" });
    this.emit({ to: to || null, kind: "sfx", name: "message", except: pid });
  };

  // ---------- Gợi ý ----------
  E.requestHint = function (pid) {
    const s = this.s, ph = this.phaseDef(); if (!ph || !ph.hints || s.hintsGiven >= this.c.hints.length) return;
    if (!s.hintVotes.includes(pid)) s.hintVotes.push(pid); else s.hintVotes = s.hintVotes.filter((x) => x !== pid);
    const need = Math.floor(this.seated().length / 2) + 1;
    if (s.hintVotes.length >= need) {
      const hi = s.hintsGiven++, h = this.c.hints[hi]; s.hintVotes = [];
      this.log("Gợi ý của quản trò: " + h, { kind: "hint" });
      this.emit({ to: null, kind: "say", text: "Quản trò gợi ý. " + h, sfx: "sting", audio: (this.c.__variant ? this.c.__variant + "-" : "") + "hint-" + hi, mood: "whisper" });
    }
  };

  // ---------- Bỏ phiếu và tính điểm ----------
  E.vote = function (pid, b) {
    const s = this.s, ph = this.phaseDef(); if (!ph || !ph.vote || !s.players[pid] || !s.players[pid].charId) return;
    const B = this.c.ballot;
    if (!this.c.characters.some((c) => c.id === b.culprit)) return;
    if (!B.time.options.some((o) => o.id === b.time) || !B.motive.options.some((o) => o.id === b.motive)) return;
    s.votes[pid] = { culprit: b.culprit, time: b.time, motive: b.motive };
    if (this.seated().every((x) => s.votes[x] || !s.players[x].online)) { this.log("Tất cả đã bỏ phiếu."); this.next(); }
  };

  E.computeResults = function () {
    const s = this.s, c = this.c, seated = this.seated();
    const tally = {}; c.characters.forEach((ch) => (tally[ch.id] = 0));
    seated.forEach((pid) => { const v = s.votes[pid]; if (v) tally[v.culprit]++; });
    const max = Math.max.apply(null, Object.values(tally));
    const top = max > 0 ? Object.keys(tally).filter((k) => tally[k] === max) : [];
    const topVoted = (who) => top.length === 1 && top[0] === who;
    const voters = seated.filter((pid) => s.votes[pid]);
    const answers = { time: {}, motive: {} };
    voters.forEach((pid) => { const v = s.votes[pid]; answers.time[v.time] = (answers.time[v.time] || 0) + 1; answers.motive[v.motive] = (answers.motive[v.motive] || 0) + 1; });
    const majority = (q, val) => (answers[q][val] || 0) > voters.length / 2;
    const culpritId = c.ballot.culprit.answer;
    const rows = seated.map((pid) => {
      const p = s.players[pid], ch = c.characters.find((x) => x.id === p.charId), v = s.votes[pid] || null;
      const items = [];
      if (!ch.culprit && !ch.accomplice) { // đồng phạm không được điểm khi chỉ đúng hung thủ
        const sc = c.scoring.innocent;
        items.push({ text: "Chỉ đúng hung thủ", pts: sc.culprit, ok: !!v && v.culprit === culpritId });
        items.push({ text: c.ballot.time.scoreText || "Đúng câu hỏi thời điểm", pts: sc.time, ok: !!v && v.time === c.ballot.time.answer });
        items.push({ text: c.ballot.motive.scoreText || "Đúng động cơ", pts: sc.motive, ok: !!v && v.motive === c.ballot.motive.answer });
      }
      (c.scoring.missions[ch.id] || []).forEach((m) => {
        let ok = false;
        if (m.type === "cardHidden") ok = !s.public[m.card];
        else if (m.type === "holdsCard") ok = s.holders[m.card] === pid;
        else if (m.type === "notTopVoted") ok = !topVoted(m.who);
        else if (m.type === "majority") ok = majority(m.q, m.value);
        items.push({ text: m.text, pts: m.pts, ok });
      });
      const score = items.reduce((a, it) => a + (it.ok ? it.pts : 0), 0);
      return { pid, name: p.name, charId: ch.id, culprit: !!ch.culprit, vote: v, items, score };
    });
    rows.sort((a, b) => b.score - a.score);
    s.results = { tally, top, caught: topVoted(culpritId), rows, holders: Object.assign({}, s.holders) };
    this.log(s.results.caught ? "Hung thủ đã bị vạch mặt." : "Hung thủ đã thoát.", { kind: "phase" });
  };

  // ---------- Góc nhìn riêng cho từng người ----------
  E.viewFor = function (pid, asWatcher) {
    if (this.isWatcher(pid)) return this.watchView(pid);
    const s = this.s, ph = this.phaseDef(), me = s.players[pid] || null;
    const players = s.order.map((x) => {
      const p = s.players[x];
      return { pid: x, name: p.name, charId: p.charId, online: p.online, ready: p.ready, voted: !!s.votes[x], host: x === s.hostPid, voice: !!p.voice, muted: !!p.muted };
    });
    const myCards = Object.keys(s.holders).filter((id) => s.holders[id] === pid);
    const pub = Object.keys(s.public).map((id) => ({ id, by: s.public[id].by, holder: s.holders[id] || null }));
    const chat = s.chat.filter((m) => !m.to || m.to === pid || m.from === pid || m.toAlso === pid).slice(-80);
    let spotlight = null;
    if (s.spotlight && !s.spotlight.done) {
      const sp = s.spotlight;
      spotlight = { pid: sp.order[sp.idx], label: sp.label, remaining: s.paused ? (sp.pausedLeft || 0) : Math.max(0, sp.endsAt - Date.now()), idx: sp.idx, total: sp.order.length };
    }
    const final = ph && ph.final;
    return {
      code: s.code, caseId: s.caseId, variant: this.c.__variant || s.variant || "", phase: s.phase, remaining: this.remaining(), paused: s.paused, pace: s.pace,
      hostPid: s.hostPid, me: me ? { pid, name: me.name, charId: me.charId } : null,
      players, myCards, publicCards: pub, chat,
      search: this.searchInfo(pid),
      spotlight,
      hint: ph && ph.hints ? { votes: s.hintVotes.length, need: Math.floor(this.seated().length / 2) + 1, given: s.hintsGiven, total: this.c.hints.length, mine: s.hintVotes.includes(pid) } : null,
      hintsGiven: s.hintsGiven,
      myVote: s.votes[pid] || null,
      results: final ? s.results : null,
      canStart: s.phase < 0 ? this.canStart() : null,
      allowMissing: s.allowMissing, locked: !!s.locked,
      watchers: Object.values(s.watchers || {}).filter((w) => !w.secret || asWatcher === w.pid || (w.voice && w.online) || this.isAdmin(asWatcher)).map((w) => ({ pid: w.pid, name: w.secret ? "Quản lý" : w.name, online: w.online, host: w.pid === s.hostPid, admin: !!w.secret, voice: !!w.voice, muted: !!w.muted || !(w.pid === s.hostPid || !!w.secret) })),
    };
  };

  E.watchView = function (pid) {
    const s = this.s, v = this.viewFor(null, pid), w = s.watchers[pid];
    v.me = { pid, name: w.name, charId: null, watch: true, secret: !!w.secret };
    v.watch = true; v.admin = !!w.secret;
    v.myCards = Object.keys(s.holders);
    v.holders = Object.assign({}, s.holders);
    v.allVotes = Object.assign({}, s.votes);
    v.chat = s.chat.slice(-150);
    v.search = null; v.hint = null; v.myVote = null;
    return v;
  };

  // Biến thể theo phòng (vd. mỗi phòng VIP một hung thủ): caseData.variants[mã phòng] ghi đè vài phần của vụ.
  // Sửa thẳng vào caseData (giữ bản gốc ở __base để đổi phòng thì trả lại), trả về chính caseData.
  function applyVariant(c, code) {
    if (!c || !c.variants) return c;
    const key = (c.variantOf || {})[code] || code, want = c.variants[key] ? key : "";
    if ((c.__variant || "") === want) return c;
    if (!c.__base) { c.__base = {}; Object.values(c.variants).forEach((v) => Object.keys(v).forEach((k) => { if (!(k in c.__base)) c.__base[k] = c[k]; })); }
    Object.keys(c.__base).forEach((k) => { c[k] = c.__base[k]; });
    if (want) Object.keys(c.variants[want]).forEach((k) => { c[k] = c.variants[want][k]; });
    c.__variant = want;
    return c;
  }

  root.KbsEngine = { createState, Engine, applyVariant };
  if (typeof module !== "undefined") module.exports = root.KbsEngine;
})(typeof window !== "undefined" ? window : globalThis);
