// Kết nối nhiều người chơi qua WebRTC (PeerJS). Người tạo phòng là máy chủ kiêm quản trò.
// Không cần máy chủ riêng: dùng dịch vụ kết nối công khai của PeerJS. ?signal=host:port để dùng máy chủ riêng.
(function () {
  const PREFIX = "kbsvn-v1-";

  function peerConfig() {
    const q = new URLSearchParams(location.search);
    const cfg = {
      debug: 1,
      config: {
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" },
          { urls: "stun:stun.cloudflare.com:3478" },
        ],
      },
    };
    const sig = q.get("signal");
    if (sig) {
      const [host, port] = sig.split(":");
      Object.assign(cfg, { host, port: Number(port || 9000), path: "/", secure: location.protocol === "https:" && !/^(localhost|127\.)/.test(host) });
    }
    // Cho phép cấu hình TURN qua window.KBS_TURN (mảng iceServers) để chơi qua mạng 4G/khắt khe.
    if (window.KBS_TURN) cfg.config.iceServers = cfg.config.iceServers.concat(window.KBS_TURN);
    return cfg;
  }

  function randomCode() {
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let s = "";
    for (let i = 0; i < 5; i++) s += A[Math.floor(Math.random() * A.length)];
    return s;
  }

  // ---------- Máy chủ phòng ----------
  function Host(code, handlers) {
    this.code = code; this.h = handlers; this.conns = {}; // pid -> conn
    this.open();
  }
  Host.prototype.open = function () {
    const self = this;
    if (this.peer) try { this.peer.destroy(); } catch (e) {}
    const peer = (this.peer = new Peer(PREFIX + this.code, peerConfig()));
    peer.on("open", () => self.h.onOpen && self.h.onOpen());
    peer.on("error", (err) => {
      if (err.type === "unavailable-id") return self.h.onError && self.h.onError("code-taken", err);
      if (err.type === "network" || err.type === "server-error" || err.type === "socket-error" || err.type === "socket-closed") {
        self.h.onError && self.h.onError("network", err);
        setTimeout(() => { if (peer.disconnected && !peer.destroyed) try { peer.reconnect(); } catch (e) {} }, 3000);
        return;
      }
      console.warn("peer error", err.type, err);
    });
    peer.on("disconnected", () => setTimeout(() => { if (!peer.destroyed) try { peer.reconnect(); } catch (e) {} }, 2000));
    peer.on("connection", (conn) => {
      let pid = null;
      conn.on("data", (msg) => {
        if (!msg || typeof msg !== "object") return;
        if (msg.t === "hello") {
          pid = String(msg.pid || "").slice(0, 40); if (!pid) return;
          if (self.conns[pid] && self.conns[pid] !== conn) try { self.conns[pid].close(); } catch (e) {}
          self.conns[pid] = conn;
          self.h.onHello(pid, msg.name, conn);
          return;
        }
        if (pid && self.conns[pid] === conn) self.h.onMessage(pid, msg);
      });
      conn.on("close", () => { if (pid && self.conns[pid] === conn) { delete self.conns[pid]; self.h.onLeave(pid); } });
      conn.on("error", () => {});
    });
  };
  Host.prototype.send = function (pid, msg) {
    const c = this.conns[pid]; if (c && c.open) try { c.send(msg); } catch (e) {}
  };
  Host.prototype.reject = function (conn, text) { try { conn.send({ t: "rejected", text }); setTimeout(() => conn.close(), 500); } catch (e) {} };
  Host.prototype.close = function () { try { this.peer.destroy(); } catch (e) {} };

  // ---------- Người chơi ----------
  function Client(code, pid, name, handlers) {
    this.code = code; this.pid = pid; this.name = name; this.h = handlers; this.closed = false; this.retry = 0;
    this.start();
  }
  Client.prototype.start = function () {
    const self = this;
    const peer = (this.peer = new Peer(peerConfig()));
    peer.on("open", () => self.connect());
    peer.on("error", (err) => {
      if (err.type === "peer-unavailable") { self.h.onStatus("missing"); self.scheduleRetry(); return; }
      if (err.type === "network" || err.type === "server-error" || err.type === "socket-error") { self.h.onStatus("network"); self.scheduleRetry(true); return; }
      console.warn("peer error", err.type, err);
    });
    peer.on("disconnected", () => { if (!self.closed) setTimeout(() => { try { peer.reconnect(); } catch (e) {} }, 2000); });
  };
  Client.prototype.connect = function () {
    const self = this; if (this.closed) return;
    this.h.onStatus("connecting");
    const conn = (this.conn = this.peer.connect(PREFIX + this.code, { reliable: true, serialization: "json" }));
    const timer = setTimeout(() => { if (!conn.open) { try { conn.close(); } catch (e) {} self.scheduleRetry(); } }, 12000);
    conn.on("open", () => {
      clearTimeout(timer); self.retry = 0;
      conn.send({ t: "hello", pid: self.pid, name: self.name });
      self.h.onStatus("online");
    });
    conn.on("data", (msg) => self.h.onMessage(msg));
    conn.on("close", () => { clearTimeout(timer); if (!self.closed) { self.h.onStatus("lost"); self.scheduleRetry(); } });
    conn.on("error", () => {});
  };
  Client.prototype.scheduleRetry = function (newPeer) {
    const self = this; if (this.closed || this.retryTimer) return;
    const wait = Math.min(10000, 1500 * Math.pow(1.5, this.retry++));
    this.retryTimer = setTimeout(() => {
      self.retryTimer = null; if (self.closed) return;
      if (newPeer || self.peer.destroyed) { try { self.peer.destroy(); } catch (e) {} self.start(); }
      else if (self.peer.disconnected) { try { self.peer.reconnect(); } catch (e) {} setTimeout(() => self.connect(), 1500); }
      else self.connect();
    }, wait);
  };
  Client.prototype.send = function (msg) { if (this.conn && this.conn.open) { this.conn.send(msg); return true; } return false; };
  Client.prototype.close = function () { this.closed = true; try { this.peer.destroy(); } catch (e) {} };

  window.KbsNet = { Host, Client, randomCode };
})();
