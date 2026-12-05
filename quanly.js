// Trang quản lý tổng: mọi máy chủ phòng tự gọi về đây, báo tình hình và nhận lệnh (sau khi kiểm tra mã quản lý).
(function () {
  const HASH = "2dc8f04c134cf788ebcaa72f4ed36a5c5e3556e35ccc48ec0f95559276339c07";
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sha256 = async (t) => { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(t))); return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join(""); };
  const Q = new URLSearchParams(location.search);
  let KEY = null, peer = null;
  const rooms = {}; // code -> { info, conn, at, gone }
  const sig = Q.get("signal");

  function log(t) { const el = $("#log"); el.innerHTML = "<div>" + new Date().toLocaleTimeString("vi-VN") + " · " + esc(t) + "</div>" + el.innerHTML; }

  async function login(k) {
    if (!k) return;
    if (KbsNet.mode !== "server" && (await sha256(k)) !== HASH) { $("#loginErr").textContent = "Mã quản lý không đúng."; return; } // có máy chủ: máy chủ tự kiểm mã
    KEY = k; try { localStorage.setItem("kbs-admin-key", k); } catch (e) {}
    $("#login").hidden = true; $("#main").hidden = false;
    open();
    setInterval(render, 1000);
    KbsLobby.update({ kind: "admin", admin: true });
    KbsLobby.start("quanly", (sum) => { $("#sVisit").textContent = sum.online; });
  }
  $("#loginBtn").onclick = () => login($("#keyIn").value.trim());
  $("#keyIn").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#loginBtn").click(); });
  $("#logoutBtn").onclick = () => { try { localStorage.removeItem("kbs-admin-key"); } catch (e) {} location.reload(); };
  try { const k = localStorage.getItem("kbs-admin-key"); if (k) login(k); } catch (e) {}

  function setNet(t, ok) { const el = $("#netState"); el.textContent = t; el.style.background = ok ? "rgba(60,160,90,.35)" : "rgba(180,60,60,.35)"; }

  // có máy chủ thật: hỏi thẳng máy chủ danh sách phòng và gửi lệnh qua máy chủ
  let sock = null;
  function openServer() {
    setNet("Đang kết nối…", false);
    sock = new KbsNet.Sock({
      onOpen() { sock.raw({ t: "admin", key: KEY }); },
      onStatus(s) { if (s === "lost") setNet("Mất kết nối với máy chủ, đang thử lại…", false); },
      onMessage(m) {
        if (m.t === "setKey") { $("#keyMsg").textContent = m.ok ? "✓ Đã đổi mã. Từ giờ đăng nhập và link xem bí mật dùng mã mới." : m.text; if (m.ok) { KEY = $("#newKey1").value; try { localStorage.setItem("kbs-admin-key", KEY); } catch (e) {} $("#newKey1").value = $("#newKey2").value = ""; } return; }
        if (m.t === "adminOk") { $("#keyBox").hidden = false; setNet("● Đang theo dõi mọi phòng trên máy chủ", true); log("Trang quản lý đã sẵn sàng."); return; }
        if (m.t === "adminErr") { // sai mã: về ô đăng nhập
          try { localStorage.removeItem("kbs-admin-key"); } catch (e) {}
          sock.close(); $("#main").hidden = true; $("#login").hidden = false; $("#loginErr").textContent = m.text; return;
        }
        if (m.t === "closed" && rooms[m.code]) { delete rooms[m.code]; log("Đã đóng phòng " + m.code + "."); render(); return; }
        if (m.t !== "rooms") return;
        const seen = {};
        (m.list || []).forEach((info) => { seen[info.code] = 1; if (!rooms[info.code]) log("Phòng " + info.code + " đang mở."); rooms[info.code] = { info, conn: { open: true }, at: Date.now(), gone: false }; });
        Object.keys(rooms).forEach((c) => { if (!seen[c]) delete rooms[c]; });
        render();
      },
    });
  }
  // đổi mã quản lý (chỉ khi có máy chủ): mã mới chỉ lưu dạng băm trên máy chủ
  $("#keyBtn").onclick = () => {
    const a = $("#newKey1").value, b = $("#newKey2").value;
    if (a.length < 10) { $("#keyMsg").textContent = "Mã mới phải dài ít nhất 10 ký tự."; return; }
    if (a !== b) { $("#keyMsg").textContent = "Hai lần nhập mã mới không khớp."; return; }
    if (!sock || !sock.send({ t: "setKey", key: KEY, newKey: a })) { $("#keyMsg").textContent = "Đang mất kết nối với máy chủ, thử lại sau."; return; }
    $("#keyMsg").textContent = "Đang đổi…";
  };
  function open() {
    if (KbsNet.mode === "server") { openServer(); return; }
    if (peer) try { peer.destroy(); } catch (e) {}
    setNet("Đang kết nối…", false);
    peer = new Peer(KbsNet.ADMIN_ID, KbsNet.peerConfig());
    peer.on("open", () => { setNet("● Đang nhận báo cáo từ các phòng", true); log("Trang quản lý đã sẵn sàng."); });
    peer.on("error", (err) => {
      if (err.type === "unavailable-id") { setNet("Trang quản lý đang mở ở tab hoặc máy khác. Đóng chỗ đó đi, trang này tự thử lại…", false); setTimeout(open, 8000); return; }
      if (/network|server-error|socket-error|socket-closed/.test(err.type)) { setNet("Mất kết nối, đang thử lại…", false); setTimeout(() => { if (peer.disconnected && !peer.destroyed) try { peer.reconnect(); } catch (e) {} else if (peer.destroyed) open(); }, 3000); }
    });
    peer.on("disconnected", () => { setNet("Mất kết nối, đang thử lại…", false); setTimeout(() => { if (!peer.destroyed) try { peer.reconnect(); } catch (e) {} }, 2000); });
    peer.on("connection", (conn) => {
      let code = null;
      conn.on("open", () => conn.send({ t: "auth", key: KEY }));
      conn.on("data", (m) => {
        if (m && m.t === "closed" && m.code && rooms[m.code]) { delete rooms[m.code]; log("Đã đóng phòng " + m.code + "."); render(); return; }
        if (!m || m.t !== "room" || !m.info || !m.info.code) return;
        if (code && code !== m.info.code) delete rooms[code];
        code = String(m.info.code);
        const r = rooms[code];
        if (!r || r.gone) log("Phòng " + code + " đã kết nối.");
        rooms[code] = { info: m.info, conn, at: Date.now(), gone: false };
        render();
      });
      conn.on("close", () => { if (code && rooms[code] && rooms[code].conn === conn) { rooms[code].gone = Date.now(); log("Mất liên lạc với phòng " + code + "."); render(); } });
      conn.on("error", () => {});
    });
  }

  function cmd(code, c) {
    const r = rooms[code]; if (!r || !r.conn || !r.conn.open) { alert("Phòng này đang mất liên lạc."); return; }
    if (sock) { if (!sock.send({ t: "cmd", code, cmd: c })) alert("Đang mất kết nối với máy chủ, thử lại sau ít giây."); return; }
    try { r.conn.send({ t: "cmd", cmd: c }); } catch (e) {}
  }
  const mmss = (ms) => { if (ms == null) return ""; const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function roomLink(code) {
    const u = new URL("index.html", location.href);
    u.searchParams.set("room", code); u.searchParams.set("xem", KEY);
    if (sig) u.searchParams.set("signal", sig);
    return u.toString();
  }

  let lastHtml = "";
  function render() {
    Object.keys(rooms).forEach((c) => { if (rooms[c].gone && Date.now() - rooms[c].gone > 120000) delete rooms[c]; });
    const list = Object.values(rooms).sort((a, b) => (a.gone ? 1 : 0) - (b.gone ? 1 : 0) || String(a.info.code).localeCompare(b.info.code));
    const live = list.filter((r) => !r.gone);
    $("#sRooms").textContent = live.length;
    $("#sPlaying").textContent = live.filter((r) => r.info.phase >= 0 && !r.info.final).length;
    $("#sOnline").textContent = live.reduce((n, r) => n + r.info.players.filter((p) => p.online).length + r.info.watchers.filter((w) => w.online && !w.admin && !w.host).length + (r.info.watchers.some((w) => w.host && w.online) ? 1 : 0), 0);
    $("#sVoice").textContent = live.reduce((n, r) => n + r.info.players.filter((p) => p.online && p.voice && !p.muted).length, 0);
    const html = !list.length ? '<div class="panel empty muted">Chưa có phòng nào đang mở. Khi ai đó tạo phòng, phòng sẽ hiện ở đây sau vài giây.</div>' : list.map((r) => {
      const i = r.info, playing = i.phase >= 0;
      const left = i.remaining == null ? "" : mmss(i.paused ? i.remaining : i.remaining - (Date.now() - r.at));
      const host = i.players.find((p) => p.host) || i.watchers.find((w) => w.host) || {};
      return '<div class="panel room' + (r.gone ? " gone" : "") + '">' +
        "<h3><span>Phòng " + esc(i.code) + "</span><span class='tag'>" + (r.gone ? "mất liên lạc" : esc(i.phaseName) + (playing ? " · " + (i.phase + 1) + "/" + i.total : "")) + "</span></h3>" +
        '<div class="dim" style="font-size:13px;margin:4px 0 8px">' + esc(i.title) + " · chủ phòng: " + esc(host.name || "?") + (i.owner ? " · tạo bởi " + esc(i.owner.name) + " (" + esc(i.owner.email) + ")" : "") + (left ? " · còn " + left : "") + (i.paused ? " · ⏸ đang dừng" : "") + (i.locked ? " · 🔒 đã khóa" : "") + "</div>" +
        (r.gone ? "" :
        '<div class="actions" style="gap:6px;margin-bottom:8px">' +
          '<a class="btn small primary" target="_blank" rel="noopener" href="' + esc(roomLink(i.code)) + '">🚪 Vào phòng</a>' +
          (playing && !i.final ? '<button class="btn small" data-c="' + esc(i.code) + '" data-a="pause">' + (i.paused ? "▶ Chạy tiếp" : "⏸ Tạm dừng") + "</button>" +
            '<button class="btn small" data-c="' + esc(i.code) + '" data-a="add">+5 phút</button>' +
            '<button class="btn small" data-c="' + esc(i.code) + '" data-a="next">⏭ Qua vòng</button>' : "") +
          '<button class="btn small ghost" data-c="' + esc(i.code) + '" data-a="lock">' + (i.locked ? "🔓 Mở khóa" : "🔒 Khóa phòng") + "</button>" +
          '<button class="btn small ghost" style="color:#f88" data-c="' + esc(i.code) + '" data-a="close">🗑 Đóng phòng</button>' +
          (i.owner ? '<button class="btn small ghost" style="color:#f88" data-c="' + esc(i.code) + '" data-a="banOwner" data-n="' + esc(i.owner.email) + '">⛔ Chặn người tạo phòng</button>' : "") +
        "</div>") +
        i.players.map((p) => '<div class="prow' + (p.online ? "" : " off") + '"><div class="nm">' + (p.host ? "👑 " : "") + esc(p.name) + "<small>" + (p.char ? esc(p.char) : "chưa chọn vai") + (p.online ? "" : " · mất kết nối") + "</small></div>" +
          (p.voice && p.online ? (p.muted ? '<span class="dim">🎙✕</span>' : "🎙") : "") +
          (!r.gone && p.voice && p.online && !p.muted ? ' <button class="btn small ghost" title="Tắt mic" data-c="' + esc(i.code) + '" data-a="muteP" data-p="' + esc(p.pid) + '">🔇</button>' : "") +
          (!r.gone && !p.host ? ' <button class="btn small ghost" title="Mời ra khỏi phòng" data-c="' + esc(i.code) + '" data-a="kick" data-p="' + esc(p.pid) + '" data-n="' + esc(p.name) + '">✕</button>' : "") + "</div>").join("") +
        (i.watchers.filter((w) => !w.admin).length ? '<div class="dim" style="font-size:12px;margin-top:6px">Người xem: ' + i.watchers.filter((w) => !w.admin).map((w) => esc(w.name) + (w.host ? " (chủ phòng)" : "") + (w.online ? "" : " · rớt")).join(", ") + "</div>" : "") +
        (i.watchers.some((w) => w.admin && w.online) ? '<div class="dim" style="font-size:12px">🗝 Bạn đang có mặt trong phòng này.</div>' : "") +
        (r.gone ? "" : '<div class="ann"><input class="input" maxlength="300" placeholder="Thông báo cho phòng này" data-ann="' + esc(i.code) + '"><button class="btn small gold" data-c="' + esc(i.code) + '" data-a="announce">Gửi</button></div>') +
        "</div>";
    }).join("");
    // không vẽ lại khi đang gõ thông báo, để khỏi mất chữ
    const typing = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.ann;
    if (html !== lastHtml && !typing) { lastHtml = html; $("#rooms").innerHTML = html; }
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const code = b.dataset.c, a = b.dataset.a, r = rooms[code]; if (!r) return;
    if (a === "pause") cmd(code, { t: "pause", on: !r.info.paused });
    else if (a === "add") cmd(code, { t: "add" });
    else if (a === "next") { if (confirm("Chuyển phòng " + code + " sang vòng tiếp theo?")) cmd(code, { t: "next" }); }
    else if (a === "lock") cmd(code, { t: "lock", on: !r.info.locked });
    else if (a === "close") { if (confirm("Đóng hẳn phòng " + code + "? Mọi người trong phòng sẽ bị đưa về trang chủ, ván đang chơi mất luôn.")) closeRoom(code); }
    else if (a === "banOwner") { if (confirm("Chặn tài khoản " + b.dataset.n + "? Tài khoản này sẽ không tạo phòng được nữa, phòng " + code + " bị đóng.")) cmd(code, { t: "banOwner" }); }
    else if (a === "muteP") cmd(code, { t: "muteP", pid: b.dataset.p });
    else if (a === "kick") { if (confirm("Mời " + b.dataset.n + " ra khỏi phòng " + code + "? Máy đó sẽ không vào lại được phòng này.")) cmd(code, { t: "kick", pid: b.dataset.p }); }
    else if (a === "announce") {
      const inp = document.querySelector('[data-ann="' + code + '"]'); const t = inp && inp.value.trim(); if (!t) return;
      cmd(code, { t: "announce", text: t }); inp.value = ""; inp.blur(); log("Đã gửi thông báo tới phòng " + code + ".");
    }
  });
  try { $("#newName").value = localStorage.getItem("kbs-admin-name") || ""; } catch (e) {}
  $("#newBtn").onclick = () => {
    const name = $("#newName").value.trim() || "Quản lý";
    try { localStorage.setItem("kbs-admin-name", name); } catch (e) {}
    const u = new URL("index.html", location.href);
    u.searchParams.set("tao", "1"); u.searchParams.set("ten", name);
    if ($("#newWatch").checked) u.searchParams.set("chixem", "1");
    if ($("#newMissing").checked) u.searchParams.set("thieu", "1");
    if (sig) { u.searchParams.set("signal", sig); u.searchParams.set("dev", "1"); }
    window.open(u.toString(), "_blank");
    log("Đã mở tab tạo phòng mới.");
  };
  // đóng phòng. Máy chủ phòng chạy bản cũ (chưa biết lệnh đóng): mời hết người ra và khóa phòng
  function closeRoom(code) {
    const r = rooms[code]; if (!r) return;
    cmd(code, { t: "close" });
    if ((r.info.ver || 1) < 2) {
      cmd(code, { t: "lock", on: true });
      r.info.players.filter((p) => !p.host).forEach((p) => cmd(code, { t: "kick", pid: p.pid }));
      cmd(code, { t: "announce", text: "Quản lý đã đóng phòng này. Chủ phòng vui lòng tắt trang hoặc tải lại trang." });
      log("Phòng " + code + " chạy bản cũ: đã mời hết người chơi ra và khóa phòng. Phòng biến mất khi chủ phòng tắt trang.");
    } else log("Đang đóng phòng " + code + "…");
  }
  // dọn phòng bỏ hoang: phòng chờ chỉ còn 0-1 người trực tuyến
  const idle = () => Object.values(rooms).filter((r) => !r.gone && r.info.phase < 0 && r.info.players.filter((p) => p.online).length + r.info.watchers.filter((w) => w.online && !w.admin && !w.host).length <= 1);
  $("#cleanBtn").onclick = () => {
    const list = idle(); if (!list.length) { alert("Không có phòng chờ nào bỏ hoang."); return; }
    if (!confirm("Đóng " + list.length + " phòng chờ chỉ có 1 người (" + list.map((r) => r.info.code).join(", ") + ")?")) return;
    list.forEach((r) => closeRoom(r.info.code)); log("Đang đóng " + list.length + " phòng bỏ hoang.");
  };
  $("#annAllBtn").onclick = () => {
    const t = $("#annAll").value.trim(); if (!t) return;
    const live = Object.keys(rooms).filter((c) => !rooms[c].gone);
    live.forEach((c) => cmd(c, { t: "announce", text: t }));
    $("#annAll").value = ""; log("Đã gửi thông báo tới " + live.length + " phòng.");
  };
})();
