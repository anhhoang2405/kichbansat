// Gọi thoại trong phòng: mỗi người nối thẳng âm thanh tới từng người khác (mạng lưới WebRTC qua PeerJS).
// Máy chủ phòng chỉ giữ danh sách ai đang bật thoại; âm thanh không đi qua máy chủ nào.
(function () {
  const V = {
    on: false, muted: false, me: null, code: null, peer: null, stream: null,
    calls: {}, // pid -> { call, audio, an, level }
    want: [], // pid những người đang bật thoại (lấy từ góc nhìn)
    levels: {}, // pid -> 0..1 độ to hiện tại
    onChange: null, onError: null,
  };
  let ctx = null, myAn = null, retryTimer = null, meterTimer = null;
  const vid = (code, pid) => KbsNet.PREFIX + "v-" + code + "-" + String(pid).replace(/[^a-zA-Z0-9]/g, "");
  const pidFromPeer = (peerId) => { const pre = KbsNet.PREFIX + "v-" + V.code + "-"; return peerId.indexOf(pre) === 0 ? peerId.slice(pre.length) : null; };

  function analyser(stream) {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      const src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser();
      an.fftSize = 512; src.connect(an);
      return an;
    } catch (e) { return null; }
  }
  function levelOf(an) {
    if (!an) return 0;
    const d = new Uint8Array(an.fftSize); an.getByteTimeDomainData(d);
    let sum = 0; for (let i = 0; i < d.length; i++) { const x = (d[i] - 128) / 128; sum += x * x; }
    return Math.min(1, Math.sqrt(sum / d.length) * 6);
  }

  async function join(code, pid) {
    if (V.on) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { fail("Trình duyệt này không hỗ trợ micro. Dùng Chrome, Edge hoặc Safari bản mới."); return false; }
    try {
      V.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (e) {
      fail(e && e.name === "NotAllowedError" ? "Bạn chưa cho phép dùng micro. Bấm biểu tượng ổ khóa cạnh thanh địa chỉ, cho phép Micro rồi thử lại." : "Không mở được micro (" + (e && e.name || "lỗi") + ").");
      return false;
    }
    V.on = true; V.muted = false; V.code = code; V.me = pid;
    myAn = analyser(V.stream);
    openPeer(0);
    clearInterval(retryTimer); retryTimer = setInterval(sync, 5000);
    clearInterval(meterTimer); meterTimer = setInterval(meter, 120);
    changed();
    return true;
  }
  function openPeer(attempt) {
    if (!V.on) return;
    const peer = (V.peer = new Peer(vid(V.code, V.me), KbsNet.peerConfig()));
    peer.on("open", () => sync());
    peer.on("call", (call) => {
      const pid = pidFromPeer(call.peer); if (!pid || !V.on) { try { call.close(); } catch (e) {} return; }
      drop(pid);
      call.answer(V.stream);
      attach(pid, call);
    });
    peer.on("error", (err) => {
      if (err.type === "unavailable-id") { // bản cũ của chính mình còn treo sau khi tải lại trang
        try { peer.destroy(); } catch (e) {}
        if (attempt < 6) setTimeout(() => openPeer(attempt + 1), 3000);
        else fail("Không vào được kênh thoại, thử tải lại trang.");
        return;
      }
      if (err.type === "peer-unavailable") { // người kia chưa sẵn sàng: lần đồng bộ sau gọi lại
        const m = String(err.message || "").match(/peer\s+(\S+)/i); const pid = m && pidFromPeer(m[1]); if (pid) drop(pid);
        return;
      }
      if (err.type === "network" || err.type === "server-error" || err.type === "socket-error" || err.type === "socket-closed") {
        setTimeout(() => { if (V.on && peer.disconnected && !peer.destroyed) try { peer.reconnect(); } catch (e) {} }, 3000);
      }
    });
    peer.on("disconnected", () => setTimeout(() => { if (V.on && !peer.destroyed) try { peer.reconnect(); } catch (e) {} }, 2000));
  }
  function attach(pid, call) {
    const c = (V.calls[pid] = { call, audio: null, an: null, at: Date.now() });
    call.on("stream", (remote) => {
      if (V.calls[pid] !== c) return;
      if (!c.audio) { c.audio = new Audio(); c.audio.autoplay = true; c.audio.playsInline = true; }
      c.audio.srcObject = remote;
      c.audio.play().catch(() => { if (V.onError) V.onError("blocked"); });
      c.an = analyser(remote);
      changed();
    });
    const end = () => { if (V.calls[pid] === c) { drop(pid); changed(); } };
    call.on("close", end); call.on("error", end);
    // không nối được sau 15 giây: bỏ, lần đồng bộ sau thử lại
    setTimeout(() => { if (V.calls[pid] === c && !c.audio) end(); }, 15000);
  }
  function drop(pid) {
    const c = V.calls[pid]; if (!c) return;
    delete V.calls[pid]; delete V.levels[pid];
    try { c.call.close(); } catch (e) {}
    if (c.audio) { c.audio.srcObject = null; c.audio.remove && c.audio.remove(); }
  }
  // gọi những người bật thoại mà mình chưa nối; quy ước: mã nhỏ hơn gọi mã lớn hơn để không gọi trùng
  function sync() {
    if (!V.on || !V.peer || !V.peer.open) return;
    Object.keys(V.calls).forEach((pid) => { if (V.want.indexOf(pid) < 0) drop(pid); });
    V.want.forEach((pid) => {
      if (pid === V.me || V.calls[pid] || V.me > pid) return;
      const call = V.peer.call(vid(V.code, pid), V.stream);
      if (call) attach(pid, call);
    });
  }
  function setPeers(pids) {
    V.want = pids.slice();
    if (V.on) sync();
  }
  function meter() {
    const lv = {};
    if (V.on && !V.muted) lv[V.me] = levelOf(myAn);
    Object.keys(V.calls).forEach((pid) => { lv[pid] = levelOf(V.calls[pid].an); });
    V.levels = lv;
    if (V.onLevels) V.onLevels(lv);
  }
  function setMuted(m) {
    V.muted = !!m;
    if (V.stream) V.stream.getAudioTracks().forEach((t) => (t.enabled = !V.muted));
    changed();
  }
  function leave() {
    if (!V.on) return;
    V.on = false;
    Object.keys(V.calls).forEach(drop);
    try { V.peer && V.peer.destroy(); } catch (e) {}
    if (V.stream) V.stream.getTracks().forEach((t) => t.stop());
    V.stream = null; V.peer = null; myAn = null; V.levels = {};
    clearInterval(retryTimer); clearInterval(meterTimer);
    if (V.onLevels) V.onLevels({});
    changed();
  }
  // bấm vào trang để bật lại âm thanh nếu trình duyệt chặn tự phát
  function resume() {
    if (ctx && ctx.state === "suspended") ctx.resume();
    Object.values(V.calls).forEach((c) => { if (c.audio && c.audio.paused) c.audio.play().catch(() => {}); });
  }
  function connectedCount() { return Object.values(V.calls).filter((c) => c.audio).length; }
  function changed() { if (V.onChange) V.onChange(); }
  function fail(t) { if (V.onError) V.onError(t); }

  window.addEventListener("beforeunload", leave);
  V.join = join; V.leave = leave; V.setMuted = setMuted; V.setPeers = setPeers; V.resume = resume; V.connectedCount = connectedCount;
  V.supported = () => KbsNet.mode === "p2p" && !!window.Peer;
  window.KbsVoice = V;
})();
