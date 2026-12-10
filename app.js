// Giao diện + nối máy chủ phòng với người chơi.
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
    sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
  };
  const Q = new URLSearchParams(location.search);
  const DEV = Q.has("dev");
  if (DEV && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.KBS_TEST_ALLOW_MISSING = true; // chỉ để chạy bài thử
  // chế độ người xem: link có ?xem=<mã bí mật>. Máy chủ phòng băm mã rồi so với dòng dưới, đúng mới cho vào.
  const WATCH = Q.get("xem") || "";
  const WATCH_HASH = "eb3b5eb020eb01f539d62161b7f25762f21a96edc53fe2dbf487b489b0548a1b";
  const sha256 = async (t) => { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(t))); return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join(""); };
  // nhiều vụ án: danh sách ở cases/list.js. Vụ đang chọn lấy từ ?vu=<mã>, rồi lựa chọn lần trước, rồi vụ đầu danh sách.
  const LOCKED = window.KBS_LOCKED || {}; // vụ có mật khẩu (cases/unlock.js)
  const CASE_IDS = (window.KBS_CASE_LIST || Object.keys(window.KBS_CASES)).filter((id) => window.KBS_CASES[id] || LOCKED[id]);
  const pickCase = [Q.get("vu"), store.get("kbs-case", null)].find((id) => id && window.KBS_CASES[id]) || CASE_IDS[0];
  store.set("kbs-case", pickCase);
  const CASE = window.KBS_CASES[pickCase];
  window.KBS_ACTIVE_CASE = CASE;
  const charOf = (id) => CASE.characters.find((c) => c.id === id);
  let ALLCARDS = [], lastContentKey = "";
  const cardOf = (id) => ALLCARDS.find((c) => c.id === id);
  const cardName = (id) => CASE.cardIds ? "Thẻ " + id : "Manh mối " + (ALLCARDS.findIndex((c) => c.id === id) + 1);
  // các đoạn chữ trong kịch bản nhắc mã thẻ (V1-02, T-01…): đổi thành "Manh mối N" cho dễ nhớ (chạy riêng cho từng bản gốc / biến thể)
  const renamedVariants = new Set();
  function renameCodes(o) {
    const re = /(?:[Tt]hẻ\s+)?\b((?:V1|V2|T)-\d{2})\b/g;
    const fix = (t) => (/^(?:V1|V2|T)-\d{2}$/.test(t) ? t : t.replace(re, (m, id) => (cardOf(id) ? cardName(id) : m)));
    Object.keys(o).forEach((k) => {
      if (k === "variants" || k === "__base") return;
      const v = o[k];
      if (typeof v === "string") { if (k !== "id") o[k] = fix(v); }
      else if (v && typeof v === "object") renameCodes(v);
    });
  }
  function syncCards() {
    ALLCARDS = [].concat(CASE.cards.scene, CASE.cards.r1, CASE.cards.twist, CASE.cards.r2, CASE.cards.final || []);
    const vk = CASE.__variant || "";
    if (!renamedVariants.has(vk)) { renamedVariants.add(vk); renameCodes(CASE); }
  }
  function setVariant(v) {
    const was = CASE.__variant || "";
    KbsEngine.applyVariant(CASE, v || "");
    syncCards();
    const now = CASE.__variant || "";
    if (now !== was) {
      lastContentKey = "";
      if ($("#caseTitleSmall")) $("#caseTitleSmall").textContent = CASE.title;
      if ($("#caseBrand")) $("#caseBrand").textContent = CASE.brand || CASE.title.split(" ").slice(-2).join(" ");
    }
  }
  syncCards();

  // định danh người chơi theo từng tab (để mở nhiều tab thử nghiệm), giữ qua lần tải lại
  // ngoài chế độ thử (?dev=1) định danh còn lưu lâu dài trên máy: lỡ đóng tab hay điện thoại tự tắt trang thì mở lại link vẫn về đúng vai
  let PID = store.sget("kbs-pid") || (DEV ? null : store.get("kbs-pid", null));
  if (!PID) PID = "p" + Math.random().toString(36).slice(2, 10);
  function savePid() { store.sset("kbs-pid", PID); if (!DEV) store.set("kbs-pid", PID); }
  savePid();

  const ui = {
    narrOpen: {}, narrSay: null,
    view: null, receivedAt: 0, tab: null, lastPhase: null, seenCards: new Set(), newCards: new Set(),
    status: "", ballot: {}, lastNarrKey: null, chatSeen: 0, epilogueIdx: -1,
  };
  let host = null, engine = null, client = null, hostTimer = null, hostingBeat = null;
  const SERVER = KbsNet.mode === "server"; // có máy chủ thật: mọi người (kể cả chủ phòng) chỉ là người chơi nối tới máy chủ
  // màn hình khóa truy cập web (khi quản lý bật khóa web trên máy chủ)
  function showSiteGate(mode, msg) {
    const g = $("#siteGate"); if (!g) return;
    g.hidden = false;
    $("#sgWait").hidden = mode !== "wait";
    $("#sgForm").hidden = mode === "wait";
    if (mode !== "wait") {
      $("#sgErr").textContent = msg || "";
      $("#sgBtn").disabled = false;
      setTimeout(() => { const p = $("#sgPass"); if (p) p.focus(); }, 40);
    }
  }
  function hideSiteGate() { const g = $("#siteGate"); if (g) g.hidden = true; }
  if (SERVER && !WATCH) showSiteGate("wait");
  if ($("#sgBtn")) {
    const submitSite = () => {
      const p = $("#sgPass").value.trim();
      if (!p) { $("#sgPass").focus(); return; }
      $("#sgErr").textContent = ""; $("#sgBtn").disabled = true;
      if (!KbsLobby.unlockSite || !KbsLobby.unlockSite(p)) {
        $("#sgBtn").disabled = false; $("#sgErr").textContent = "Đang kết nối máy chủ, thử lại sau vài giây…";
      }
    };
    $("#sgBtn").onclick = submitSite;
    $("#sgPass").addEventListener("keydown", (e) => { if (e.key === "Enter") submitSite(); });
    $("#sgEye").onclick = () => { const i = $("#sgPass"); i.type = i.type === "password" ? "text" : "password"; i.focus(); };
  }
  const TAB = Math.random().toString(36).slice(2, 8);
  addEventListener("pagehide", () => { const h = store.get("kbs-hosting", null); if (h && h.tab === TAB) store.del("kbs-hosting"); });

  // ảnh minh họa: images/<vụ án>/<mã>.webp, danh sách ảnh đang có nằm trong manifest.json (thiếu ảnh thì giao diện vẫn chạy)
  const IMG = { have: {} };
  // phòng có bản riêng: ảnh <mã phòng>-<mã>.webp nếu có; mã nằm trong imgOwn của bản riêng thì không dùng ảnh bản gốc (vật chứng đã khác)
  const img = (key) => {
    const vr = CASE.__variant, vk = vr && vr + "-" + key;
    if (vk && IMG.have[vk]) return "images/" + CASE.id + "/" + vk + ".webp?v=" + IMG.have[vk];
    if (vr && (CASE.imgOwn || []).includes(key)) return null;
    return IMG.have[key] ? "images/" + CASE.id + "/" + key + ".webp?v=" + IMG.have[key] : null;
  };
  fetch("images/" + CASE.id + "/manifest.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).then((m) => {
    IMG.have = m || {}; renderHome(); if (typeof renderSanh === "function") renderSanh(); if (ui.view) { lastContentKey = ""; render(); }
  }).catch(() => {});

  // ================= TRANG CHỦ =================
  const VAR_KEYS = !SERVER && CASE.variants ? Object.keys(CASE.variants) : [];
  let homeVariant = Q.get("bien") || store.get("kbs-variant-" + CASE.id, "") || "";
  if (homeVariant && !VAR_KEYS.includes(homeVariant)) homeVariant = "";
  if (!SERVER && !Q.get("room")) setVariant(homeVariant);

  function renderHome() {
    if (CASE.hero) $("#heroTitle").innerHTML = esc(CASE.hero).replace(/\n/g, "<br>");
    const pk = $("#casePicker");
    if (pk) {
      pk.hidden = CASE_IDS.length < 2;
      pk.innerHTML = CASE_IDS.length < 2 ? "" : '<b>Chọn vụ án</b><div class="case-pick">' + CASE_IDS.map((id) => { const c = window.KBS_CASES[id] || LOCKED[id];
        return '<button class="btn small ' + (id === CASE.id ? "gold" : "ghost") + '" data-case="' + esc(id) + '">' + (LOCKED[id] ? "🔒 " : "") + esc(c.title) + ' <span class="dim">· ' + c.players + " người</span></button>"; }).join("") + "</div>";
    }
    const varPicker = VAR_KEYS.length ? '<div class="case-pick" style="margin:0 0 12px">' +
      '<button class="btn small ' + (!homeVariant ? "gold" : "ghost") + '" data-variant="">Phần 1 · Bản gốc</button>' +
      VAR_KEYS.map((k) => '<button class="btn small ' + (homeVariant === k ? "gold" : "ghost") + '" data-variant="' + esc(k) + '">👑 Phần 2 · Hồ sơ mở lại</button>').join("") +
      "</div>" : "";
    $("#caseCard").innerHTML = (img("cover") ? '<div class="case-cover" style="background-image:url(' + img("cover") + ')"></div>' : "") +
      varPicker +
      '<span class="tag">' + (homeVariant ? "👑 Phần 2 · Hồ sơ mở lại" : "Vụ án mẫu") + '</span><h2 style="margin-top:10px;font-size:28px">' + esc(CASE.title) + "</h2>" +
      '<p class="muted">' + esc(homeVariant ? "Cùng nhân vật nhưng đêm án mạng viết lại hoàn toàn: hiện trường mới, hung thủ mới, manh mối & giọng dẫn truyện riêng." : CASE.tagline) + "</p>" +
      '<div class="case-meta"><span class="tag">' + CASE.players + " người chơi</span><span class=tag>~" + CASE.minutes + ' phút</span><span class="tag">Độ khó: ' + esc(CASE.difficulty) + '</span><span class="tag">Bản cách</span></div>' +
      '<div class="char-grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">' +
      CASE.characters.map((c) => '<div class="row" style="gap:8px;flex-wrap:nowrap;align-items:flex-start">' + avatar(c.id) + '<div style="line-height:1.25"><b style="font-size:13px">' + esc(c.name) + '</b><br><span class="dim" style="font-size:12px">' + esc(c.role) + "</span></div></div>").join("") +
      "</div>";
    $("#createBtn").textContent = homeVariant ? "👑 Tạo phòng Phần 2 (Hồ sơ mở lại)" : "Tạo phòng mới";
    $("#nameIn").value = store.get("kbs-name", "");
    if (Q.get("room")) $("#codeIn").value = Q.get("room").toUpperCase();
    if (WATCH) { $("#joinBtn").textContent = "👁 Vào xem"; if (!$("#nameIn").value) $("#nameIn").value = "Người xem"; }
    const saved = store.get("kbs-host-last", null);
    if (saved && saved.code && Date.now() - saved.at < 12 * 3600e3 && store.get("kbs-host-" + saved.code, null)) {
      const b = $("#resumeBtn"); b.hidden = false; b.textContent = "↻ Tiếp tục làm chủ phòng " + saved.code;
      b.onclick = () => { unlock(); resumeHost(saved.code); };
    }
    setTimeout(updateVoiceNote, 800);
  }
  function updateVoiceNote() {
    const ok = KbsAudio.hasVietnameseVoice();
    $("#voiceNote").textContent = ok ? (KbsAudio.voiceInfo() || "") :
      "Trình duyệt này chưa có giọng đọc tiếng Việt, lời dẫn sẽ hiện thành phụ đề. Giọng hay nhất: mở bằng Microsoft Edge (giọng HoaiMy/NamMinh) hoặc Chrome trên Android.";
  }
  function unlock() { KbsAudio.init(); }
  function needName() {
    const n = $("#nameIn").value.trim();
    if (!n) { $("#homeErr").textContent = "Nhập tên của bạn trước đã."; ($("#sanhName") && SLOTS ? $("#sanhName") : $("#nameIn")).focus(); return null; }
    store.set("kbs-name", n); return n;
  }

  $("#testSound").onclick = () => {
    unlock(); KbsAudio.play("thunder"); flash();
    setTimeout(() => KbsAudio.speak(CASE.welcome || ("Chào mừng đến với " + CASE.title + ". Đêm nay... sẽ có người phải chết."), { audio: "welcome", mood: "whisper" }), 900);
    setTimeout(updateVoiceNote, 300);
  };
  $("#createBtn").onclick = () => {
    const name = needName(); if (!name) return;
    const h = store.get("kbs-hosting", null);
    if (!SERVER && h && h.code && Date.now() - h.at < 15000) { $("#homeErr").textContent = "Máy này đang làm chủ phòng " + h.code + " ở một tab khác. Mỗi máy chỉ mở được 1 phòng: quay lại tab đó, hoặc tắt tab đó rồi tạo phòng mới."; return; }
    unlock();
    // ?signal= là máy chủ kết nối riêng để chạy thử (không ai ngoài vào được) nên bỏ qua mật khẩu, trừ khi thêm &khoa=1
    if (!SERVER && ROOM_LOCK[CASE.id] && !(Date.now() >= ROOM_LOCK[CASE.id].until) && (!Q.get("signal") || Q.has("khoa"))) { askRoomPass(name); return; }
    if (SERVER && window.KBS_GOOGLE_CLIENT_ID) { googleLogin().then((tok) => { if (tok) { AUTH = tok; startHost(KbsNet.randomCode(), name); } }); return; }
    startHost(KbsNet.randomCode(), name);
  };
  // ---------- Đăng nhập Google cho người tạo phòng ----------
  let AUTH = null;
  const jwtExp = (t) => { try { return JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp * 1000; } catch (e) { return 0; } };
  // trình duyệt nằm trong app (TikTok, Threads, Facebook, Zalo…): Google chặn đăng nhập ở đây
  const inAppBrowser = () => /FBAN|FBAV|Instagram|Barcelona|Threads|musical_ly|BytedanceWebview|TikTok|Zalo|Line\//i.test(navigator.userAgent);
  function googleLogin() {
    const saved = store.sget("kbs-gtok");
    if (saved && jwtExp(saved) - Date.now() > 5 * 60e3) return Promise.resolve(saved);
    if (window.KBS_TEST_ID_TOKEN) return Promise.resolve(window.KBS_TEST_ID_TOKEN); // chỉ dùng khi chạy thử
    return new Promise((resolve) => {
      const o = document.createElement("div"); o.className = "overlay"; o.style.zIndex = 9999;
      o.innerHTML = '<div class="panel" style="padding:22px;max-width:420px;text-align:center"><p style="font-size:16px;margin-top:0">🔐 Tạo phòng cần đăng nhập Google</p>' +
        '<p class="muted" style="font-size:13px;margin-top:0">Chỉ người tạo phòng cần đăng nhập. Bạn bè vào bằng mã phòng hoặc link mời như thường.</p>' +
        (inAppBrowser() ? '<p style="font-size:13px;color:#ffcf6b">Bạn đang mở web trong app (TikTok, Threads, Facebook…), Google không cho đăng nhập ở đây. Bấm nút ⋯ hoặc ⋮ ở góc màn hình, chọn <b>Mở bằng trình duyệt</b> (Chrome/Safari) rồi tạo phòng.</p>' : "") +
        '<div data-g style="display:flex;justify-content:center;min-height:44px;margin:10px 0">Đang tải nút đăng nhập…</div><p class="muted" data-err style="min-height:18px;color:#ff7b7b;font-size:13px"></p>' +
        '<div class="actions" style="justify-content:center"><button class="btn" data-no>Thôi</button></div></div>';
      document.body.appendChild(o);
      const done = (v) => { o.remove(); resolve(v); };
      o.querySelector("[data-no]").onclick = () => done(null);
      const go = () => {
        try {
          google.accounts.id.initialize({ client_id: window.KBS_GOOGLE_CLIENT_ID, callback: (r) => { if (r && r.credential) { store.sset("kbs-gtok", r.credential); done(r.credential); } }, ux_mode: "popup" });
          const box = o.querySelector("[data-g]"); box.textContent = "";
          google.accounts.id.renderButton(box, { theme: "filled_black", size: "large", text: "signin_with", shape: "pill", locale: "vi" });
        } catch (e) { o.querySelector("[data-err]").textContent = "Không mở được đăng nhập Google. Thử mở bằng Chrome hoặc Safari."; }
      };
      if (window.google && google.accounts && google.accounts.id) go();
      else { const sc = document.createElement("script"); sc.src = "https://accounts.google.com/gsi/client"; sc.onload = go; sc.onerror = () => (o.querySelector("[data-err]").textContent = "Không tải được đăng nhập Google, kiểm tra mạng rồi thử lại."); document.head.appendChild(sc); }
    });
  }
  // vụ giới hạn số phòng (Hoa Sứ): tạo phòng phải nhập mật khẩu; mỗi mật khẩu ứng với một mã phòng cố định (tính từ mật khẩu),
  // nên phòng đang mở thì mật khẩu đó không mở thêm được phòng nào. Người được mời vào bằng mã phòng như thường, không cần mật khẩu.
  // until: từ mốc này tự bỏ mật khẩu (chơi tự do). Chỉ lưu dạng băm PBKDF2; đổi mật khẩu thì tính lại bằng tools/room-pass.js.
  const ROOM_LOCK = {
    "hoa-su": { until: Date.parse("2026-12-06T00:00:00+07:00"), salt: "p0uyfhLdqx5qzgVNl2q7Dg==", iter: 150000, rooms: ["ff54071bf372635dd155866109341f4c", "84362b024cc62f67927ce8a646182501"] },
  };
  async function roomFromPass(L, pass) {
    const enc = new TextEncoder(), b64 = (x) => Uint8Array.from(atob(x), (ch) => ch.charCodeAt(0));
    const base = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveBits"]);
    const k = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", salt: b64(L.salt), iterations: L.iter, hash: "SHA-256" }, base, 256));
    const n = L.rooms.indexOf(Array.from(k.slice(0, 16)).map((x) => x.toString(16).padStart(2, "0")).join(""));
    if (n < 0) return null;
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    return { n: n + 1, code: Array.from(k.slice(16, 21)).map((x) => A[x % 32]).join("") };
  }
  function askRoomPass(name) {
    const L = ROOM_LOCK[CASE.id];
    const o = document.createElement("div"); o.className = "overlay"; o.style.zIndex = 9999;
    o.innerHTML = '<div class="panel" style="padding:22px;max-width:420px;text-align:center"><p style="font-size:16px;margin-top:0">🔑 Tạo phòng <b></b> cần mật khẩu phòng.</p>' +
      '<p class="muted" style="font-size:13px;margin-top:0">Chỉ người tạo phòng cần mật khẩu. Bạn bè vào bằng mã phòng hoặc link mời như thường.</p>' +
      '<input type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Mật khẩu phòng" style="width:100%;font-size:18px;padding:10px;text-align:center;text-transform:uppercase">' +
      '<p class="muted" data-err style="min-height:20px;margin:8px 0;color:#ff7b7b"></p><div class="actions" style="justify-content:center"><button class="btn" data-no>Thôi</button><button class="btn primary" data-yes>Tạo phòng</button></div></div>';
    o.querySelector("b").textContent = CASE.title;
    const inp = o.querySelector("input"), err = o.querySelector("[data-err]");
    const go = async () => {
      const pass = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!pass) { inp.focus(); return; }
      err.textContent = "Đang kiểm tra…";
      let r = null; try { r = await roomFromPass(L, pass); } catch (e) { err.textContent = "Trình duyệt này không kiểm tra được mật khẩu."; return; }
      if (!r) { err.textContent = "Sai mật khẩu."; inp.select(); return; }
      o.remove(); toast("Mở phòng số " + r.n + "…");
      startHost(r.code, name, null, r.n);
    };
    o.querySelector("[data-yes]").onclick = go;
    inp.onkeydown = (e) => { if (e.key === "Enter") go(); };
    o.querySelector("[data-no]").onclick = () => o.remove();
    document.body.appendChild(o); setTimeout(() => inp.focus(), 50);
  }
  $("#joinBtn").onclick = () => {
    const name = needName(); if (!name) return;
    const code = $("#codeIn").value.trim().toUpperCase();
    if (code.length < 4) { $("#homeErr").textContent = "Nhập mã phòng gồm 5 ký tự."; return; }
    unlock(); startClient(code, name, WATCH);
  };
  $("#codeIn").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#joinBtn").click(); });

  // ================= MÁY CHỦ (người tạo phòng) =================
  function startHost(code, name, savedState, fixedRoom) {
    if (SERVER) { startClient(code, name, null, true); return; }
    const vr = savedState ? (savedState.variant || "") : (homeVariant || "");
    setVariant(vr || code);
    const state = savedState || KbsEngine.createState(code, CASE.id, PID, name, CASE.__variant || "");
    if (savedState) PID = savedState.hostPid, savePid();
    engine = new KbsEngine.Engine(CASE, state);
    store.sset("kbs-hostroom", code);
    engine.setOnline(PID, true);
    Object.keys(state.players).forEach((pid) => { state.players[pid].voice = false; if (pid !== PID) state.players[pid].online = false; });
    Object.values(state.watchers || {}).forEach((w) => { w.voice = false; if (w.pid !== PID) w.online = false; }); // chủ phòng đang xem vẫn là chính mình, không được coi là rớt
    enterRoom(code);
    setStatus("connecting");
    host = new KbsNet.Host(code, {
      onOpen() { setStatus("online"); hostSync(); },
      onError(kind) {
        if (kind === "code-taken") {
          if (fixedRoom) { // phòng có mật khẩu: mã cố định đang có người giữ, nghĩa là phòng này đang được chơi
            const noop = () => {}; host.h = { onOpen: noop, onError: noop, onHello: noop, onLeave: noop, onMessage: noop };
            try { host.close(); } catch (e) {} clearInterval(hostTimer); clearInterval(hostingBeat); store.del("kbs-hosting"); store.del("kbs-host-" + code); store.del("kbs-host-last");
            try { sessionStorage.removeItem("kbs-hostroom"); } catch (e) {} engine = null;
            store.sset("kbs-rejected", "Phòng số " + fixedRoom + " đang có người chơi. Chờ ván đó xong (chủ phòng tắt trang) hoặc dùng mật khẩu của phòng còn lại.");
            const u = new URL(location.href); u.searchParams.delete("room"); location.href = u.toString(); return;
          }
          if (savedState) { setStatus("bad"); toast("Mã phòng cũ vẫn đang bị giữ, thử lại sau ít giây…"); setTimeout(() => host.open(), 5000); return; }
          host.close(); const nc = KbsNet.randomCode(); state.code = nc; startHost(nc, name, state); return;
        }
        setStatus("bad"); toast("Mất kết nối tới dịch vụ kết nối, đang thử lại…");
      },
      onHello(pid, pname, conn, hello) {
        delete lastView[pid]; if (!engine) return;
        if (hello && hello.watch) {
          sha256(hello.watch).then((h) => {
            const r = h === WATCH_HASH ? engine.watchJoin(pid, pname) : { ok: false, err: "Mã người xem không đúng." };
            if (!r.ok) { host.reject(conn, r.err); return; }
            hostSync();
            const ph = engine.phaseDef(); if (ph) host.send(pid, { t: "fx", fx: { kind: "ambience", name: ph.ambience } });
          }).catch(() => host.reject(conn, "Trình duyệt của chủ phòng không kiểm tra được mã người xem."));
          return;
        }
        // ván đã chạy mà máy lạ vào với đúng tên một người đang rớt mạng (vd. mở link bằng trình duyệt khác): trả lại ghế cũ
        if (engine.s.phase >= 0 && !engine.s.players[pid] && !engine.isWatcher(pid)) {
          const norm = (x) => String(x || "").trim().toLowerCase();
          const old = engine.s.order.find((q) => q !== engine.s.hostPid && engine.s.players[q] && norm(engine.s.players[q].name) === norm(pname) && !(engine.s.banned || {})[q]);
          if (old && (!engine.s.players[old].online || host.idle(old) > 12000)) { try { conn.send({ t: "adopt", pid: old }); } catch (e) {} return; }
          if (old) { host.reject(conn, "Tên này đang có người dùng trong ván. Nếu đó là bạn trên máy khác, hãy tắt trang ở máy cũ rồi vào lại sau 15 giây."); return; }
        }
        const r = engine.join(pid, pname);
        if (!r.ok) { host.reject(conn, r.err + (engine.s.phase >= 0 ? " Nếu bạn là người chơi bị rớt, hãy nhập đúng tên cũ." : "")); return; }
        hostSync();
        // người vào lại giữa chừng: phát lại âm nền của vòng hiện tại
        const ph = engine.phaseDef(); if (ph) host.send(pid, { t: "fx", fx: { kind: "ambience", name: ph.ambience } });
      },
      onLeave(pid) { delete lastView[pid]; if (!engine) return; engine.setOnline(pid, false); hostSync(); },
      onMessage(pid, msg) { if (msg) delete msg.admin; hostAction(pid, msg); },
    });
    clearInterval(hostTimer);
    let aloneSince = Date.now();
    hostTimer = setInterval(() => {
      if (!engine) return;
      if (engine.tick()) hostSync();
      // phòng chờ không có ai khác suốt 15 phút: tự đóng cho đỡ rác danh sách
      const st = engine.s, others = st.order.filter((x) => x !== PID && st.players[x].online).length + Object.values(st.watchers || {}).filter((w) => w.pid !== PID && w.online && !w.secret).length;
      if (st.phase >= 0 || others) aloneSince = Date.now();
      else if (Date.now() - aloneSince > 15 * 60e3) closeRoomByAdmin("Phòng " + st.code + " đã tự đóng vì để trống quá 15 phút.");
    }, 1000);
    // mỗi máy chỉ làm chủ 1 phòng một lúc
    clearInterval(hostingBeat);
    const beat = () => store.set("kbs-hosting", { code, at: Date.now(), tab: TAB });
    beat(); hostingBeat = setInterval(beat, 5000);
    startBossLink();
    window.addEventListener("beforeunload", (e) => { if (engine && engine.s.phase >= 0 && !(engine.phaseDef() || {}).final) { e.preventDefault(); e.returnValue = ""; } });
  }
  function resumeHost(code) {
    const st = store.get("kbs-host-" + code, null); if (!st) return;
    startHost(code, (st.players[st.hostPid] || (st.watchers || {})[st.hostPid] || {}).name || "Chủ phòng", st);
    toast("Đã khôi phục phòng " + code + ". Người chơi sẽ tự kết nối lại.");
  }

  function hostAction(pid, msg) {
    const isHost = engine.isBoss(pid); // chủ phòng hoặc quản lý
    if (engine.isWatcher(pid) && msg.t !== "voice" && msg.t !== "leave" && !(isHost && ["start", "allowMissing", "lock", "shuffle", "pause", "add", "next", "kick", "muteP", "announce", "toWatch", "toPlay", "done", "chat", "voice"].includes(msg.t))) return; // người xem chỉ xem; riêng chủ phòng vẫn điều khiển ván
    switch (msg.t) {
      case "leave": { // người chơi tự bấm Rời phòng (chủ phòng rời thì đóng cả phòng, xử lý ở máy chủ)
        if (pid === engine.s.hostPid) return;
        const w = engine.isWatcher(pid) && engine.s.watchers[pid], p = engine.s.players[pid];
        if (w) { delete engine.s.watchers[pid]; if (!w.secret) engine.log(w.name + " đã rời phòng."); }
        else if (p) {
          if (engine.s.phase < 0) { delete engine.s.players[pid]; engine.s.order = engine.s.order.filter((x) => x !== pid); }
          else engine.setOnline(pid, false); // giữa ván: giữ ghế (vai, thẻ) để ván vẫn chạy
          engine.log(p.name + " đã rời phòng.");
        }
        delete lastView[pid];
      } break;
      case "toWatch": if (isHost) engine.makeWatcher(msg.pid); break;
      case "toPlay": if (isHost) { const r = engine.makePlayer(msg.pid); if (r.err) engine.emit({ to: pid, kind: "toast", text: r.err }); } break;
      case "pick": engine.pick(pid, msg.charId); break;
      case "shuffle": if (isHost) engine.shuffleSeats(); break;
      case "allowMissing": if (isHost) { engine.s.allowMissing = !!msg.on; if (engine.isAdmin(pid) || msg.admin) engine.s.adminMissing = !!msg.on; } break;
      case "start": if (isHost) { const r = engine.start(Number(msg.pace) || 1); if (!r.ok) engine.emit({ to: pid, kind: "toast", text: r.why }); } break;
      case "ready": engine.setReady(pid, msg.on); break;
      case "search": engine.search(pid, msg.loc); break;
      case "reveal": engine.revealCard(pid, msg.id); break;
      case "give": engine.giveCard(pid, msg.id, msg.to); break;
      case "chat": engine.chat(pid, msg.text, msg.to); break;
      case "vote": engine.vote(pid, msg.ballot || {}); break;
      case "hint": engine.requestHint(pid); break;
      case "voice": engine.setVoice(pid, msg.on, msg.muted); break;
      case "done": engine.doneSpeaking(pid); break;
      case "pause": if (isHost) engine.pause(!!msg.on); break;
      case "add": if (isHost) engine.addTime(5); break;
      case "next": if (isHost) engine.next(); break;
      case "muteP": if (isHost && engine.s.players[msg.pid]) { engine.s.players[msg.pid].muted = true; engine.emit({ to: msg.pid, kind: "forceMute" }); } break;
      case "announce": if (isHost && msg.text) { const t = String(msg.text).slice(0, 300); engine.log("📢 Quản lý: " + t, { kind: "phase" }); engine.emit({ kind: "toast", text: "📢 " + t }); engine.emit({ kind: "sfx", name: "message" }); } break;
      case "kick": if (isHost && msg.pid !== pid && msg.pid !== engine.s.hostPid && engine.s.players[msg.pid] && (engine.s.phase < 0 || engine.isAdmin(pid) || pid === engine.s.hostPid && msg.admin)) {
        const nm = engine.s.players[msg.pid].name;
        if (engine.s.phase < 0) { delete engine.s.players[msg.pid]; engine.s.order = engine.s.order.filter((x) => x !== msg.pid); }
        else engine.setOnline(msg.pid, false); // giữa ván: giữ ghế (vai, thẻ) nhưng không cho máy đó vào lại
        (engine.s.banned = engine.s.banned || {})[msg.pid] = 1; // không cho vào lại bằng máy đó
        host.reject(host.conns ? host.conns[msg.pid] || { pid: msg.pid } : { pid: msg.pid }, "Chủ phòng đã mời bạn ra khỏi phòng này.");
        engine.log(nm + " đã bị mời ra khỏi phòng.");
      } break;
      case "lock": if (isHost) { engine.s.locked = !!msg.on; engine.log(msg.on ? "Chủ phòng đã khóa phòng: không nhận thêm người." : "Chủ phòng đã mở lại phòng."); } break;
      default: return;
    }
    hostSync();
  }
  function hostSync() {
    if (!engine) return;
    const fx = engine.takeFx();
    const pids = engine.s.order.concat(engine.watcherIds());
    fx.forEach((f) => {
      const targets = f.to ? [f.to] : pids;
      targets.forEach((p) => { if (p === f.except) return; deliver(p, { t: "fx", fx: f }); });
    });
    pids.forEach((p) => deliver(p, { t: "view", view: engine.viewFor(p) }));
    store.set("kbs-host-" + engine.s.code, engine.s);
    store.set("kbs-host-last", { code: engine.s.code, at: Date.now() });
    bossReport();
  }
  // ---------- Báo phòng về trang quản lý tổng (nếu quản lý đang mở trang đó) ----------
  // Máy chủ phòng tự gọi tới trang quản lý; chỉ làm theo lệnh sau khi trang đó đưa đúng mã quản lý.
  let boss = { conn: null, authed: false, timer: null, sentAt: 0, last: "" };
  function startBossLink() {
    if (KbsNet.mode !== "p2p" || boss.timer) return;
    const tryLink = () => {
      if (!host || !host.peer || !host.peer.open || host.peer.disconnected) return;
      if (boss.conn && boss.conn.open) return;
      try {
        const c = host.peer.connect(KbsNet.ADMIN_ID, { reliable: true, serialization: "json" });
        boss.conn = c; boss.authed = false; boss.last = "";
        c.on("data", (m) => {
          if (!m || typeof m !== "object") return;
          if (m.t === "auth") { sha256(String(m.key || "")).then((h) => { if (h === WATCH_HASH && boss.conn === c) { boss.authed = true; bossReport(true); } }); return; }
          if (!boss.authed || boss.conn !== c || m.t !== "cmd" || !engine) return;
          const cmd = Object.assign({}, m.cmd || {}, { admin: true });
          if (cmd.t === "close") { closeRoomByAdmin(); return; }
          if (["pause", "add", "next", "kick", "muteP", "announce", "lock", "allowMissing"].includes(cmd.t)) hostAction(engine.s.hostPid, Object.assign({}, cmd, { admin: true }));
        });
        c.on("close", () => { if (boss.conn === c) boss.conn = null; });
        c.on("error", () => {});
      } catch (e) {}
    };
    boss.timer = setInterval(tryLink, 15000); setTimeout(tryLink, 2000);
  }
  // quản lý đóng phòng: mời mọi người ra, xóa phòng khỏi máy này, về trang chủ
  function closeRoomByAdmin(reason, self) {
    if (!engine) return;
    const code = engine.s.code, text = reason || "Quản lý đã đóng phòng " + code + ".";
    clearInterval(hostingBeat); store.del("kbs-hosting");
    if (host.conns) Object.keys(host.conns).forEach((pid) => host.reject(host.conns[pid], text));
    else engine.s.order.concat(engine.watcherIds()).forEach((pid) => { if (pid !== PID) host.reject({ pid }, text); });
    try { boss.conn && boss.conn.send({ t: "closed", code }); } catch (e) {}
    clearInterval(hostTimer); clearInterval(boss.timer);
    store.del("kbs-host-" + code); store.del("kbs-host-last");
    try { sessionStorage.removeItem("kbs-hostroom"); } catch (e) {}
    if (self) forgetRoom(); else store.sset("kbs-rejected", text);
    const noop = () => {}; host.h = { onOpen: noop, onError: noop, onHello: noop, onLeave: noop, onMessage: noop };
    engine = null;
    setTimeout(() => { try { host.close(); } catch (e) {} location.href = location.pathname + (Q.get("signal") ? "?signal=" + Q.get("signal") + "&dev=1" : ""); }, 1200);
  }
  // bấm Rời phòng: quên phòng trên tab này để không tự nối lại. Định danh vẫn giữ: nhập lại mã phòng là về đúng vai cũ.
  function forgetRoom() {
    try { ["kbs-room", "kbs-hostroom"].forEach((k) => sessionStorage.removeItem(k)); } catch (e) {}
    store.del("kbs-lastroom");
  }
  function goHome() { const u = new URL(location.href); u.searchParams.delete("room"); location.href = u.toString(); }
  // người nhận quyền chủ phòng: ưu tiên người chơi đang kết nối, rồi người xem thường (không chọn quản lý bí mật)
  function pickHeir() {
    const s = engine.s, live = (pid) => pid !== PID && host.idle(pid) < 12000;
    return s.order.find((pid) => s.players[pid].online && live(pid)) || Object.values(s.watchers || {}).map((w) => w).filter((w) => !w.secret && w.online && live(w.pid)).map((w) => w.pid)[0] || null;
  }
  // chủ phòng rời: gửi toàn bộ ván cho người mới, người đó tải lại trang và làm máy chủ với đúng mã phòng cũ; mọi người tự nối lại
  function handOver(heir) {
    const s = engine.s, me = s.players[PID] || (s.watchers || {})[PID], heirName = (s.players[heir] || s.watchers[heir]).name;
    if (s.players[PID]) { if (s.phase < 0) { delete s.players[PID]; s.order = s.order.filter((x) => x !== PID); } else s.players[PID].online = false; }
    else if (s.watchers && s.watchers[PID]) delete s.watchers[PID];
    engine.log("Chủ phòng " + (me ? me.name : "") + " đã rời. " + heirName + " làm chủ phòng.", { kind: "phase" });
    engine.emit({ kind: "toast", text: "Chủ phòng đã rời. " + heirName + " làm chủ phòng, đang nối lại…" });
    hostSync();
    s.hostPid = heir;
    host.send(heir, { t: "becomeHost", state: JSON.parse(JSON.stringify(s)) });
    const code = s.code;
    clearInterval(hostTimer); clearInterval(hostingBeat); clearInterval(boss.timer); store.del("kbs-hosting");
    store.del("kbs-host-" + code); store.del("kbs-host-last"); forgetRoom();
    const noop = () => {}; host.h = { onOpen: noop, onError: noop, onHello: noop, onLeave: noop, onMessage: noop };
    engine = null;
    setTimeout(() => { try { host.close(); } catch (e) {} goHome(); }, 1500);
  }
  async function leaveRoom() {
    const v = ui.view, playing = !!(v && v.phase >= 0 && !(CASE.phases[v.phase] || {}).final);
    if (engine) {
      const heir = pickHeir(), hn = heir && (engine.s.players[heir] || engine.s.watchers[heir]).name;
      if (!(await ask(heir ? "Bạn là chủ phòng. Rời đi thì " + hn + " sẽ làm chủ phòng, mọi người vẫn ở lại" + (playing ? " và ván vẫn tiếp tục" : "") + ". Vẫn rời?" : "Phòng không còn ai khác, rời đi sẽ đóng phòng. Vẫn rời?"))) return;
      if (!engine) return;
      const h2 = pickHeir();
      if (h2) { toast("Đang chuyển quyền chủ phòng…"); handOver(h2); }
      else { closeRoomByAdmin("Chủ phòng đã rời, phòng " + engine.s.code + " đã đóng.", true); toast("Đang đóng phòng…"); }
      return;
    }
    if (SERVER && isHostMe() && !(await ask("Bạn là chủ phòng. Rời đi thì quyền chủ phòng chuyển cho người khác" + (playing ? ", ván vẫn tiếp tục" : "") + " (không còn ai thì phòng đóng). Vẫn rời?"))) return;
    else if (!(SERVER && isHostMe()) && !(await ask(playing && !(v && v.watch) ? "Rời phòng giữa ván? Vai của bạn vẫn được giữ: muốn vào lại thì nhập mã phòng " + v.code + " ở trang chủ." : "Rời phòng và về trang chủ?"))) return;
    try { client && client.send({ t: "leave" }); } catch (e) {}
    forgetRoom();
    setTimeout(() => { try { client && client.close(); } catch (e) {} goHome(); }, 400);
  }
  $("#leaveBtn").onclick = leaveRoom;
  function bossReport(force) {
    const c = boss.conn; if (!engine || !c || !c.open || !boss.authed) return;
    if (!force && Date.now() - boss.sentAt < 2000) { clearTimeout(boss.later); boss.later = setTimeout(() => bossReport(true), 2100); return; }
    const s = engine.s, ph = engine.phaseDef();
    const info = {
      ver: 2, code: s.code, title: CASE.title, phase: s.phase, phaseName: ph ? ph.name : "Phòng chờ", total: CASE.phases.length,
      remaining: engine.remaining(), paused: !!s.paused, locked: !!s.locked, final: !!(ph && ph.final), missingOk: !!(s.allowMissing && s.adminMissing),
      players: s.order.map((pid) => { const p = s.players[pid], ch = p.charId && CASE.characters.find((x) => x.id === p.charId); return { pid, name: p.name, char: ch ? ch.name : "", online: !!p.online, voice: !!p.voice, muted: !!p.muted, host: pid === s.hostPid }; }),
      watchers: Object.values(s.watchers || {}).map((w) => ({ pid: w.pid, name: w.name, online: !!w.online, admin: !!w.secret, host: w.pid === s.hostPid })),
    };
    const j = JSON.stringify(info); if (!force && j === boss.last) return;
    boss.last = j; boss.sentAt = Date.now();
    try { c.send({ t: "room", info }); } catch (e) {}
  }
  // chỉ gửi lại góc nhìn khi có thay đổi, đỡ nghẽn mạng máy chủ phòng khi đông người
  const lastView = {};
  function deliver(pid, msg) {
    if (pid === PID) { onMessage(msg); return; }
    if (!host) return;
    if (msg.t === "view") { const j = JSON.stringify(msg.view); if (lastView[pid] === j) return; lastView[pid] = j; }
    host.send(pid, msg);
  }

  // ================= NGƯỜI CHƠI =================
  function startClient(code, name, watch, create) {
    store.sset("kbs-room", code);
    enterRoom(code);
    if (watch) document.body.classList.add("watching");
    client = new KbsNet.Client(code, PID, name, {
      watch: watch || undefined,
      create: create ? CASE : null,
      auth: create ? AUTH : null,
      vip: store.sget("kbs-vip-" + code) || null,
      onNeedSitePass(text) { try { localStorage.removeItem("kbs-site-token"); } catch (e) {} try { client.close(); } catch (e) {} client = null; forgetRoom(); $("#room").hidden = true; $("#home").hidden = false; showSiteGate("ask", text); },
      onNeedVip(text) { try { client.close(); } catch (e) {} client = null; askVip(code, text, () => startClient(code, name, watch, create), () => { forgetRoom(); goHome(); }); },
      onNeedLogin(text) { store.del("kbs-gtok"); try { sessionStorage.removeItem("kbs-gtok"); } catch (e) {} try { client.close(); } catch (e) {} forgetRoom(); store.sset("kbs-rejected", text + " Bấm Tạo phòng lần nữa để đăng nhập."); goHome(); },
      onTaken() { try { client.close(); } catch (e) {} startClient(KbsNet.randomCode(), name, null, true); }, // mã ngẫu nhiên trùng phòng khác: lấy mã mới
      onStatus(s) {
        setStatus(s === "online" ? "online" : s === "connecting" ? "connecting" : "bad");
        if (s === "missing") toast(ui.view ? "Máy chủ phòng " + code + " đã tắt hoặc rớt mạng. Chờ chủ phòng mở lại web và bấm \"Tiếp tục làm chủ phòng\", trang này sẽ tự nối lại." : "Không tìm thấy phòng " + code + ". Kiểm tra lại mã, hoặc chủ phòng chưa mở trang.");
        if (s === "lost") toast(SERVER ? "Mất kết nối với máy chủ, đang nối lại…" : "Mất kết nối với chủ phòng, đang nối lại…");
      },
      onMessage,
    });
  }
  function send(msg) {
    if (engine) { hostAction(PID, msg); return; }
    if (!client || !client.send(msg)) toast("Đang nối lại" + (SERVER ? "" : " với chủ phòng") + ", thao tác sẽ được gửi ngay khi nối xong.");
  }

  function onMessage(msg) {
    if (!msg) return;
    if (msg.t === "view" && msg.view && msg.view.caseId && msg.view.caseId !== CASE.id && (window.KBS_CASES[msg.view.caseId] || LOCKED[msg.view.caseId])) {
      store.set("kbs-case", msg.view.caseId);
      const u = new URL(location.href); u.searchParams.set("vu", msg.view.caseId); u.searchParams.set("room", msg.view.code); location.replace(u.toString()); return;
    }
    if (msg.t === "view" && msg.view && msg.view.code) setVariant(msg.view.variant || msg.view.code);
    if (msg.t === "view") { ui.view = msg.view; ui.receivedAt = Date.now(); render(); }
    else if (msg.t === "fx") handleFx(msg.fx);
    else if (msg.t === "becomeHost" && client && msg.state && msg.state.hostPid === PID) {
      const st = msg.state; store.set("kbs-host-" + st.code, st); store.sset("kbs-hostroom", st.code);
      toast("Bạn đã được giao quyền chủ phòng. Giữ trang này mở suốt ván nhé."); try { client.close(); } catch (e) {} client = null;
      setTimeout(() => location.reload(), 800);
    }
    else if (msg.t === "adopt" && client && msg.pid) { PID = client.pid = String(msg.pid); savePid(); toast("Đã nhận lại vai cũ của bạn, đang vào lại…"); try { client.conn.close(); } catch (e) {} }
    else if (msg.t === "rejected") { toast(msg.text); store.sset("kbs-rejected", msg.text); setTimeout(() => location.href = location.pathname + location.search.replace(/([?&])room=[^&]*/, "$1"), 2500); }
  }

  function handleFx(f) {
    if (f.kind === "narrate") { ui.lastNarrKey = f.key; playNarration(f.key); }
    else if (f.kind === "ambience") { KbsAudio.setAmbience(f.name); setRain(f.name); }
    else if (f.kind === "say") { if (f.sfx) KbsAudio.play(f.sfx); subtitle(f.text); KbsAudio.speak(f.text, f).then(() => subtitle(null)); }
    else if (f.kind === "sfx") KbsAudio.play(f.name);
    else if (f.kind === "toast") toast(f.text);
    else if (f.kind === "forceMute") { if (!KbsVoice.muted) KbsVoice.setMic(false); toast("Quản lý đã tắt mic của bạn. Bấm 🎙 để bật lại khi cần."); }
    else if (f.kind === "found") { KbsAudio.play("paper"); ui.newCards.add(f.card); showFound(f.card, f.given); }
  }

  function playNarration(key) {
    const lines = CASE.narration[key] || [];
    const after = key === "reveal" ? () => playEpilogue() : null;
    KbsAudio.narrate(lines, (line) => {
      if (!line) { subtitle(null); document.body.classList.remove("candle"); if (after) after(); return; }
      if (line.say) { subtitle(line.say, line.voice === "old"); markNarr(key, line.say); }
    });
  }
  // Khung chữ lời dẫn chuyện của vòng hiện tại: ai không có tai nghe vẫn tự đọc được
  function narrBox(ph) {
    if (!ph || !ph.narrate) return "";
    const lines = (CASE.narration[ph.narrate] || []).filter((l) => l.say);
    if (!lines.length) return "";
    const open = ui.narrOpen[ph.key] !== false;
    return '<details class="narr" data-narr="' + esc(ph.key) + '"' + (open ? " open" : "") + '><summary>📜 Lời dẫn chuyện <span class="dim">(' + esc(ph.name) + ')</span></summary><div class="narr-body">' +
      lines.map((l) => '<p class="narr-line' + (l.voice === "old" ? " old" : "") + (ui.narrSay === l.say ? " speaking" : "") + '">' + esc(l.say) + "</p>").join("") + "</div></details>";
  }
  function markNarr(key, say) {
    ui.narrSay = say;
    document.querySelectorAll(".narr-line").forEach((el) => el.classList.toggle("speaking", el.textContent === say));
  }
  $("#content").addEventListener("toggle", (e) => { const d = e.target; if (d.dataset && d.dataset.narr) ui.narrOpen[d.dataset.narr] = d.open; }, true);
  function playEpilogue() {
    const lines = CASE.solution.epilogue.map((e, i) => ({ say: e.say, idx: i, audio: e.audio, mood: e.mood }));
    KbsAudio.narrate(lines, (line) => {
      ui.epilogueIdx = line ? line.idx : -1;
      document.querySelectorAll(".epi").forEach((el, i) => el.classList.toggle("speaking", i === ui.epilogueIdx));
      subtitle(line ? line.say : null);
    });
  }

  // ================= HIỂN THỊ PHÒNG =================
  function enterRoom(code) {
    setVariant((engine && engine.s && engine.s.variant) || code); // phòng VIP / Phần 2 có bản riêng (hung thủ khác)
    $("#home").hidden = true; $("#room").hidden = false;
    $("#caseTitleSmall").textContent = CASE.title;
    $("#caseBrand").textContent = CASE.brand || CASE.title.split(" ").slice(-2).join(" ");
    $("#codePill").textContent = code;
    if (KbsNet.mode !== "room") { const url = new URL(location.href); url.searchParams.set("room", code); history.replaceState(null, "", url.toString()); }
    else store.set("kbs-lastroom", code);
    $("#codePill").onclick = () => copyText(inviteLink(), KbsNet.mode === "room" ? "Đã chép mã phòng. Gửi bạn bè cùng đường link trang này." : "Đã chép đường link mời. Gửi cho bạn bè nhé.");
    KbsAudio.setAmbience("storm"); setRain("storm");
  }
  function inviteLink() { if (KbsNet.mode === "room") return ui.view ? ui.view.code : $("#codePill").textContent; const u = new URL(location.href); u.searchParams.set("room", ui.view ? ui.view.code : $("#codePill").textContent); return u.toString(); }
  function copyText(t, msg) {
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast(msg), () => toast(t));
  }
  function setStatus(s) { const d = $("#netDot"); d.className = "net-dot " + (s === "online" ? "online" : s === "bad" ? "bad" : ""); d.title = s === "online" ? "Đã kết nối" : s === "bad" ? "Mất kết nối" : "Đang kết nối"; }

  function avatar(charId, small) {
    const c = charOf(charId);
    const ini = c ? c.short.split(" ").pop()[0] : "?";
    const pic = c && img("char-" + c.id);
    if (pic) return '<span class="avatar pic" style="background-image:url(' + pic + ");border-color:" + c.color + (small ? ";width:28px;height:28px" : "") + '"></span>';
    return '<span class="avatar" style="background:' + (c ? c.color : "#555") + (small ? ";width:28px;height:28px;font-size:12px" : "") + '">' + esc(ini) + "</span>";
  }
  const isHostMe = () => ui.view && ui.view.hostPid === PID; // máy này là máy chủ phòng
  const isBoss = () => ui.view && (ui.view.hostPid === PID || !!ui.view.admin); // chủ phòng hoặc quản lý: được điều khiển ván
  const me = () => (ui.view && ui.view.me) || {};
  const playerByPid = (pid) => ui.view.players.find((p) => p.pid === pid);
  const watching = () => !!(ui.view && ui.view.watch);
  const hostWatcher = (pid) => ((ui.view && ui.view.watchers) || []).find((w) => w.pid === pid && (w.host || w.admin));
  const labelPid = (pid) => { const p = playerByPid(pid); if (!p) { const w = hostWatcher(pid); return w ? (w.admin ? "Quản lý" : w.name + " (chủ phòng)") : "Quản lý"; } const c = charOf(p.charId); return c ? c.short : p.name; };

  function render() {
    const v = ui.view; if (!v) return;
    document.body.classList.toggle("watching", !!v.watch && !isBoss()); // chủ phòng đang xem vẫn chat, nói, nghe được
    const ph = v.phase >= 0 ? CASE.phases[v.phase] : null;
    if (v.code && $("#codePill").textContent !== v.code) $("#codePill").textContent = v.code;
    // tiêu đề vòng
    $("#phaseName").textContent = ph ? ph.name : "Phòng chờ";
    $("#phaseScene").textContent = ph ? ph.scene : "Chọn nhân vật, chờ đủ người";
    $("#steps").innerHTML = CASE.phases.map((p, i) => '<i class="' + (i < v.phase ? "done" : i === v.phase ? "cur" : "") + '" title="' + esc(p.name) + '"></i>').join("");
    $("#hostCtl").hidden = !(isBoss() && v.phase >= 0 && !(ph && ph.final));
    $("#pauseBtn").textContent = v.paused ? "▶" : "⏸";

    // đổi vòng: chuyển tab phù hợp
    if (ui.lastPhase !== v.phase) {
      const prev = ui.lastPhase; ui.lastPhase = v.phase;
      // tải trước giọng dẫn của vòng này và vòng sau để lúc đọc không bị ngắt quãng
      [v.phase, v.phase + 1].forEach((i) => { const p = CASE.phases[i]; if (p && p.narrate) KbsAudio.preload((CASE.narration[p.narrate] || []).map((l) => l.audio)); });
      if (ph) {
        ui.tab = ph.vote ? "vote" : ph.final ? "result" : ph.search ? "search" : ph.key === "intro" ? "story" : ph.showScript ? "script" : (prev === null ? "script" : ui.tab === "search" ? "clues" : ui.tab);
        if (prev !== null && prev !== undefined) { KbsAudio.play("whoosh"); window.scrollTo({ top: 0, behavior: "smooth" }); }
      } else ui.tab = "lobby";
      if (ph && ph.key === "intro" && prev !== null) document.body.classList.add("candle");
    }
    renderTabs(v, ph);
    renderContent(v, ph);
    renderPlayers(v);
    renderVoice(v);
    renderChat(v);
    renderSpot(v);
  }

  function renderTabs(v, ph) {
    const tabs = [];
    if (!ph) tabs.push(["lobby", "Chọn nhân vật"]);
    const W = v.watch;
    if (ph) tabs.push(["script", W ? "Kịch bản các vai" : "Kịch bản của tôi"]);
    if (ph) tabs.push(["clues", W ? "Toàn bộ manh mối" : "Bảng manh mối", W ? new Set(v.myCards.concat(v.publicCards.map((p) => p.id))).size : v.myCards.length + v.publicCards.length]);
    if (ph && ph.search && !W) tabs.push(["search", "Lục soát", v.search ? v.search.left : 0]);
    if (ph && ph.vote) tabs.push(["vote", "Bỏ phiếu"]);
    if (ph && ph.final) tabs.push(["result", "Kết quả"]);
    tabs.push(["story", "Bối cảnh"]);
    if (ph) tabs.push(["notes", "Sổ tay"]);
    if (!tabs.some((t) => t[0] === ui.tab)) ui.tab = tabs[0][0];
    $("#tabs").innerHTML = tabs.map((t) => '<button data-tab="' + t[0] + '" class="' + (t[0] === ui.tab ? "on" : "") + '">' + esc(t[1]) + (t[2] ? '<span class="badge">' + t[2] + "</span>" : "") + "</button>").join("");
  }
  $("#tabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; ui.tab = b.dataset.tab; render(); });

  function renderContent(v, ph) {
    const el = $("#content");
    // Sổ tay: không vẽ lại khi đang gõ
    if (ui.tab === "notes") {
      if (lastContentKey === "notes") return;
      lastContentKey = "notes"; el._html = null;
      el.innerHTML = '<h2>Sổ tay</h2><p class="muted">Ghi chú riêng, chỉ lưu trên máy bạn.</p><textarea class="input notes" id="notesIn" placeholder="20:30 …&#10;22:30 …&#10;Ai nói dối điều gì?"></textarea><div class="timeline-hint">Mẹo: ghi mốc giờ của từng người vào một dòng, so lời khai với thẻ manh mối.</div>';
      const ta = $("#notesIn"); ta.value = store.get("kbs-notes-" + v.code, ""); ta.oninput = () => store.set("kbs-notes-" + v.code, ta.value);
      return;
    }
    if (ui.tab === "vote" && lastContentKey === "vote" && !v.myVote && !v.watch) return; // giữ lựa chọn đang điền
    if (ui.tab === "search" && v.watch) ui.tab = "clues";
    if (ui.tab === "clues" && !boardPref.list && !v.watch) {
      // bảng ghim: chỉ vẽ lại khi có thẻ mới hoặc đổi người giữ, để không giật khi đang kéo thẻ
      const key = "board:" + boardSig(v) + (ph ? ph.key : "");
      if (lastContentKey !== key) {
        lastContentKey = key; el._html = null;
        el.innerHTML = narrBox(ph) + (ph ? '<div class="help">' + esc(ph.help) + "</div>" : "") + boardHtml(v) + '<div id="boardReady"></div>';
        mountBoard(v);
      }
      const r = $("#boardReady"), rh = readyHtml(v, ph); if (r && r.dataset.sig !== rh) { r.innerHTML = rh; r.dataset.sig = rh; }
      return;
    }
    lastContentKey = ui.tab;
    const help = narrBox(ph) + (ph ? '<div class="help">' + esc(ph.help) + "</div>" : "");
    let html = "";
    if (ui.tab === "lobby") html = lobbyHtml(v);
    else if (ui.tab === "script") html = help + scriptHtml(v, ph);
    else if (ui.tab === "clues" && v.watch) html = help + watchCluesHtml(v);
    else if (ui.tab === "clues") html = help + '<div class="board-tools"><button class="btn small" data-act="boardView">📌 Xem dạng bảng ghim</button></div>' + cluesHtml(v);
    else if (ui.tab === "search") html = help + searchHtml(v);
    else if (ui.tab === "vote") html = help + voteHtml(v);
    else if (ui.tab === "result") html = narrBox(ph) + resultHtml(v);
    else if (ui.tab === "story") html = (ph && ph.key === "intro" ? help : narrBox(ph)) + storyHtml(v, ph);
    html += readyHtml(v, ph);
    if (el._html === html) return; // không đổi gì thì không vẽ lại: đỡ giật, ảnh không nháy, giữ nguyên chỗ đang đọc
    el._html = html; el.innerHTML = html;
  }

  function readyHtml(v, ph) {
    if (!ph || ph.final || ph.vote || v.watch) return "";
    const mine = (playerByPid(PID) || {}).ready;
    const seated = v.players.filter((p) => p.charId);
    const n = seated.filter((p) => p.ready).length;
    let s = '<div class="actions" style="margin-top:22px;border-top:1px solid var(--line);padding-top:14px">' +
      '<button class="btn ' + (mine ? "gold" : "") + '" data-act="ready">' + (mine ? "✓ Đã sẵn sàng" : "Sẵn sàng sang vòng sau") + "</button>" +
      '<span class="muted" style="font-size:13px">' + n + "/" + seated.length + " người sẵn sàng. Khi tất cả sẵn sàng hoặc hết giờ, quản trò sẽ chuyển vòng.</span>";
    if (v.hint && v.hint.given < v.hint.total) s += '<button class="btn small" data-act="hint">' + (v.hint.mine ? "Bỏ xin gợi ý" : "Xin gợi ý") + " (" + v.hint.votes + "/" + v.hint.need + ")</button>";
    return s + "</div>";
  }

  function lobbyHtml(v) {
    if (v.watch) {
      return (isBoss() ? hostPanel(v) : "") + "<h2>👁 Bạn đang xem phòng " + esc(v.code) + "</h2><p class='muted'>Bạn không nhận vai và không tính vào số người chơi. " + (v.me.secret ? "Bạn là quản lý: có toàn quyền như chủ phòng (qua vòng, tạm dừng, mời ra, tắt mic người chơi). Người chơi không thấy bạn trong danh sách, trừ lúc bạn bật mic." : isHostMe() ? "Bạn vẫn là chủ phòng: bắt đầu ván, chuyển vòng, tạm dừng như bình thường." : "Chủ phòng đã chuyển bạn thành người xem.") + " Khi ván bắt đầu, bạn sẽ đọc được kịch bản của mọi vai, thấy mọi thẻ ai đang giữ, mọi tin nhắn riêng và phiếu bầu của từng người.</p>" +
        '<div class="char-grid">' + CASE.characters.map((c) => { const h = v.players.find((p) => p.charId === c.id); return '<div class="char"><div class="row">' + avatar(c.id) + "<h3>" + esc(c.name) + '</h3></div><div class="role">' + esc(c.role) + '</div><div class="dim" style="font-size:13px">' + (h ? "Người chơi: " + esc(h.name) : "Chưa ai chọn") + "</div></div>"; }).join("") + "</div>";
    }
    const mine = me().charId;
    const chk = v.canStart || { ok: false };
    let s = "<h2>Chọn nhân vật</h2><p class='muted'>Vụ án cần " + CASE.players + " người, phòng chứa tối đa " + (CASE.roomMax || 10) + " người (tính cả người xem). Gửi mã <b style='color:var(--gold);letter-spacing:.15em'>" + esc(v.code) + "</b> hoặc bấm vào mã phòng phía trên để chép đường link mời.</p>";
    s += '<div class="char-grid">' + CASE.characters.map((c) => {
      const holder = v.players.find((p) => p.charId === c.id);
      const isMine = mine === c.id;
      return '<div class="char ' + (isMine ? "mine " : "") + (holder && !isMine ? "taken" : "") + '"><div class="row">' + avatar(c.id) + "<h3>" + esc(c.name) + '</h3></div><div class="role">' + esc(c.age) + " tuổi · " + esc(c.role) + '</div><div class="look">' + esc(c.look) + "</div>" +
        (holder ? '<div class="dim" style="font-size:13px">' + (isMine ? "Bạn đã chọn" : "Đã có " + esc(holder.name)) + "</div>" : "") +
        '<div class="actions">' + (isMine ? '<button class="btn small" data-act="pick" data-id="">Bỏ chọn</button>' : !holder ? '<button class="btn small gold" data-act="pick" data-id="' + c.id + '">Chọn vai này</button>' : "") + "</div></div>";
    }).join("") + "</div>";
    if (isBoss()) s += hostPanel(v);
    else s += '<p class="muted" style="margin-top:18px">Chờ chủ phòng bắt đầu ván chơi…</p>';
    s += '<h3 style="margin-top:22px">Luật chơi</h3><ul class="muted">' + CASE.rules.map((r) => "<li>" + esc(r) + "</li>").join("") + "</ul>";
    return s;
  }

  function hostPanel(v) {
    const chk = v.canStart || { ok: false };
      return '<div class="panel" style="padding:16px;margin-top:18px;background:rgba(0,0,0,.25)"><h3>' + (v.admin ? "Bạn là quản lý" : "Bạn là chủ phòng") + '</h3>' +
        '<div class="actions"><button class="btn small" data-act="shuffle">Chia vai ngẫu nhiên</button>' +
        '<label class="row" style="gap:6px;font-size:13px">Nhịp chơi <select id="paceSel" class="input" style="width:auto;padding:5px">' +
        '<option value="1">Chuẩn (~150 phút)</option><option value="0.6">Nhanh (~90 phút)</option><option value="0.4">Rất nhanh (~60 phút)</option>' + (DEV ? '<option value="0.03">Thử máy (~5 phút)</option>' : "") + "</select></label>" +
        (window.KBS_TEST_ALLOW_MISSING || v.admin ? '<label class="row" style="gap:6px;font-size:13px"><input type="checkbox" data-act="allowMissing" ' + (v.allowMissing ? "checked" : "") + "> 🧪 Cho phép chơi thiếu người (quản lý thử kịch bản)</label>" : "") +
        '<label class="row" style="gap:6px;font-size:13px"><input type="checkbox" data-act="lock" ' + (v.locked ? "checked" : "") + "> 🔒 Khóa phòng (đủ người rồi thì khóa, người lạ có mã cũng không vào được)</label></div>" +
        (v.admin ? "" : '<div class="actions"><button class="btn small" data-act="' + (v.watch ? "toPlay" : "toWatch") + '" data-pid="' + PID + '">' + (v.watch ? "🎭 Tôi vào chơi" : "👁 Tôi chỉ xem, không nhận vai") + '</button></div><p class="dim" style="font-size:12px">Ở danh sách người chơi: bấm 👁 để chuyển ai đó thành người xem (không nhận vai, thấy được mọi thứ), bấm ✕ để mời ra khỏi phòng.</p>') +
        '<div class="actions" style="margin-top:12px"><button class="btn primary" data-act="start" ' + (chk.ok ? "" : "disabled") + ">Bắt đầu ván chơi</button><span class='muted' style='font-size:13px'>" + esc(chk.ok ? "Mọi thứ đã sẵn sàng." : chk.why || "") + "</span></div>" +
        '<p class="dim" style="font-size:12px;margin-bottom:0">Máy của bạn là quản trò: đừng đóng tab trong lúc chơi. Nếu lỡ tải lại trang, bấm "Tiếp tục làm chủ phòng" ở trang chủ.</p></div>';
  }

  function scriptHtml(v, ph) {
    if (v.watch) {
      const seated = CASE.characters.filter((c) => v.players.some((p) => p.charId === c.id));
      const list = seated.length ? seated : CASE.characters;
      if (!list.some((c) => c.id === ui.watchChar)) ui.watchChar = list[0].id;
      const c = charOf(ui.watchChar), pl = v.players.find((p) => p.charId === c.id);
      return '<div class="actions" style="margin-bottom:14px">' + list.map((x) => '<button class="btn small ' + (x.id === c.id ? "gold" : "") + '" data-act="watchChar" data-id="' + x.id + '">' + esc(x.short) + "</button>").join("") + "</div>" +
        '<div class="script"><div class="head">' + avatar(c.id) + '<div><h2 style="margin:0">' + esc(c.name) + (c.culprit ? ' <span class="tag">Hung thủ</span>' : "") + '</h2><div class="muted">' + (pl ? "Người chơi: " + esc(pl.name) + " · " : "") + esc(c.age) + " tuổi · " + esc(c.role) + "</div></div></div>" +
        c.story.map((p) => "<p>" + esc(p) + "</p>").join("") + act2Html(c, v) +
        '<div class="missions"><b>Nhiệm vụ</b><ul>' + c.missionsText.map((m) => "<li>" + esc(m) + "</li>").join("") + "</ul></div></div>";
    }
    const c = charOf(me().charId);
    if (!c) return "<p class='muted'>Bạn đang xem với tư cách khán giả.</p>";
    if (ph.key === "intro") return "<h2>Kịch bản của bạn</h2><p class='muted'>Kịch bản riêng sẽ mở ở vòng sau. Bạn sẽ vào vai <b>" + esc(c.name) + "</b>.</p>";
    return '<div class="script"><div class="head">' + avatar(c.id) + '<div><h2 style="margin:0">' + esc(c.name) + '</h2><div class="muted">' + esc(c.age) + " tuổi · " + esc(c.role) + " · " + esc(c.look) + "</div></div></div>" +
      c.story.map((p) => "<p>" + esc(p) + "</p>").join("") + act2Html(c, v) +
      '<div class="missions"><b>Nhiệm vụ của tôi</b><ul>' + c.missionsText.map((m) => "<li>" + esc(m) + "</li>").join("") + "</ul></div></div>";
  }

  // Màn 2 của kịch bản riêng: chỉ hiện từ giai đoạn có act2: true trở đi
  function act2Html(c, v) {
    const at = CASE.phases.findIndex((p) => p.act2);
    if (!c.act2 || at < 0 || v.phase < at) return "";
    return '<div class="section-title">Màn 2 <span class="tag">mới</span></div>' + c.act2.map((p) => "<p>" + esc(p) + "</p>").join("");
  }

  function cardHtml(id, opts) {
    const c = cardOf(id); opts = opts || {};
    const rot = ((id.charCodeAt(id.length - 1) % 5) - 2) * 0.6;
    let s = '<div class="card ' + (opts.secret ? "secret " : "") + (ui.newCards.has(id) ? "new" : "") + '" style="--rot:' + rot + 'deg">' + (img(id) ? '<img class="cimg" src="' + img(id) + '" alt="" loading="lazy">' : "") + '<span class="cid">' + esc(cardName(c.id)) + (c.star ? " ★" : "") + '</span><span class="cloc">' + esc(c.loc) + "</span><h4>" + esc(c.title) + "</h4><p>" + esc(c.text) + "</p>";
    if (opts.by) s += '<div class="by">' + esc(opts.by) + "</div>";
    if (opts.gm) s += '<div class="gm"><b>' + esc(c.kind) + ".</b> " + esc(c.gm) + "</div>";
    if (opts.actions) s += '<div class="card-actions">' + opts.actions + "</div>";
    return s + "</div>";
  }

  function cluesHtml(v) {
    const pubIds = new Set(v.publicCards.map((p) => p.id));
    const mineSecret = v.myCards.filter((id) => !pubIds.has(id));
    const others = v.players.filter((p) => p.pid !== PID && p.charId);
    let s = '<div class="section-title">Thẻ bạn đang giữ kín <span class="tag">' + mineSecret.length + "</span></div>";
    s += mineSecret.length ? '<div class="cards">' + mineSecret.map((id) => cardHtml(id, {
      secret: true, by: "Chỉ bạn thấy thẻ này",
      actions: '<button data-act="reveal" data-id="' + id + '">Công khai cho cả bàn</button><select data-act="give" data-id="' + id + '"><option value="">Đưa cho…</option>' + others.map((p) => '<option value="' + p.pid + '">' + esc(charOf(p.charId).short) + "</option>").join("") + "</select>",
    })).join("") + "</div>" : '<p class="muted">Chưa có. Đi lục soát ở vòng điều tra để tìm thẻ.</p>';
    s += '<div class="section-title">Thẻ đã công khai <span class="tag">' + v.publicCards.length + "</span></div>";
    const sorted = v.publicCards.slice().sort((a, b) => ALLCARDS.findIndex((c) => c.id === a.id) - ALLCARDS.findIndex((c) => c.id === b.id));
    s += sorted.length ? '<div class="cards">' + sorted.map((p) => cardHtml(p.id, {
      by: p.by === "gm" ? "Quản trò công khai" : "Công khai bởi " + labelPid(p.by) + (p.holder && p.holder !== p.by ? " · đang ở chỗ " + labelPid(p.holder) : ""),
      actions: p.holder === PID ? '<select data-act="give" data-id="' + p.id + '"><option value="">Đưa cho…</option>' + others.map((o) => '<option value="' + o.pid + '">' + esc(charOf(o.charId).short) + "</option>").join("") + "</select>" : "",
    })).join("") + "</div>" : '<p class="muted">Chưa có thẻ nào được công khai.</p>';
    return s;
  }

  // vị trí các phòng tầng 2 là manh mối: chỉ hiện đầy đủ khi thẻ đó đã công khai hoặc mình đang giữ
  const mapDetail = (v) => { const id = CASE.mapDetailCard; return !!(id && v && (v.publicCards.some((p) => p.id === id) || v.myCards.includes(id))); };
  function searchHtml(v) {
    const S = v.search; if (!S) return "<p class='muted'>Vòng này không lục soát.</p>";
    let s = "<h2>Lục soát</h2><p class='muted'>Bạn còn <b style='color:var(--gold)'>" + S.left + "/" + S.per + "</b> lượt. Mỗi lượt rút thẻ trên cùng ở địa điểm bạn chọn. Thẻ rút được chỉ mình bạn thấy cho tới khi bạn công khai.</p>";
    const state = {}, left = {};
    S.locs.forEach((L) => { state[L.loc] = L.blocked ? "blocked" : L.left > 0 && S.left > 0 ? "open" : "empty"; left[L.loc] = L.left; });
    s += KbsMap.html({ state, left, detail2: mapDetail(v) });
    s += '<div class="locs">' + S.locs.map((L) => '<button class="loc" data-act="search" data-loc="' + esc(L.loc) + '" ' + (S.left <= 0 || L.left <= 0 || L.blocked ? "disabled" : "") + "><b>" + esc(L.loc) + "</b><span>" + (L.blocked ? "Phòng của bạn, không được lục" : L.left ? "Còn " + L.left + " thứ chưa ai động tới" : "Đã bị lục sạch") + "</span></button>").join("") + "</div>";
    return s;
  }

  function watchCluesHtml(v) {
    const pubIds = new Set(v.publicCards.map((p) => p.id));
    const H = v.holders || {};
    let s = "";
    v.players.filter((p) => p.charId).forEach((p) => {
      const ids = Object.keys(H).filter((id) => H[id] === p.pid).sort((a, b) => ALLCARDS.findIndex((c) => c.id === a) - ALLCARDS.findIndex((c) => c.id === b));
      s += '<div class="section-title">' + esc(charOf(p.charId).name) + " (" + esc(p.name) + ') đang giữ <span class="tag">' + ids.length + "</span></div>";
      s += ids.length ? '<div class="cards">' + ids.map((id) => cardHtml(id, { secret: !pubIds.has(id), by: pubIds.has(id) ? "Đã công khai" : "Đang giữ kín", gm: true })).join("") + "</div>" : '<p class="muted">Chưa giữ thẻ nào.</p>';
    });
    const gm = v.publicCards.filter((p) => !p.holder);
    if (gm.length) s += '<div class="section-title">Quản trò công khai <span class="tag">' + gm.length + '</span></div><div class="cards">' + gm.map((p) => cardHtml(p.id, { by: "Quản trò công khai", gm: true })).join("") + "</div>";
    return s;
  }

  function voteHtml(v) {
    const B = CASE.ballot;
    if (v.watch) {
      const V = v.allVotes || {};
      const opt = (q, id) => { const o = B[q].options.find((x) => x.id === id); return o ? o.text : "?"; };
      return '<div class="vote"><h2>Phiếu của từng người</h2>' + v.players.filter((p) => p.charId).map((p) => {
        const b = V[p.pid];
        return '<div class="epi"><div class="row" style="margin-bottom:6px">' + avatar(p.charId, true) + "<b style='font-family:var(--sans);font-size:14px'>" + esc(charOf(p.charId).name) + " (" + esc(p.name) + ")</b></div>" +
          (b ? "Hung thủ: <b>" + esc((charOf(b.culprit) || {}).name || "?") + "</b><br>" + esc(B.time.short || "Thời gian") + ": " + esc(opt("time", b.time)) + "<br>" + esc(B.motive.short || "Động cơ") + ": " + esc(opt("motive", b.motive)) : '<span class="dim">Chưa nộp phiếu</span>') + "</div>";
      }).join("") + "</div>";
    }
    if (v.myVote) {
      const n = v.players.filter((p) => p.charId && p.voted).length, t = v.players.filter((p) => p.charId).length;
      return '<div class="verdict"><h2>Đã nộp phiếu</h2><p class="muted">' + n + "/" + t + " người đã bỏ phiếu. Kết quả sẽ mở khi mọi người nộp xong hoặc hết giờ.</p></div>";
    }
    const b = ui.ballot;
    const opt = (q, id, label, extra) => '<button class="opt ' + (b[q] === id ? "on" : "") + '" data-act="ballot" data-q="' + q + '" data-v="' + id + '">' + (extra || "") + "<span>" + esc(label) + "</span></button>";
    let s = '<div class="vote"><h2>Phiếu bầu kín</h2>';
    s += "<h3>1. " + esc(B.culprit.label) + '</h3><div class="opts">' + CASE.characters.map((c) => opt("culprit", c.id, c.name, avatar(c.id, true))).join("") + "</div>";
    s += "<h3>2. " + esc(B.time.label) + '</h3><div class="opts">' + B.time.options.map((o) => opt("time", o.id, o.text)).join("") + "</div>";
    s += "<h3>3. " + esc(B.motive.label) + '</h3><div class="opts">' + B.motive.options.map((o) => opt("motive", o.id, o.text)).join("") + "</div>";
    s += '<div class="actions" style="margin-top:18px"><button class="btn primary" data-act="submitVote" ' + (b.culprit && b.time && b.motive ? "" : "disabled") + ">Nộp phiếu</button><span class='muted' style='font-size:13px'>Nộp rồi không sửa được.</span></div></div>";
    return s;
  }

  function resultHtml(v) {
    const R = v.results; if (!R) return "<p class='muted'>Đang tổng hợp…</p>";
    const culprit = charOf(CASE.ballot.culprit.answer);
    const total = Object.values(R.tally).reduce((a, b) => a + b, 0) || 1;
    let s = '<div class="verdict"><span class="tag">Hung thủ</span><h2 style="margin-top:8px">' + esc(culprit.name) + "</h2><p>" + esc(CASE.solution.summary) + '</p><p style="font-size:18px;font-family:var(--serif);color:' + (R.caught ? "#9fd49a" : "#ff7b7b") + '">' + (R.caught ? "Cả bàn đã vạch mặt hung thủ." : "Hung thủ đã thoát.") + "</p></div>";
    s += '<div class="section-title">Phiếu bầu</div><div class="bars">' + CASE.characters.map((c) => '<div class="bar"><span>' + esc(c.short) + '</span><div class="fill" style="width:' + (R.tally[c.id] / total) * 100 + "%;" + (c.culprit ? "background:var(--gold)" : "") + '"></div><b>' + R.tally[c.id] + "</b></div>").join("") + "</div>";
    s += '<div class="section-title">Bảng điểm</div><table class="score-table"><tr><th>Người chơi</th><th>Phiếu</th><th>Chi tiết</th><th>Điểm</th></tr>' +
      R.rows.map((r, i) => {
        const c = charOf(r.charId);
        const vote = r.vote ? esc(charOf(r.vote.culprit).short) + ", " + esc(CASE.ballot.time.options.find((o) => o.id === r.vote.time).text) : "<span class=dim>không nộp</span>";
        return "<tr><td>" + (i === 0 ? "🏆 " : "") + "<b>" + esc(r.name) + "</b><br><span class=dim>" + esc(c.name) + (r.culprit ? " (hung thủ)" : "") + "</span></td><td>" + vote + '</td><td><ul class="items">' + r.items.map((it) => '<li class="' + (it.ok ? "ok" : "no") + '">' + (it.ok ? "+" + it.pts : "0") + " · " + esc(it.text) + "</li>").join("") + '</ul></td><td class="pts">' + r.score + "</td></tr>";
      }).join("") + "</table>";
    s += '<div class="section-title">Phục bàn <button class="btn small" data-act="epilogue">🔈 Nghe kể lại</button></div>' + CASE.solution.epilogue.map((e, i) => '<div class="epi ' + (i === ui.epilogueIdx ? "speaking" : "") + '"><div class="row" style="margin-bottom:6px">' + avatar(e.who, true) + "<b style='font-family:var(--sans);font-size:14px'>" + esc(charOf(e.who).name) + "</b></div>" + esc(e.say) + "</div>").join("");
    s += '<div class="section-title">Chuỗi suy luận</div><ol class="chain">' + CASE.solution.chain.map((c) => "<li><b>" + esc(c[0]) + ".</b> " + esc(c[1]) + "</li>").join("") + "</ol>";
    s += '<div class="section-title">Toàn bộ thẻ manh mối</div><div class="cards">' + ALLCARDS.map((c) => cardHtml(c.id, { gm: true, by: R.holders[c.id] ? "Cuối game ở chỗ " + labelPid(R.holders[c.id]) : "" })).join("") + "</div>";
    s += '<div class="section-title">Cùng bàn lại</div><ul>' + CASE.solution.debrief.map((q) => "<li>" + esc(q) + "</li>").join("") + "</ul>";
    if (isHostMe()) s += '<div class="actions" style="margin-top:18px"><button class="btn" data-act="newGame">Chơi ván mới</button></div>';
    return s;
  }

  function storyHtml(v, ph) {
    let s = (img("cover") ? '<img class="story-img" src="' + img("cover") + '" alt="">' : "") + "<h2>" + esc(CASE.title) + "</h2>" + CASE.intro.map((p, i) => (i === 1 && img("dinner") ? '<img class="story-img" src="' + img("dinner") + '" alt="">' : i === 3 && img("study") ? '<img class="story-img" src="' + img("study") + '" alt="">' : "") + '<p style="font-family:var(--serif);font-size:16px;line-height:1.75">' + esc(p) + "</p>").join("");
    s += '<h3 style="margin-top:20px">' + esc(CASE.mapTitle || "Sơ đồ hiện trường") + "</h3>" + KbsMap.html({ detail2: mapDetail(v) });
    s += '<h3 style="margin-top:20px">Các nhân vật</h3><div class="char-grid">' + CASE.characters.map((c) => {
      const p = v.players.find((x) => x.charId === c.id);
      return '<div class="char"><div class="row">' + avatar(c.id) + "<h3>" + esc(c.name) + '</h3></div><div class="role">' + esc(c.age) + " tuổi · " + esc(c.role) + '</div><div class="look">Tối nay mặc: ' + esc(c.look) + "</div>" + (p ? '<div class="dim" style="font-size:13px">Người chơi: ' + esc(p.name) + "</div>" : "") + "</div>";
    }).join("") + "</div>";
    if (ph) s += '<h3 style="margin-top:20px">Luật chơi</h3><ul class="muted">' + CASE.rules.map((r) => "<li>" + esc(r) + "</li>").join("") + "</ul>";
    return s;
  }

  function renderPlayers(v) {
    const spk = v.spotlight ? v.spotlight.pid : null;
    const plEl = $("#players"), plHtml = '' + (v.watch ? '<div class="watch-pill">👁 Bạn đang xem' + (v.me.secret ? " với quyền quản lý." : isHostMe() ? " và vẫn điều khiển ván." : " theo phân công của chủ phòng.") + "</div>" : "") + '<div class="row" style="justify-content:space-between;margin-bottom:6px"><b>Người chơi</b><span class="dim" style="font-size:12px">' + v.players.filter((p) => p.online).length + " trực tuyến</span></div>" +
      v.players.map((p) => {
        const c = charOf(p.charId);
        const ph = v.phase >= 0 ? CASE.phases[v.phase] : null;
        const st = [];
        if (p.host) st.push("👑");
        if (ph && ph.vote) st.push(p.voted ? "đã bầu" : "…");
        else if (ph && p.ready) st.push("✓");
        if (!p.online) st.push("mất kết nối");
        if (p.voice && p.online && !p.muted) st.push('<span class="vic" title="Đang bật mic">🎙</span>');
        return '<div class="pl ' + (p.online ? "" : "off ") + (spk === p.pid ? "speaking" : "") + '" data-pid="' + esc(p.pid) + '">' + (c ? avatar(c.id) : '<span class="avatar" style="background:#444">?</span>') +
          '<div class="nm">' + (c ? esc(c.name) : "<i class=dim>chưa chọn vai</i>") + "<small>" + esc(p.name) + (p.pid === PID ? " (bạn)" : "") + "</small></div><div class='st'>" + st.join(" ") +
          (isBoss() && v.phase < 0 && p.pid !== PID ? ' <button class="btn small ghost" data-act="toWatch" data-pid="' + p.pid + '" title="Chuyển thành người xem">👁</button>' : "") +
          (isBoss() && v.admin && p.voice && p.online && !p.muted ? ' <button class="btn small ghost" data-act="muteP" data-pid="' + p.pid + '" title="Tắt mic người này">🔇</button>' : "") +
          (isBoss() && p.pid !== PID && !p.host && (v.phase < 0 || v.admin) ? ' <button class="btn small ghost" data-act="kick" data-pid="' + p.pid + '" title="Mời ra khỏi phòng">✕</button>' : "") + "</div></div>";
      }).join("") +
      ((v.watchers || []).length ? '<div class="row" style="margin:10px 0 4px"><b>Người xem</b></div>' + v.watchers.map((w) => '<div class="pl ' + (w.online ? "" : "off") + '" data-pid="' + esc(w.pid) + '"><span class="avatar" style="background:#333">👁</span><div class="nm">' + esc(w.name) + (w.pid === PID ? " (bạn)" : "") + "<small>" + (w.host ? "chủ phòng · " : w.admin ? "quản lý · " : "") + (w.online ? "đang xem" : "mất kết nối") + "</small></div><div class='st'>" + (w.host || w.admin ? "👑 " : "") + (w.voice && w.online && !w.muted ? '<span class="vic" title="Đang bật mic">🎙</span> ' : "") +
        (isBoss() && v.phase < 0 && !w.admin ? '<button class="btn small ghost" data-act="toPlay" data-pid="' + w.pid + '" title="Cho vào chơi">↩ Cho chơi</button>' : "") + "</div></div>").join("") : "");
    if (plEl._html !== plHtml) { plEl._html = plHtml; plEl.innerHTML = plHtml; }
    // danh sách người nhận tin nhắn riêng
    const sel = $("#chatTo"), cur = sel.value;
    const opts = '<option value="">Cả bàn</option>' + v.players.filter((p) => p.pid !== PID).map((p) => '<option value="' + p.pid + '">Riêng: ' + esc(p.charId ? charOf(p.charId).short : p.name) + "</option>").join("") +
      (v.watchers || []).filter((w) => w.host && w.pid !== PID).map((w) => '<option value="' + w.pid + '">Riêng: chủ phòng</option>').join("");
    if (sel.dataset.sig !== opts) { sel.innerHTML = opts; sel.dataset.sig = opts; sel.value = cur; }
  }

  function renderChat(v) {
    const log = $("#chatlog");
    const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
    const chatHtml = v.chat.map((m) => {
      if (m.from === "gm") return '<div class="msg ' + (m.kind || "gm") + '">' + esc(m.text) + "</div>";
      const p = playerByPid(m.from), c = p && charOf(p.charId);
      const who = (c ? c.short : p ? p.name : labelPid(m.from)) + (m.to ? " → " + labelPid(m.to) : "");
      return '<div class="msg ' + (m.to ? "dm" : "") + '"><div class="who" style="color:' + (c ? c.color : "#aaa") + '">' + esc(who) + (m.to ? " (riêng)" : "") + '</div><div class="txt">' + esc(m.text) + "</div></div>";
    }).join("");
    if (log._html === chatHtml) return;
    log._html = chatHtml; log.innerHTML = chatHtml;
    if (atBottom || ui.chatSeen !== v.chat.length) log.scrollTop = log.scrollHeight;
    ui.chatSeen = v.chat.length;
  }
  $("#chatform").addEventListener("submit", (e) => {
    e.preventDefault(); const t = $("#chatIn").value.trim(); if (!t) return;
    send({ t: "chat", text: t, to: $("#chatTo").value || null }); $("#chatIn").value = "";
  });

  function renderSpot(v) {
    const el = $("#spot");
    if (!v.spotlight) { el.hidden = true; return; }
    el.hidden = false;
    const p = playerByPid(v.spotlight.pid), c = p && charOf(p.charId);
    const mine = v.spotlight.pid === PID;
    el.innerHTML = (c ? avatar(c.id) : "") + '<div class="grow"><div class="dim" style="font-size:12px">' + esc(v.spotlight.label) + " · người " + (v.spotlight.idx + 1) + "/" + v.spotlight.total + '</div><div class="who">' + (mine ? "Đến lượt bạn nói" : "Đang nói: " + esc(c ? c.name : "?")) + '</div></div><div class="t" id="spotT"></div>' +
      (mine || isBoss() ? '<button class="btn small gold" data-act="done">' + (mine ? "Tôi nói xong" : "Chuyển người") + "</button>" : "");
  }

  // đồng hồ cục bộ
  setInterval(() => {
    const v = ui.view; if (!v) return;
    const el = $("#timer");
    if (v.remaining == null) { el.textContent = ""; return; }
    const rem = v.paused ? v.remaining : Math.max(0, v.remaining - (Date.now() - ui.receivedAt));
    el.textContent = fmt(rem) + (v.paused ? " ⏸" : "");
    el.className = rem < 60000 && !v.paused ? "low" : "";
    if (v.spotlight) {
      const t = $("#spotT"); if (t) t.textContent = fmt(v.paused ? v.spotlight.remaining : Math.max(0, v.spotlight.remaining - (Date.now() - ui.receivedAt)));
    }
  }, 250);
  const fmt = (ms) => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

  // ================= BẢNG MANH MỐI =================
  // Thẻ được ghim lên bảng gỗ bần cùng ảnh các nghi phạm. Mỗi người tự xếp và căng dây đỏ trên bảng của mình.
  const boardPref = store.get("kbs-board-pref", { list: false });
  const board = { data: { pos: {}, links: [] }, code: null, stringMode: false, pick: null, items: [] };
  function loadBoard(code) { if (board.code === code) return; board.code = code; board.data = Object.assign({ pos: {}, links: [] }, store.get("kbs-board-" + code, {})); }
  function saveBoard() { if (board.code) store.set("kbs-board-" + board.code, board.data); }
  function boardItems(v) {
    const pubIds = new Set(v.publicCards.map((p) => p.id));
    const items = CASE.characters.map((c) => ({ id: "c:" + c.id, kind: "suspect", c }));
    const secret = v.myCards.filter((id) => !pubIds.has(id));
    const order = (a, b) => ALLCARDS.findIndex((c) => c.id === a) - ALLCARDS.findIndex((c) => c.id === b);
    v.publicCards.slice().sort((a, b) => order(a.id, b.id)).forEach((p) => items.push({ id: "k:" + p.id, kind: "card", card: p.id, pub: p }));
    secret.sort(order).forEach((id) => items.push({ id: "k:" + id, kind: "card", card: id, secret: true }));
    return items;
  }
  function boardSig(v) {
    return boardItems(v).map((it) => it.id + (it.secret ? "s" : "") + (it.pub ? (it.pub.holder || "") : "")).join(",") + "|" + v.players.map((p) => p.charId + p.name).join(",") + "|" + Object.keys(IMG.have).length;
  }
  function boardHtml(v) {
    loadBoard(v.code);
    const items = (board.items = boardItems(v));
    const nCards = items.filter((i) => i.kind === "card").length;
    let s = '<div class="board-tools">' +
      '<button class="btn small ' + (board.stringMode ? "on" : "") + '" data-act="boardString" title="Bấm lần lượt hai thứ trên bảng để căng hoặc gỡ dây">🧶 Căng dây đỏ</button>' +
      '<button class="btn small ghost" data-act="boardReset">Xếp lại</button>' +
      '<button class="btn small ghost" data-act="boardClear">Gỡ dây</button>' +
      '<button class="btn small ghost" data-act="boardView">☰ Dạng danh sách</button>' +
      '<span class="board-hint" id="boardHint"></span></div>';
    s += '<div class="board ' + (board.stringMode ? "stringing" : "") + '" id="boardEl"><svg class="strings" id="boardStrings"></svg>';
    items.forEach((it, i) => {
      const rot = (((i * 37) % 9) - 4) * 0.7;
      if (it.kind === "suspect") {
        const c = it.c, p = v.players.find((x) => x.charId === c.id);
        s += '<div class="bi suspect" data-bid="' + it.id + '" style="--rot:' + rot + 'deg"><i class="pin" style="--pin:#c9a45c"></i>' +
          (img("char-" + c.id) ? '<div class="photo pic" style="background-image:url(' + img("char-" + c.id) + ')"></div>' : '<div class="photo" style="--c:' + c.color + '"><span>' + esc(c.short.split(" ").pop()[0]) + "</span></div>") +
          '<div class="cap"><b>' + esc(c.short) + "</b><small>" + esc(c.role) + "</small>" + (p ? '<small class="who">' + esc(p.name) + (p.pid === PID ? " (bạn)" : "") + "</small>" : "") + "</div></div>";
      } else {
        const c = cardOf(it.card);
        const pinColor = it.secret ? "#3d6fb8" : it.pub.by === "gm" ? "#c9a45c" : ((charOf((playerByPid(it.pub.by) || {}).charId) || {}).color || "#b3242f");
        const isNew = ui.newCards.has(it.card);
        s += '<div class="bi note ' + (it.secret ? "secret " : "") + (isNew ? "new " : "") + (c.star ? "star" : "") + '" data-bid="' + it.id + '" style="--rot:' + rot + 'deg"><i class="pin" style="--pin:' + pinColor + '"></i>' +
          (img(c.id) ? '<div class="nimg" style="background-image:url(' + img(c.id) + ')"></div>' : "") +
          '<div class="nh"><span class="cid">' + esc(cardName(c.id)) + (c.star ? " ★" : "") + '</span><span class="cloc">' + esc(c.loc) + "</span></div>" +
          "<h4>" + esc(c.title) + "</h4><p>" + esc(c.text) + "</p>" +
          (it.secret ? '<span class="stamp">Chỉ bạn thấy</span>' : '<span class="nb">' + esc(it.pub.by === "gm" ? "Quản trò" : labelPid(it.pub.by)) + "</span>") + "</div>";
      }
    });
    s += (nCards ? "" : '<div class="board-empty">Bảng còn trống. Lục soát ở vòng điều tra, thẻ tìm được sẽ được ghim lên đây.</div>') + "</div>";
    s += '<p class="dim" style="font-size:12px;margin-top:8px">Kéo thẻ để xếp, bấm vào thẻ để đọc kỹ, công khai hoặc đưa cho người khác. Ghim xanh là thẻ bí mật của bạn, ghim màu là thẻ đã công khai (màu của người công khai). Cách xếp và dây đỏ chỉ lưu trên máy bạn.</p>';
    return s;
  }
  function mountBoard(v) {
    const el = $("#boardEl"); if (!el) return;
    const W = el.clientWidth, narrow = W < 560;
    const gap = narrow ? 10 : 16, cw = narrow ? Math.min(170, Math.floor((W - 20 - gap) / 2)) : 178, sw = narrow ? Math.min(92, Math.floor((W - 20 - 2 * gap) / 3)) : 108;
    board.width = W;
    // vị trí mặc định: hàng nghi phạm ở trên, thẻ xếp lưới bên dưới
    const sus = board.items.filter((i) => i.kind === "suspect"), cards = board.items.filter((i) => i.kind === "card");
    const def = {};
    // đặt bề rộng trước để đo chiều cao thật (thẻ có ảnh cao hơn)
    el.querySelectorAll(".bi").forEach((n) => { n.style.width = (n.classList.contains("suspect") ? sw : cw) + "px"; });
    let susH = 0, noteH = 0;
    el.querySelectorAll(".bi.suspect").forEach((n) => (susH = Math.max(susH, n.offsetHeight)));
    el.querySelectorAll(".bi.note").forEach((n) => (noteH = Math.max(noteH, n.offsetHeight)));
    const sRow = Math.max(narrow ? 150 : 170, susH + 18), cRow = Math.max(narrow ? 200 : 215, noteH + 18);
    const sCols = Math.max(1, Math.min(sus.length, Math.floor((W - 20 + gap) / (sw + gap))));
    const sStep = (W - 20 - sw) / Math.max(1, sCols - 1);
    sus.forEach((it, i) => { const r = Math.floor(i / sCols), k = i % sCols; def[it.id] = [(10 + k * sStep) / W, 14 + r * sRow]; });
    const top0 = 14 + Math.ceil(sus.length / sCols) * sRow + 10;
    const cCols = Math.max(1, Math.floor((W - 20 + gap) / (cw + gap)));
    const cStep = cCols > 1 ? (W - 20 - cw) / (cCols - 1) : 0;
    cards.forEach((it, i) => { const r = Math.floor(i / cCols), k = i % cCols; def[it.id] = [(10 + k * cStep) / W, top0 + r * cRow + ((k % 2) * 12)]; });
    let maxY = 300;
    el.querySelectorAll(".bi").forEach((n) => {
      const id = n.dataset.bid, p = board.data.pos[id] || def[id] || [0, 0];
      const x = Math.max(0, Math.min(W - n.offsetWidth, p[0] * W));
      n.style.left = x + "px"; n.style.top = p[1] + "px";
      maxY = Math.max(maxY, p[1] + n.offsetHeight);
    });
    el.style.height = maxY + 40 + "px";
    // không còn thẻ nào thì bỏ dây thừa
    const ids = new Set(board.items.map((i) => i.id));
    board.data.links = board.data.links.filter((l) => ids.has(l[0]) && ids.has(l[1]));
    drawStrings(); boardHint(); markPick();
    board.items.forEach((it) => it.card && ui.newCards.delete(it.card)); // chỉ rơi xuống bảng một lần
    el.querySelectorAll(".bi").forEach((n) => n.addEventListener("pointerdown", (e) => boardDrag(e, n, el)));
  }
  function pinPoint(n) { return [n.offsetLeft + n.offsetWidth / 2, n.offsetTop + 8]; }
  function drawStrings() {
    const el = $("#boardEl"), svg = $("#boardStrings"); if (!el || !svg) return;
    svg.setAttribute("width", el.clientWidth); svg.setAttribute("height", el.clientHeight);
    const node = (id) => el.querySelector('[data-bid="' + CSS.escape(id) + '"]');
    svg.innerHTML = board.data.links.map((l) => {
      const a = node(l[0]), b = node(l[1]); if (!a || !b) return "";
      const [x1, y1] = pinPoint(a), [x2, y2] = pinPoint(b);
      const sag = Math.min(60, Math.hypot(x2 - x1, y2 - y1) * 0.12);
      const d = "M" + x1 + " " + y1 + " Q" + (x1 + x2) / 2 + " " + ((y1 + y2) / 2 + sag) + " " + x2 + " " + y2;
      return '<path d="' + d + '" class="sh"/><path d="' + d + '"/>';
    }).join("");
  }
  function boardHint() {
    const h = $("#boardHint"); if (!h) return;
    h.textContent = board.stringMode ? (board.pick ? "Giờ bấm thứ thứ hai để nối (bấm lại dây cũ để gỡ)" : "Bấm vào một nghi phạm hoặc một thẻ để bắt đầu căng dây") : "";
  }
  function markPick() { document.querySelectorAll(".bi.picked").forEach((n) => n.classList.remove("picked")); if (board.pick) { const n = document.querySelector('.bi[data-bid="' + CSS.escape(board.pick) + '"]'); if (n) n.classList.add("picked"); } }
  function boardDrag(e, n, el) {
    if (e.button && e.button !== 0) return;
    const sx = e.clientX, sy = e.clientY, ox = n.offsetLeft, oy = n.offsetTop;
    let moved = false;
    n.setPointerCapture && n.setPointerCapture(e.pointerId);
    const move = (ev) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved) { moved = true; n.classList.add("dragging"); }
      const x = Math.max(0, Math.min(el.clientWidth - n.offsetWidth, ox + dx)), y = Math.max(0, oy + dy);
      n.style.left = x + "px"; n.style.top = y + "px";
      if (y + n.offsetHeight + 40 > el.clientHeight) el.style.height = y + n.offsetHeight + 40 + "px";
      drawStrings();
    };
    const up = () => {
      n.removeEventListener("pointermove", move); n.removeEventListener("pointerup", up); n.removeEventListener("pointercancel", up);
      n.classList.remove("dragging");
      if (moved) {
        board.data.pos[n.dataset.bid] = [n.offsetLeft / el.clientWidth, n.offsetTop]; saveBoard();
        KbsAudio.play("paper");
      } else boardTap(n.dataset.bid);
    };
    n.addEventListener("pointermove", move); n.addEventListener("pointerup", up); n.addEventListener("pointercancel", up);
    e.preventDefault();
  }
  function boardTap(id) {
    if (board.stringMode) {
      if (!board.pick) { board.pick = id; }
      else if (board.pick === id) { board.pick = null; }
      else {
        const L = board.data.links, i = L.findIndex((l) => (l[0] === board.pick && l[1] === id) || (l[1] === board.pick && l[0] === id));
        if (i >= 0) L.splice(i, 1); else L.push([board.pick, id]);
        board.pick = null; saveBoard(); drawStrings(); KbsAudio.play("paper");
      }
      boardHint(); markPick(); return;
    }
    const it = board.items.find((x) => x.id === id); if (!it) return;
    const v = ui.view, o = $("#overlay");
    const others = v.players.filter((p) => p.pid !== PID && p.charId);
    const giveSel = (cid) => '<select data-act="give" data-id="' + cid + '"><option value="">Đưa cho…</option>' + others.map((p) => '<option value="' + p.pid + '">' + esc(charOf(p.charId).short) + "</option>").join("") + "</select>";
    let inner;
    if (it.kind === "suspect") {
      const c = it.c, p = v.players.find((x) => x.charId === c.id);
      const linked = board.data.links.filter((l) => l[0] === id || l[1] === id).map((l) => (l[0] === id ? l[1] : l[0])).filter((x) => x.indexOf("k:") === 0).map((x) => x.slice(2));
      inner = '<div class="card" style="max-width:440px"><div class="row" style="margin-bottom:8px">' + avatar(c.id) + "<h4 style='margin:0'>" + esc(c.name) + '</h4></div><p class="muted" style="color:#6b5c48">' + esc(c.age) + " tuổi · " + esc(c.role) + "</p><p>Tối nay mặc: " + esc(c.look) + "</p>" + (p ? "<p style='margin-top:6px'>Người chơi: <b>" + esc(p.name) + "</b></p>" : "") +
        (linked.length ? '<div class="by">Thẻ đang nối dây tới: ' + linked.map((x) => esc(cardName(x))).join(", ") + "</div>" : "") + "</div>";
    } else {
      const mine = it.secret || (it.pub && it.pub.holder === PID);
      const actions = it.secret ? '<button data-act="reveal" data-id="' + it.card + '">Công khai cho cả bàn</button>' + giveSel(it.card) : mine ? giveSel(it.card) : "";
      const by = it.secret ? "Chỉ bạn thấy thẻ này" : (it.pub.by === "gm" ? "Quản trò công khai" : "Công khai bởi " + labelPid(it.pub.by)) + (it.pub.holder && it.pub.holder !== it.pub.by ? " · đang ở chỗ " + labelPid(it.pub.holder) : "");
      inner = cardHtml(it.card, { secret: it.secret, by, actions });
    }
    o.innerHTML = "<div>" + inner + '<div style="text-align:center;margin-top:14px"><button class="btn" id="closeCard">Đóng</button></div></div>';
    o.hidden = false; KbsAudio.play("paper");
    $("#closeCard").onclick = () => (o.hidden = true);
    o.onclick = (e) => { if (e.target === o || e.target.closest("[data-act=reveal]")) o.hidden = true; };
    o.onchange = (e) => { if (e.target.closest("select[data-act=give]") && e.target.value) setTimeout(() => (o.hidden = true), 0); };
  }
  addEventListener("resize", () => { const el = $("#boardEl"); if (el && ui.view && Math.abs(el.clientWidth - (board.width || 0)) > 30) { lastContentKey = ""; render(); } });

  // ================= GỌI THOẠI =================
  // Vào phòng là tự nghe được cả bàn; micro mặc định tắt, ai muốn nói thì tự bật (nút trên thanh đầu hoặc phím M).
  let voiceSentAt = 0;
  function renderVoice(v) {
    const box = $("#voicebar"), top = $("#micBtn");
    const listenOnly = !!v.watch && !isBoss(); // người xem: chỉ nghe, không có mic
    if (!KbsVoice.supported() || (listenOnly && v.me && v.me.secret)) { if (box) box.hidden = true; if (top) top.hidden = true; return; }
    if (!KbsVoice.on) KbsVoice.join(v.code, PID);
    const inVoice = v.players.filter((p) => p.voice && p.online).concat((v.watchers || []).filter((w) => w.voice && w.online));
    KbsVoice.setPeers(inVoice.map((p) => p.pid));
    const mine = playerByPid(PID) || ((v.watchers || []).find((w) => w.pid === PID));
    if (mine && (!mine.voice || !!mine.muted !== KbsVoice.muted) && Date.now() - voiceSentAt > 2000) voiceReport();
    const others = inVoice.filter((p) => p.pid !== PID).length, n = KbsVoice.connectedCount();
    const talking = inVoice.filter((p) => !p.muted && p.pid !== PID).length;
    if (top && listenOnly) top.hidden = true;
    else if (top) {
      top.hidden = false;
      top.textContent = KbsVoice.muted ? "🎙✕" : "🎙";
      top.classList.toggle("live", !KbsVoice.muted);
      top.title = KbsVoice.muted ? "Micro đang tắt. Bấm để bật (phím M)" : "Micro đang bật. Bấm để tắt (phím M)";
    }
    if (!box) return;
    box.hidden = false;
    const html = (listenOnly ? '<span class="dim" style="font-size:13px">👁 Bạn đang xem: nghe được cả bàn, không có mic.</span>' : '<button class="btn small ' + (KbsVoice.muted ? "" : "live") + '" data-act="voiceMute" title="Phím tắt: M">' + (KbsVoice.muted ? "🔇 Mic đang tắt" : "🎙 Mic đang bật") + "</button>") +
      '<button class="btn small ghost" data-act="voiceDeaf" title="Tắt/bật tiếng người khác">' + (KbsVoice.deaf ? "🔈 Đang tắt loa" : "🔊 Loa") + "</button>" +
      '<span class="vt">' + (others ? "Đang nghe " + n + "/" + others + " người" + (n < others ? ", đang nối…" : "") + (talking ? " · " + talking + " người bật mic" : "") : "Chờ người khác vào phòng…") + "</span>";
    if (box.dataset.sig !== html) { box.innerHTML = html; box.dataset.sig = html; }
  }
  function voiceReport() { voiceSentAt = Date.now(); send({ t: "voice", on: KbsVoice.on, muted: KbsVoice.muted }); }
  KbsVoice.onChange = () => { if (ui.view) { voiceReport(); renderVoice(ui.view); } };
  KbsVoice.onError = (t) => { if (t === "blocked") toast("Bấm vào trang một lần để nghe được tiếng người khác."); else toast(t); };
  KbsVoice.onLevels = (lv) => {
    document.querySelectorAll("#players .pl[data-pid]").forEach((n) => { n.classList.toggle("talk", (lv[n.dataset.pid] || 0) > 0.12); });
  };
  $("#micBtn").onclick = () => KbsVoice.toggleMic();
  document.addEventListener("click", () => KbsVoice.resume(), true);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "m" && e.key !== "M") return;
    if (ui.view && ui.view.watch && !isBoss()) return;
    if (!KbsVoice.on || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName)) return;
    KbsVoice.toggleMic();
  });

  // ================= HÀNH ĐỘNG =================
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-act]"); if (!b || b.tagName === "SELECT") return;
    const a = b.dataset.act;
    if (a === "pick") send({ t: "pick", charId: b.dataset.id || null });
    else if (a === "shuffle") send({ t: "shuffle" });
    else if (a === "allowMissing") send({ t: "allowMissing", on: b.checked });
    else if (a === "lock") send({ t: "lock", on: b.checked });
    else if (a === "start") { const p = $("#paceSel"); send({ t: "start", pace: p ? p.value : 1 }); }
    else if (a === "ready") send({ t: "ready", on: !(playerByPid(PID) || {}).ready });
    else if (a === "search") send({ t: "search", loc: b.dataset.loc });
    else if (a === "reveal") { if (await ask("Công khai " + cardName(b.dataset.id) + " cho cả bàn? Không thể rút lại.")) send({ t: "reveal", id: b.dataset.id }); }
    else if (a === "hint") send({ t: "hint" });
    else if (a === "done") send({ t: "done" });
    else if (a === "kick") send({ t: "kick", pid: b.dataset.pid });
    else if (a === "toWatch") send({ t: "toWatch", pid: b.dataset.pid });
    else if (a === "toPlay") send({ t: "toPlay", pid: b.dataset.pid });
    else if (a === "ballot") { ui.ballot[b.dataset.q] = b.dataset.v; lastContentKey = ""; render(); }
    else if (a === "submitVote") { if (await ask("Nộp phiếu? Sau khi nộp không sửa được.")) { send({ t: "vote", ballot: ui.ballot }); lastContentKey = ""; } }
    else if (a === "readScript") { const c = charOf(me().charId); if (c) readLong(c.story, c.id); }
    else if (a === "stopRead") { KbsAudio.stopSpeech(); subtitle(null); }
    else if (a === "epilogue") playEpilogue();
    else if (a === "watchChar") { ui.watchChar = b.dataset.id; render(); }
    else if (a === "boardView") { boardPref.list = !boardPref.list; store.set("kbs-board-pref", boardPref); lastContentKey = ""; render(); }
    else if (a === "boardString") { board.stringMode = !board.stringMode; board.pick = null; b.classList.toggle("on", board.stringMode); $("#boardEl") && $("#boardEl").classList.toggle("stringing", board.stringMode); boardHint(); markPick(); }
    else if (a === "boardReset") { if (await ask("Xếp lại toàn bộ bảng về vị trí ban đầu? Dây nối vẫn giữ nguyên.")) { board.data.pos = {}; saveBoard(); lastContentKey = ""; render(); } }
    else if (a === "boardClear") { if (await ask("Gỡ hết dây đỏ trên bảng?")) { board.data.links = []; saveBoard(); drawStrings(); } }
    else if (a === "voiceMute") KbsVoice.toggleMic();
    else if (a === "voiceDeaf") KbsVoice.setDeaf(!KbsVoice.deaf);
    else if (a === "newGame") { if (await ask("Mở phòng mới? Ván hiện tại sẽ kết thúc.")) { store.del("kbs-host-" + ui.view.code); store.del("kbs-host-last"); try { sessionStorage.clear(); } catch (x) {} location.href = location.pathname + (Q.get("signal") ? "?signal=" + Q.get("signal") + "&dev=1" : ""); } }
  });
  document.addEventListener("change", async (e) => {
    const s = e.target.closest("select[data-act=give]"); if (!s || !s.value) return;
    const to = playerByPid(s.value);
    const id = s.dataset.id, toPid = s.value; s.value = "";
    if (await ask("Đưa " + cardName(id) + " cho " + (to && to.charId ? charOf(to.charId).short : "người này") + "?")) send({ t: "give", id, to: toPid });
  });
  function readLong(paras, cid) { KbsAudio.narrate(paras.map((p, i) => ({ say: p, audio: cid ? "story-" + cid + "-" + i : null })), (l) => subtitle(l ? l.say : null)); }

  $("#pauseBtn").onclick = () => send({ t: "pause", on: !ui.view.paused });
  $("#addBtn").onclick = () => send({ t: "add" });
  $("#nextBtn").onclick = async () => { if (await ask("Chuyển ngay sang vòng sau?")) send({ t: "next" }); };

  // âm thanh
  function muteLabel() { const b = $("#muteAllBtn"); if (b) { const m = KbsAudio.settings.muted; b.innerHTML = m ? '🔇<span class="mute-txt"> Bật tiếng</span>' : '🔈<span class="mute-txt"> Tắt tiếng</span>'; b.classList.toggle("on", m); } }
  $("#muteAllBtn").onclick = () => { KbsAudio.setMuted(!KbsAudio.settings.muted); muteLabel(); };
  muteLabel();
  $("#soundBtn").onclick = () => {
    const p = $("#audioPop"); p.hidden = !p.hidden;
    $("#volIn").value = KbsAudio.settings.volume; $("#voiceIn").checked = KbsAudio.settings.voice; $("#rateIn").value = KbsAudio.settings.rate; $("#ambIn").value = KbsAudio.settings.amb;
    $("#voiceInfo").textContent = KbsAudio.voiceInfo() || "Chưa có giọng tiếng Việt trên trình duyệt này: lời dẫn hiện thành phụ đề. Dùng Microsoft Edge để có giọng đọc tự nhiên.";
  };
  $("#volIn").oninput = (e) => KbsAudio.setVolume(Number(e.target.value));
  $("#voiceIn").onchange = (e) => KbsAudio.setVoice(e.target.checked);
  $("#ambIn").oninput = (e) => KbsAudio.setAmb(Number(e.target.value));
  $("#rateIn").oninput = (e) => KbsAudio.setRate(Number(e.target.value));
  $("#replayBtn").onclick = () => { if (ui.lastNarrKey || ui.view) playNarration(ui.lastNarrKey || CASE.phases[Math.max(0, ui.view.phase)].narrate); };
  document.addEventListener("click", () => KbsAudio.init(), { once: false, capture: true });

  // ================= HIỆU ỨNG =================
  let subTimer = null;
  function subtitle(text, old) {
    const el = $("#subtitle"); clearTimeout(subTimer);
    if (!text) { subTimer = setTimeout(() => el.classList.remove("on"), 600); return; }
    el.innerHTML = esc(text) + '<button class="btn small skip" id="skipSub">Bỏ qua ⏭</button>'; el.classList.toggle("old", !!old); el.classList.add("on");
    $("#skipSub").onclick = (e) => { e.stopPropagation(); KbsAudio.stopSpeech(); el.classList.remove("on"); document.body.classList.remove("candle"); };
  }
  let toastTimer = null;
  function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("on"), 3800); }
  function flash(red) { const f = $("#flash"); f.classList.remove("on", "red"); void f.offsetWidth; if (red) f.classList.add("red"); f.classList.add("on"); }
  window.addEventListener("kbs-vfx", (e) => {
    const k = e.detail;
    if (k === "lightning") flash();
    else if (k === "flash") flash(true);
    else if (k === "blackout") { const b = $("#black"); b.classList.add("on"); setTimeout(() => b.classList.remove("on"), 1400); document.body.classList.add("candle"); }
  });
  document.addEventListener("pointermove", (e) => { document.body.style.setProperty("--mx", e.clientX + "px"); document.body.style.setProperty("--my", e.clientY + "px"); });

  // hộp xác nhận trong trang (Artifact chặn confirm của trình duyệt)
  function ask(text) {
    return new Promise((resolve) => {
      const o = document.createElement("div"); o.className = "overlay";
      o.innerHTML = '<div class="panel" style="padding:22px;max-width:420px;text-align:center"><p style="font-size:16px;margin-top:0">' + esc(text) + '</p><div class="actions" style="justify-content:center"><button class="btn" data-no>Thôi</button><button class="btn primary" data-yes>Đồng ý</button></div></div>';
      document.body.appendChild(o);
      const done = (v) => { o.remove(); resolve(v); };
      o.querySelector("[data-yes]").onclick = (ev) => { ev.stopPropagation(); done(true); };
      o.querySelector("[data-no]").onclick = (ev) => { ev.stopPropagation(); done(false); };
      o.onclick = (ev) => { if (ev.target === o) done(false); };
    });
  }

  function showFound(id, given) {
    const o = $("#overlay");
    o.innerHTML = '<div><div class="found-title">' + (given ? "Bạn được đưa một thẻ" : "Bạn tìm thấy…") + "</div>" + cardHtml(id, { secret: true, by: "Thẻ đang nằm trong tay bạn. Xem ở mục Manh mối." }) + '<div style="text-align:center;margin-top:14px"><button class="btn gold" id="closeFound">Cất vào túi</button></div></div>';
    o.hidden = false; $("#closeFound").onclick = () => (o.hidden = true);
    o.onclick = (e) => { if (e.target === o) o.hidden = true; };
  }

  // mưa
  const cv = $("#rain"), cx = cv.getContext("2d"); let drops = [], rainLevel = 1;
  function setRain(amb) { rainLevel = { storm: 1, dark: 0.8, clock: 0.35, fire: 0.25, heart: 0.15, dawn: 0 }[amb] ?? 0.4; }
  function resize() { cv.width = innerWidth; cv.height = innerHeight; }
  addEventListener("resize", resize); resize();
  (function loop() {
    const want = Math.floor(260 * rainLevel);
    while (drops.length < want) drops.push({ x: Math.random() * cv.width, y: Math.random() * cv.height, l: 8 + Math.random() * 18, v: 9 + Math.random() * 10 });
    if (drops.length > want) drops.length = want;
    cx.clearRect(0, 0, cv.width, cv.height); cx.strokeStyle = "rgba(170,185,210,0.35)"; cx.lineWidth = 1; cx.beginPath();
    for (const d of drops) { cx.moveTo(d.x, d.y); cx.lineTo(d.x - 2, d.y + d.l); d.y += d.v; d.x -= 1; if (d.y > cv.height) { d.y = -20; d.x = Math.random() * (cv.width + 100); } }
    cx.stroke(); requestAnimationFrame(loop);
  })();

  KbsAudio.setCase(CASE.id);
  renderHome();
  // lý do lần trước bị từ chối vào phòng: hiện rõ ở trang chủ (thông báo nhanh dễ bị lỡ khi trang tải lại)
  (function () { const r = store.sget("kbs-rejected"); if (r) { $("#homeErr").textContent = "Không vào được phòng: " + r; try { sessionStorage.removeItem("kbs-rejected"); } catch (e) {} } })();
  setRain("dark");
  // tải lại trang giữa ván: tự vào lại phòng
  (function autoRejoin() {
    if (window.KBS_UNLOCK_PENDING) return; // đang chờ nhập mật khẩu vụ khóa: nhập xong trang tải lại rồi mới vào phòng
    // trang quản lý bấm "Tạo phòng mới": tab này tự tạo phòng và làm máy chủ
    if (Q.get("tao") && !Q.get("room")) {
      const name = (Q.get("ten") || store.get("kbs-name", "") || "Quản lý").slice(0, 24), watchMe = Q.get("chixem") === "1", missing = Q.get("thieu") === "1";
      const u = new URL(location.href); ["tao", "ten", "chixem", "thieu"].forEach((k) => u.searchParams.delete(k)); history.replaceState(null, "", u.toString());
      store.set("kbs-name", name);
      if (SERVER) {
        const go = () => {
          startHost(KbsNet.randomCode(), name);
          if (watchMe) send({ t: "toWatch", pid: PID });
          if (missing) send({ t: "allowMissing", on: true });
          toast("Đã tạo phòng. Gửi mã phòng cho người chơi nhé.");
        };
        if (window.KBS_GOOGLE_CLIENT_ID) googleLogin().then((tok) => { if (tok) { AUTH = tok; go(); } }); else go();
        return;
      }
      startHost(KbsNet.randomCode(), name);
      if (watchMe) hostAction(PID, { t: "toWatch", pid: PID });
      if (missing) hostAction(PID, { t: "allowMissing", on: true });
      toast("Đã tạo phòng " + engine.s.code + ". Giữ tab này mở suốt ván: máy này là máy chủ phòng.");
      return;
    }
    const code = (Q.get("room") || (KbsNet.mode === "room" ? store.sget("kbs-hostroom") || store.sget("kbs-room") : "") || "").toUpperCase(); if (!code) return;
    const hs = store.get("kbs-host-" + code, null);
    if (!SERVER && hs && (store.sget("kbs-hostroom") === code || hs.hostPid === PID)) { resumeHost(code); return; }
    const name = store.get("kbs-name", "");
    if (WATCH) { const n = name || "Quản lý"; store.set("kbs-name", n); unlock(); startClient(code, n, WATCH); return; } // từ trang quản lý bấm Vào xem: vào thẳng phòng
    if (store.sget("kbs-room") === code && name) startClient(code, name, WATCH);
  })();
  // điện thoại: giữ màn hình sáng khi đang trong phòng, quay lại trang thì nối lại ngay
  let wakeLock = null;
  function keepAwake() {
    if (!(host || client) || !navigator.wakeLock || document.visibilityState !== "visible" || wakeLock) return;
    navigator.wakeLock.request("screen").then((l) => { wakeLock = l; l.addEventListener("release", () => (wakeLock = null)); }).catch(() => {});
  }
  function onBack() {
    if (document.visibilityState === "hidden") return;
    try { host && host.wake(); client && client.wake(); } catch (e) {}
    keepAwake();
  }
  document.addEventListener("visibilitychange", onBack);
  addEventListener("pageshow", onBack);
  addEventListener("online", onBack);
  addEventListener("pointerdown", keepAwake);
  // ---------- Sảnh chờ: phòng cố định (slots.js) cho vụ có giới hạn phòng, phòng VIP cần mật khẩu ----------
  const SLOTS = SERVER && window.KBS_SLOTS && window.KBS_SLOTS[CASE.id];
  function askVip(code, msg, ok, cancel) {
    const n = code.replace(/^\D+/, "");
    const o = document.createElement("div"); o.className = "overlay"; o.style.zIndex = 9999;
    o.innerHTML = '<div class="panel" style="padding:22px;max-width:380px;text-align:center"><p style="font-size:17px;margin-top:0">🔑 Vào <b style="color:var(--gold)">VIP ' + esc(n) + '</b></p>' +
      '<p class="muted" style="font-size:13px;margin-top:0">Nhập mật khẩu phòng VIP</p>' +
      '<input type="text" class="input" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Mật khẩu" style="width:100%;font-size:18px;padding:10px;text-align:center;text-transform:uppercase">' +
      '<p data-err style="min-height:20px;margin:8px 0;color:#ff7b7b;font-size:13px"></p><div class="actions" style="justify-content:center"><button class="btn" data-no>Thôi</button><button class="btn primary" data-yes>Vào phòng</button></div></div>';
    const inp = o.querySelector("input"), err = o.querySelector("[data-err]");
    if (msg && !/cần mật khẩu/.test(msg)) err.textContent = msg;
    const go = () => { const v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); if (!v) { inp.focus(); return; } store.sset("kbs-vip-" + code, v); o.remove(); ok(); };
    o.querySelector("[data-yes]").onclick = go; inp.onkeydown = (e) => { if (e.key === "Enter") go(); };
    o.querySelector("[data-no]").onclick = () => { o.remove(); cancel && cancel(); };
    document.body.appendChild(o); setTimeout(() => inp.focus(), 50);
  }
  let sanhSum = null, sanhFilter = "all";
  function sanhRoom(code) {
    const r = sanhSum && sanhSum.rooms.find((x) => x.code === code);
    if (!r) return { code, st: "empty", n: 0, need: CASE.players };
    const st = r.phase < 0 ? (r.open ? "wait" : r.locked ? "lock" : "full") : r.final ? "end" : "play";
    return { code, st, n: r.phase < 0 ? r.seated : r.online, need: r.need, phaseName: r.phaseName, watchers: r.watchers || 0 };
  }
  function sanhCard(r, label, vip) {
    const lbl = { empty: "Trống", wait: "Đang chờ", full: "Đủ người", lock: "Đã khóa", play: "Đang chơi", end: "Vừa chơi xong" }[r.st];
    const seats = '<div class="seats">' + Array.from({ length: r.need }, (_, i) => '<span class="seat' + (i < r.n ? " f" : "") + '"></span>').join("") + "</div>";
    const key = vip ? "🔑 " : "";
    const btn = r.st === "empty" ? '<button class="btn small ' + (vip ? "gold" : "") + '" data-slot="' + r.code + '" data-new="1">' + key + "Mở phòng</button>"
      : r.st === "wait" ? '<button class="btn small gold" data-slot="' + r.code + '">' + key + "Vào (" + (r.need - r.n) + " ghế trống)</button>"
      : r.st === "play" && vip && r.watchers < 2 ? '<button class="btn small" data-slot="' + r.code + '">' + key + "👁 Xem (" + r.watchers + "/2)</button>"
      : r.st === "play" ? '<button class="btn small ghost" disabled>' + (vip ? "Đủ 2 người xem" : "Đang chơi") + "</button>"
      : '<button class="btn small ghost" disabled>' + (r.st === "end" ? "Sắp trống" : lbl) + "</button>";
    return '<div class="sroom' + (vip ? " vip" : "") + (r.st === "play" ? " playing" : "") + '"><div class="hd"><span class="no">' + label + '</span><span class="st ' + r.st + '">' + lbl + "</span></div>" + seats +
      '<div class="cnt"><b>' + r.n + "/" + r.need + "</b> người" + (r.st === "play" && r.phaseName ? " · " + esc(r.phaseName) : "") + "</div>" + btn + "</div>";
  }
  function renderSanh() {
    const el = $("#sanh"); if (!SLOTS || !el) return;
    const free = SLOTS.free.map(sanhRoom), vip = SLOTS.vip.map((v) => sanhRoom(v.code)), all = free.concat(vip);
    const cnt = (f) => all.filter(f).length;
    const pass = (r) => sanhFilter === "all" || (sanhFilter === "seat" ? r.st === "wait" || r.st === "empty" : sanhFilter === "play" ? r.st === "play" : r.st === "empty");
    const sus = CASE.characters.map((c, i) => '<div class="sus" style="--r:' + [-3, 2, -1, 3, -2, 1][i % 6] + 'deg"><div class="ph"' + (img("char-" + c.id) ? ' style="background-image:url(' + img("char-" + c.id) + ')"' : "") + "></div><b>" + esc(c.short) + "</b><span>" + esc(c.role.split(",")[0]) + "</span></div>").join("");
    const html = '<div class="sanh-hero"' + (img("cover") ? ' style="--cover:url(' + img("cover") + ')"' : "") + '><div class="txt"><span class="tag">Sảnh chờ</span><h2>' + esc(CASE.title) + '</h2><div class="muted">' + CASE.players + " người chơi · ~" + CASE.minutes + " phút · Chọn một phòng còn ghế để vào, đủ người thì chủ phòng bắt đầu ván.</div>" +
      '<div class="stats"><div class="stat"><b>' + (sanhSum ? sanhSum.online : "…") + '</b>người đang online</div><div class="stat"><b>' + cnt((r) => r.st === "play") + '</b>phòng đang chơi</div><div class="stat"><b>' + cnt((r) => r.st === "wait") + '</b>phòng đang chờ người</div><div class="stat"><b>' + cnt((r) => r.st === "empty") + "</b>phòng trống</div></div></div>" +
      '<div class="lineup-w"><div class="lineup-t">' + CASE.characters.length + ' nghi phạm</div><div class="lineup">' + sus + "</div></div></div>" +
      '<div class="sanh-name"><label for="sanhName">Tên của bạn</label><input id="sanhName" class="input" maxlength="24" placeholder="Ví dụ: Hoàng" autocomplete="nickname"></div>' +
      (SLOTS.vip.length ? '<h2 class="sec">👑 Phòng riêng tư <span class="crown">CÓ MẬT KHẨU</span></h2><p class="sub">Dành cho nhóm đủ ' + CASE.players + ' người tự chơi riêng' + (SLOTS.price ? ' · <b style="color:var(--gold)">' + esc(SLOTS.price) + "</b>" : "") + '. Nhập mật khẩu phòng để vào.' + (CASE.variantOf ? ' <b>' + Object.keys(CASE.variantOf).map((c) => "VIP " + c.replace(/\D/g, "")).join(", ") + ' là phần 2 « Hồ sơ mở lại »: đêm án mạng khác hẳn, hung thủ khác. Đã chơi phần 1 rồi? Hãy vào phòng này.</b>' : '') + '</p><div class="sgrid">' + vip.map((r, i) => sanhCard(r, "VIP " + (i + 1), true)).join("") + "</div>" : "") +
      '<h2 class="sec">🚪 Phòng thường <span class="dim">miễn phí</span></h2><div class="filters">' + [["all", "Tất cả"], ["seat", "Còn ghế"], ["play", "Đang chơi"], ["empty", "Trống"]].map(([k, t]) => '<button class="chip' + (sanhFilter === k ? " on" : "") + '" data-sfilter="' + k + '">' + t + "</button>").join("") + "</div>" +
      '<div class="sgrid">' + free.map((r, i) => (pass(r) ? sanhCard(r, "Phòng " + (i + 1)) : "")).join("") + "</div>" +
      '<div class="note">Mỗi phòng tối đa ' + CASE.players + ' người. Phòng đang chơi không nhận thêm người. Riêng phòng VIP cho tối đa 2 người xem (cần mật khẩu).</div>';
    if (el._html === html) return;
    const nm = document.activeElement && document.activeElement.id === "sanhName", val = $("#sanhName") ? $("#sanhName").value : $("#nameIn").value;
    el._html = html; el.innerHTML = html;
    const ni = $("#sanhName"); ni.value = val; ni.oninput = () => { $("#nameIn").value = ni.value; }; if (nm) { ni.focus(); ni.setSelectionRange(val.length, val.length); }
  }
  if (SLOTS) {
    $("#sanh").hidden = false; $("#caseCard").hidden = true; $("#lobbyBox").hidden = true; $("#createBtn").hidden = true;
    const orEl = document.querySelector(".join-box .or"); if (orEl) orEl.hidden = true;
    $("#nameIn").parentElement.hidden = true; // tên nhập ở sảnh chờ, ô dưới chỉ để vào bằng mã phòng / link mời
    document.querySelector(".join-box").insertAdjacentHTML("afterbegin", '<b style="font-size:14px">Có mã phòng hoặc được mời?</b>');
    document.querySelector(".home-grid").classList.add("solo");
    $("#nameIn").addEventListener("input", () => { const n = $("#sanhName"); if (n) n.value = $("#nameIn").value; });
    renderSanh();
    document.addEventListener("click", (e) => {
      const f = e.target.closest("[data-sfilter]"); if (f) { sanhFilter = f.dataset.sfilter; renderSanh(); return; }
      const b = e.target.closest("[data-slot]"); if (!b) return;
      const code = b.dataset.slot, create = !!b.dataset.new, isVip = SLOTS.vip.some((v) => v.code === code);
      const name = (($("#sanhName") || {}).value || "").trim() || $("#nameIn").value.trim();
      if (!name) { $("#homeErr").textContent = ""; const ni = $("#sanhName"); ni.focus(); ni.classList.add("need"); ni.placeholder = "Nhập tên trước đã"; return; }
      $("#nameIn").value = name; store.set("kbs-name", name);
      unlock();
      const go = () => {
        if (create && window.KBS_GOOGLE_CLIENT_ID) googleLogin().then((tok) => { if (tok) { AUTH = tok; startClient(code, name, null, true); } });
        else startClient(code, name, null, create);
      };
      if (isVip && !store.sget("kbs-vip-" + code)) askVip(code, "", go); else go();
    });
  }
  // ---------- Sảnh chung: số người truy cập, người đang chơi, phòng còn chỗ ----------
  let lobbyLast = "";
  function lobbyReport() {
    const v = ui.view, r = { kind: engine ? "host" : client ? (WATCH ? "watch" : "play") : "home", admin: !!(v && v.admin) };
    if (engine) {
      const st = engine.s, ph = engine.phaseDef();
      r.room = { code: st.code, caseId: CASE.id, title: CASE.title, phase: st.phase, phaseName: ph ? ph.name : "Phòng chờ", seated: st.order.length, need: CASE.players, locked: !!st.locked, final: !!(ph && ph.final),
        online: st.order.filter((x) => st.players[x].online).length + (engine.isWatcher(st.hostPid) ? 1 : 0) };
    }
    const j = JSON.stringify(r); if (j === lobbyLast) return; lobbyLast = j;
    KbsLobby.update(r);
  }
  function renderLobby(sum) {
    if (SLOTS) { sanhSum = sum; renderSanh(); }
    $("#lobbyStats").textContent = "🟢 " + sum.online + " người đang truy cập · 🎭 " + sum.playing + " người đang chơi · " + sum.rooms.filter((r) => r.phase >= 0 && !r.final).length + " ván đang diễn ra";
    // mọi phòng đang mở: phòng còn chỗ lên đầu và bấm vào được, phòng đang chơi/đầy/khóa chỉ hiện trạng thái
    const rank = (r) => (r.open ? 0 : r.phase < 0 ? 1 : r.final ? 3 : 2);
    const rooms = sum.rooms.slice().sort((a, b) => rank(a) - rank(b) || (b.seated - a.seated));
    const state = (r) => r.open ? "🟢 Đang chờ · " + r.seated + "/" + r.need + " người · thiếu " + (r.need - r.seated)
      : r.phase < 0 ? (r.seated >= r.need ? "🟡 Đủ người, sắp bắt đầu" : "🔒 Phòng đã khóa")
      : r.final ? "⚪ Vừa chơi xong" : "🔴 Đang chơi · " + esc(r.phaseName || "") + " · " + r.online + " người";
    const html = rooms.length ? rooms.map((r) => '<div class="lobby-room' + (r.open ? "" : " busy") + '"><div class="grow"><b>' + esc(r.code) + "</b> · " + esc(r.title) + '<br><span class="dim">' + state(r) + "</span></div>" +
        (r.open ? '<button class="btn small gold" data-lobby="' + esc(r.code) + '">Vào</button>' : '<button class="btn small ghost" disabled>' + (r.phase >= 0 && !r.final ? "Đang chơi" : "Không vào được") + "</button>") + "</div>").join("")
      : '<p class="dim" style="font-size:13px;margin:8px 0 0">Chưa có phòng nào đang mở. Tạo phòng mới để người khác vào ghép cùng nhé.</p>';
    const el = $("#lobbyRooms"); if (el._html !== html) { el._html = html; el.innerHTML = html; }
  }
  // nút ủng hộ tác giả
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act=donate],[data-act=donateClose],[data-act=copyAcc],#donate"); if (!b) return;
    const a = b.dataset.act;
    if (a === "donate") $("#donate").hidden = false;
    else if (a === "copyAcc") copyText("1027554055", "Đã chép số tài khoản Vietcombank 1027554055.");
    else if (a === "donateClose" || (b.id === "donate" && e.target === b)) $("#donate").hidden = true;
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-variant]"); if (!b) return;
    homeVariant = b.dataset.variant || "";
    store.set("kbs-variant-" + CASE.id, homeVariant);
    setVariant(homeVariant);
    renderHome();
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-case]"); if (!b || b.dataset.case === CASE.id) return;
    store.set("kbs-case", b.dataset.case);
    const u = new URL(location.href); u.searchParams.set("vu", b.dataset.case); location.href = u.toString();
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lobby]"); if (!b) return;
    $("#codeIn").value = b.dataset.lobby;
    if (!$("#nameIn").value.trim()) { $("#homeErr").textContent = "Nhập tên của bạn rồi bấm Vào phòng."; $("#nameIn").focus(); return; }
    $("#joinBtn").click();
  });
  lobbyReport(); KbsLobby.start(PID, renderLobby, {
    watch: WATCH || undefined,
    onSiteLock(msg) { if (!ui.view) showSiteGate("ask", msg); },
    onSiteOpen() { hideSiteGate(); },
    onSiteResult(ok, text) {
      if (ok) { if ($("#sgPass")) $("#sgPass").value = ""; hideSiteGate(); }
      else { if ($("#sgBtn")) $("#sgBtn").disabled = false; if ($("#sgErr")) $("#sgErr").textContent = text || "Mật khẩu không đúng."; if ($("#sgPass")) { $("#sgPass").select(); $("#sgPass").focus(); } }
    },
  });
  setInterval(lobbyReport, 3000);
  window.__kbs = { ui, get engine() { return engine; }, get host() { return host; }, get client() { return client; } }; // để thử nghiệm
})();
