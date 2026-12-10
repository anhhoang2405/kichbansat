// Máy chủ ván chơi Kịch bản sát.
// Giữ mọi phòng và chạy luật chơi (engine.js) ngay trên máy chủ: người tạo phòng tắt trang thì phòng vẫn sống.
// Trình duyệt nối tới đây bằng WebSocket. Thoại đi qua LiveKit (cài cùng máy), máy chủ này chỉ cấp vé vào kênh thoại.
//
// Biến môi trường:
//   PORT            cổng nghe (mặc định 8787)
//   DATA_DIR        nơi lưu phòng để khởi động lại không mất ván (mặc định ./data)
//   LIVEKIT_URL     địa chỉ wss:// của LiveKit cho trình duyệt (bỏ trống = tắt thoại)
//   LIVEKIT_KEY, LIVEKIT_SECRET   khóa API của LiveKit
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { WebSocketServer } = require("ws");

const ROOT = path.join(__dirname, "..");
const { Engine, createState, applyVariant } = require(path.join(ROOT, "engine.js"));
const PORT = Number(process.env.PORT || 8787);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const LK = { url: process.env.LIVEKIT_URL || "", key: process.env.LIVEKIT_KEY || "", secret: process.env.LIVEKIT_SECRET || "" };
const MAX_CASE_BYTES = 3 * 1024 * 1024;
const HOST = process.env.HOST || "127.0.0.1"; // chỉ nghe trong máy, mọi kết nối từ ngoài đi qua Caddy (HTTPS)
const LIMIT = { rooms: 500, createPerHour: 20, socketsPerIp: 40, msgsPer5s: 60 };

// mã người xem/quản lý: chỉ lưu dạng băm trong app.js, máy chủ đọc từ đó để khỏi phải sửa hai nơi
function readWatchHash() {
  try { const m = fs.readFileSync(path.join(ROOT, "app.js"), "utf8").match(/WATCH_HASH\s*=\s*"([0-9a-f]{64})"/); if (m) return m[1]; } catch (e) {}
  return null;
}
let WATCH_HASH = readWatchHash();
const sha256 = (t) => crypto.createHash("sha256").update(String(t)).digest("hex");
// Mã quản lý (cũng là mã người xem bí mật): sau khi quản lý đổi mã trên trang quản lý, mã chỉ lưu dạng băm scrypt
// trong DATA_DIR/admin.json trên máy chủ (không nằm trong code công khai). Chưa đổi lần nào thì dùng mã cũ (băm trong app.js).
const ADMIN_FILE = path.join(DATA_DIR, "admin.json");
function adminRecord() { try { return JSON.parse(fs.readFileSync(ADMIN_FILE, "utf8")); } catch (e) { return null; } }
function okKey(k) {
  if (!k || typeof k !== "string" || k.length > 200) return false;
  const rec = adminRecord();
  if (rec && rec.salt && rec.hash) {
    const h = crypto.scryptSync(k, Buffer.from(rec.salt, "base64"), 32, { N: 16384, r: 8, p: 1 });
    return crypto.timingSafeEqual(h, Buffer.from(rec.hash, "base64"));
  }
  WATCH_HASH = readWatchHash() || WATCH_HASH;
  return !!(WATCH_HASH && sha256(k) === WATCH_HASH);
}
function setKey(k) {
  const salt = crypto.randomBytes(16), hash = crypto.scryptSync(k, salt, 32, { N: 16384, r: 8, p: 1 });
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(ADMIN_FILE, JSON.stringify({ salt: salt.toString("base64"), hash: hash.toString("base64"), at: new Date().toISOString() }), { mode: 0o600 });
}
// nhập sai mã nhiều lần: khóa địa chỉ đó 15 phút
const fails = new Map(); // ip -> { n, first, until }
function blocked(ip) { const f = fails.get(ip); return !!(f && f.until && f.until > Date.now()); }
function failed(ip) {
  const now = Date.now(); let f = fails.get(ip);
  if (!f || now - f.first > 10 * 60e3) f = { n: 0, first: now, until: 0 };
  if (++f.n >= 5) { f.until = now + 15 * 60e3; log("khóa " + ip + " 15 phút vì nhập sai mã nhiều lần"); }
  fails.set(ip, f);
}
function checkKey(ws, k) {
  if (blocked(ws.ip)) return "blocked";
  if (okKey(k)) return "ok";
  failed(ws.ip); return "bad";
}
const BLOCKED_TEXT = "Nhập sai mã quá nhiều lần. Thử lại sau 15 phút.";

// ================= KHÓA TRUY CẬP WEB (bật/tắt từ trang quản lý, lưu ở DATA_DIR/site.json) =================
const SITE_FILE = path.join(DATA_DIR, "site.json");
let siteCache = null;
function siteData() {
  if (siteCache) return siteCache;
  try { siteCache = JSON.parse(fs.readFileSync(SITE_FILE, "utf8")); } catch (e) { siteCache = { locked: false, ver: 0 }; }
  return siteCache;
}
function siteSave(d) {
  siteCache = d;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SITE_FILE, JSON.stringify(d), { mode: 0o600 });
}
function siteHasPass(d) { d = d || siteData(); return !!(d && d.salt && d.hash); }
function siteInfo() { const d = siteData(); return { locked: !!d.locked, hasPass: siteHasPass(d), at: d.at || "" }; }
function siteSign(d) {
  if (!d || !d.secret) return "";
  const sig = crypto.createHmac("sha256", Buffer.from(d.secret, "base64")).update("kbs-site:" + (d.ver || 0)).digest("hex");
  return (d.ver || 0) + "." + sig;
}
function siteTokenOk(tok) {
  const d = siteData();
  if (!d.locked) return true;
  if (!tok || typeof tok !== "string" || !d.secret) return false;
  const expected = siteSign(d);
  const a = Buffer.from(tok), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function siteCheckPass(ws, p) {
  if (blocked(ws.ip)) return "blocked";
  const d = siteData();
  if (!siteHasPass(d) || !p || typeof p !== "string" || p.length > 200) { failed(ws.ip); return "bad"; }
  const h = crypto.scryptSync(p.trim(), Buffer.from(d.salt, "base64"), 32, { N: 16384, r: 8, p: 1 });
  if (crypto.timingSafeEqual(h, Buffer.from(d.hash, "base64"))) return "ok";
  failed(ws.ip); return "bad";
}
function siteSetPass(custom) {
  const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; let p = "";
  if (custom) p = String(custom).trim().slice(0, 60);
  else { for (let i = 0; i < 8; i++) p += A[crypto.randomInt(A.length)]; p = p.slice(0, 4) + "-" + p.slice(4); }
  const d = Object.assign({}, siteData());
  const salt = crypto.randomBytes(16), hash = crypto.scryptSync(p, salt, 32, { N: 16384, r: 8, p: 1 });
  d.salt = salt.toString("base64"); d.hash = hash.toString("base64");
  if (!d.secret) d.secret = crypto.randomBytes(32).toString("base64");
  d.ver = (d.ver || 0) + 1; d.at = new Date().toISOString();
  siteSave(d);
  return p;
}
function broadcastSiteLock() {
  const info = siteInfo();
  adminBroadcast(Object.assign({ t: "siteLock" }, info));
  sockets.forEach((ws) => {
    if (ws.isAdmin || ws.siteBypass || ws.room) return;
    if (info.locked) {
      if (!siteTokenOk(ws.siteToken)) { ws.wantLobby = false; ws.lastSum = null; ws.siteLocked = true; sendWs(ws, { t: "needSitePass" }); }
    } else if (ws.siteLocked) {
      ws.siteLocked = false; sendWs(ws, { t: "siteOpen" });
    }
  });
}

// ================= ĐĂNG NHẬP GOOGLE (bắt buộc với người tạo phòng nếu config.js có KBS_GOOGLE_CLIENT_ID) =================
let gcid = { v: "", at: 0 };
function googleClientId() {
  if (Date.now() - gcid.at < 60e3) return gcid.v;
  let v = process.env.GOOGLE_CLIENT_ID || "";
  if (!v) try { const m = fs.readFileSync(path.join(ROOT, "config.js"), "utf8").match(/KBS_GOOGLE_CLIENT_ID\s*=\s*"([^"]*)"/); if (m) v = m[1]; } catch (e) {}
  gcid = { v, at: Date.now() }; return v;
}
const CERTS_URL = process.env.GOOGLE_CERTS_URL || "https://www.googleapis.com/oauth2/v3/certs";
let certs = { keys: [], at: 0 };
async function googleKeys(force) {
  if (!force && certs.keys.length && Date.now() - certs.at < 3600e3) return certs.keys;
  const r = await fetch(CERTS_URL); certs = { keys: (await r.json()).keys || [], at: Date.now() }; return certs.keys;
}
// kiểm vé đăng nhập (ID token) Google: đúng chữ ký của Google, đúng ứng dụng của mình, còn hạn
async function verifyGoogle(tok) {
  const parts = String(tok || "").split("."); if (parts.length !== 3) throw new Error("bad");
  const head = JSON.parse(Buffer.from(parts[0], "base64url")), body = JSON.parse(Buffer.from(parts[1], "base64url"));
  let k = (await googleKeys()).find((x) => x.kid === head.kid);
  if (!k) k = (await googleKeys(true)).find((x) => x.kid === head.kid);
  if (!k || head.alg !== "RS256") throw new Error("key");
  const ok = crypto.verify("RSA-SHA256", Buffer.from(parts[0] + "." + parts[1]), crypto.createPublicKey({ key: k, format: "jwk" }), Buffer.from(parts[2], "base64url"));
  if (!ok) throw new Error("sig");
  if (body.aud !== googleClientId()) throw new Error("aud");
  if (!["accounts.google.com", "https://accounts.google.com"].includes(body.iss)) throw new Error("iss");
  if (!(body.exp * 1000 > Date.now())) throw new Error("exp");
  return { sub: String(body.sub), email: String(body.email || ""), name: String(body.name || "").slice(0, 60) };
}
// tài khoản bị quản lý chặn tạo phòng
const BANNED_FILE = path.join(DATA_DIR, "banned.json");
function bannedAccounts() { try { return JSON.parse(fs.readFileSync(BANNED_FILE, "utf8")); } catch (e) { return {}; } }
function banAccount(acc) { const b = bannedAccounts(); b[acc.sub] = { email: acc.email, at: new Date().toISOString() }; fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(BANNED_FILE, JSON.stringify(b)); }

// ================= SẢNH CHỜ: phòng cố định (slots.js) =================
// Vụ có mục trong slots.js chỉ chơi ở các mã phòng đó; phòng VIP cần mật khẩu (so với băm scrypt) mới vào được.
let slotCfg = { v: {}, at: 0 };
function slots() {
  if (Date.now() - slotCfg.at < 30e3) return slotCfg.v;
  let v = slotCfg.v;
  try { const m = fs.readFileSync(path.join(ROOT, "slots.js"), "utf8").match(/KBS_SLOTS\s*=\s*(\{[\s\S]*\})\s*;/); v = m ? JSON.parse(m[1]) : {}; } catch (e) {}
  slotCfg = { v, at: Date.now() }; return v;
}
function slotOf(code) {
  const all = slots();
  for (const id of Object.keys(all)) {
    const S = all[id];
    if ((S.free || []).includes(code)) return { caseId: id, vip: null };
    const v = (S.vip || []).find((x) => x.code === code); if (v) return { caseId: id, vip: v };
  }
  return null;
}
// mật khẩu VIP đổi trên trang quản lý: lưu ở DATA_DIR/vip.json (băm scrypt), đè lên mật khẩu trong slots.js
const VIP_FILE = path.join(DATA_DIR, "vip.json");
function vipData() { try { return JSON.parse(fs.readFileSync(VIP_FILE, "utf8")); } catch (e) { return {}; } }
function vipSave(d) { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(VIP_FILE, JSON.stringify(d), { mode: 0o600 }); }
function vipNewPass(code, custom) {
  const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; let p = "";
  // quản lý tự đặt: chỉ giữ chữ không dấu và số, không phân biệt hoa thường (giống lúc kiểm tra)
  if (custom) p = String(custom).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 40);
  else for (let i = 0; i < 8; i++) p += A[crypto.randomInt(A.length)];
  const salt = crypto.randomBytes(16), hash = crypto.scryptSync(p, salt, 32, { N: 16384, r: 8, p: 1 });
  const d = vipData(); d[code] = Object.assign({}, d[code], { salt: salt.toString("base64"), hash: hash.toString("base64"), passAt: new Date().toISOString() }); vipSave(d);
  return custom ? p : p.slice(0, 4) + "-" + p.slice(4);
}
// thông tin phòng cố định cho trang quản lý (không gửi mã băm)
function slotsForAdmin() {
  const all = slots(), d = vipData(), out = {};
  Object.keys(all).forEach((id) => { const S = all[id]; out[id] = { price: S.price || "", free: S.free || [], vip: (S.vip || []).map((v) => ({ code: v.code, note: (d[v.code] && d[v.code].note) || "", noteAt: (d[v.code] && d[v.code].noteAt) || "", passAt: (d[v.code] && d[v.code].passAt) || "" })) }; });
  return out;
}
function vipOk(ws, v, pass) {
  if (blocked(ws.ip)) return "blocked";
  const o = vipData()[v.code]; if (o && o.hash) v = Object.assign({}, v, { salt: o.salt, hash: o.hash });
  const p = String(pass || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 40);
  if (p) {
    const h = crypto.scryptSync(p, Buffer.from(v.salt, "base64"), 32, { N: 16384, r: 8, p: 1 });
    if (crypto.timingSafeEqual(h, Buffer.from(v.hash, "base64"))) return "ok";
  }
  failed(ws.ip); return "bad";
}

const rooms = new Map(); // code -> Room
const creates = new Map(); // ip -> [thời điểm tạo phòng]
const sockets = new Set();
let dirty = false;

// ================= PHÒNG =================
function Room(code, caseData, state) {
  this.code = code; this.caseData = caseData;
  this.engine = new Engine(caseData, state);
  this.conns = {}; // pid -> ws
  this.lastView = {};
  this.aloneSince = Date.now();
}
Room.prototype.send = function (pid, msg) {
  const ws = this.conns[pid]; if (!ws || ws.readyState !== 1) return;
  if (msg.t === "view") { const j = JSON.stringify(msg.view); if (this.lastView[pid] === j) return; this.lastView[pid] = j; }
  sendWs(ws, msg);
};
Room.prototype.sync = function () {
  const e = this.engine, fx = e.takeFx(), pids = e.s.order.concat(e.watcherIds());
  fx.forEach((f) => (f.to ? [f.to] : pids).forEach((p) => { if (p !== f.except) this.send(p, { t: "fx", fx: f }); }));
  pids.forEach((p) => { if (this.conns[p]) this.send(p, { t: "view", view: e.viewFor(p) }); });
  dirty = true;
};
Room.prototype.reject = function (pid, text) {
  const ws = this.conns[pid]; if (!ws) return;
  sendWs(ws, { t: "rejected", text });
  delete this.conns[pid]; ws.room = null;
  setTimeout(() => { try { ws.close(); } catch (e) {} }, 500);
};
const VIP_WATCH_MAX = 2;
// người xem thường (không tính quản lý xem bí mật và chủ phòng đang xem)
Room.prototype.watchCount = function () { const s = this.engine.s; return Object.values(s.watchers || {}).filter((w) => !w.secret && w.pid !== s.hostPid).length; };
Room.prototype.onlineOthers = function () {
  const s = this.engine.s;
  return s.order.filter((x) => s.players[x].online).length + Object.values(s.watchers || {}).filter((w) => w.online && !w.secret).length;
};
// người nhận quyền chủ phòng: ưu tiên người chơi đang kết nối, rồi người xem thường (không chọn quản lý bí mật)
Room.prototype.pickHeir = function (except) {
  const s = this.engine.s, live = (pid) => pid !== except && this.conns[pid];
  return s.order.find((pid) => s.players[pid].online && live(pid)) || Object.values(s.watchers || {}).filter((w) => !w.secret && w.online && live(w.pid)).map((w) => w.pid)[0] || null;
};
Room.prototype.info = function () {
  const e = this.engine, s = e.s, ph = e.phaseDef(), C = this.caseData;
  return {
    ver: 2, code: s.code, caseId: C.id, title: C.title, phase: s.phase, phaseName: ph ? ph.name : "Phòng chờ", total: C.phases.length,
    remaining: e.remaining(), paused: !!s.paused, locked: !!s.locked, missingOk: !!(s.allowMissing && s.adminMissing), need: C.players, final: !!(ph && ph.final),
    players: s.order.map((pid) => { const p = s.players[pid], ch = p.charId && C.characters.find((x) => x.id === p.charId); return { pid, name: p.name, char: ch ? ch.name : "", online: !!p.online, voice: !!p.voice, muted: !!p.muted, host: pid === s.hostPid }; }),
    watchers: Object.values(s.watchers || {}).map((w) => ({ pid: w.pid, name: w.name, online: !!w.online, admin: !!w.secret, host: w.pid === s.hostPid })),
    owner: s.owner ? { name: s.owner.name, email: s.owner.email } : null,
  };
};
function closeRoom(room, text) {
  Object.keys(room.conns).forEach((pid) => room.reject(pid, text || "Phòng " + room.code + " đã đóng."));
  rooms.delete(room.code); dirty = true;
  adminBroadcast({ t: "closed", code: room.code });
}

// ================= NGƯỜI VÀO PHÒNG =================
async function onHello(ws, msg) {
  const code = String(msg.room || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
  const pid = String(msg.pid || "").slice(0, 40), pname = String(msg.name || "").slice(0, 24);
  if (!code || !pid) return sendWs(ws, { t: "rejected", text: "Thiếu mã phòng." });
  let room = rooms.get(code);
  const inRoom = !!(room && (room.engine.s.players[pid] || room.engine.isWatcher(pid)));
  if (siteData().locked && !msg.watch && !inRoom && !siteTokenOk(msg.siteToken)) {
    return sendWs(ws, { t: "needSitePass", text: "Website đang khóa riêng tư. Hãy nhập mật khẩu để truy cập." });
  }
  const slot = slotOf(code);
  if (slot && room && room.onlineOthers() === 0 && Date.now() - room.aloneSince > 20000 && (room.engine.s.phase < 0 || (room.engine.phaseDef() || {}).final)) { closeRoom(room); room = null; } // phòng cố định bỏ trống: dọn để mở ván mới
  if (slot && slot.vip && !msg.watch && !(room && (room.engine.s.players[pid] || room.engine.isWatcher(pid)))) {
    const ck = vipOk(ws, slot.vip, msg.vip);
    if (ck !== "ok") return sendWs(ws, { t: "needVip", text: ck === "blocked" ? BLOCKED_TEXT : msg.vip ? "Sai mật khẩu phòng VIP." : "Phòng VIP cần mật khẩu." });
  }
  let account = null;
  if (!room) {
    if (!msg.create) return sendWs(ws, { t: "rejected", text: "Không tìm thấy phòng " + code + ". Kiểm tra lại mã, hoặc phòng đã đóng." });
    const c = msg.create;
    if (!c || typeof c !== "object" || !c.id || !Array.isArray(c.phases) || !Array.isArray(c.characters) || !c.cards) return sendWs(ws, { t: "rejected", text: "Dữ liệu vụ án không hợp lệ." });
    if (JSON.stringify(c).length > MAX_CASE_BYTES) return sendWs(ws, { t: "rejected", text: "Vụ án quá lớn." });
    if (slot ? slot.caseId !== c.id : slots()[c.id]) return sendWs(ws, { t: "rejected", text: "Vụ án này chỉ chơi ở các phòng có sẵn trong sảnh chờ. Tải lại trang rồi chọn phòng nhé." });
    if (googleClientId()) { // bắt người tạo phòng đăng nhập Google
      try { account = await verifyGoogle(msg.auth); } catch (e) { return sendWs(ws, { t: "needLogin", text: "Cần đăng nhập Google để tạo phòng." }); }
      if (bannedAccounts()[account.sub]) return sendWs(ws, { t: "rejected", text: "Tài khoản này đã bị chặn tạo phòng." });
      if (rooms.has(code) && !slot) return sendWs(ws, { t: "taken" });
    }
  }
  if (!room && rooms.has(code)) room = rooms.get(code); // phòng cố định vừa được người khác mở trong lúc chờ đăng nhập
  if (!room) {
    const c = msg.create;
    if (rooms.size >= LIMIT.rooms) return sendWs(ws, { t: "rejected", text: "Máy chủ đang quá nhiều phòng, thử lại sau ít phút." });
    const now = Date.now(), cr = (creates.get(ws.ip) || []).filter((t) => now - t < 3600e3);
    if (cr.length >= LIMIT.createPerHour) return sendWs(ws, { t: "rejected", text: "Bạn tạo quá nhiều phòng trong 1 giờ, thử lại sau." });
    cr.push(now); creates.set(ws.ip, cr);
    applyVariant(c, code); // phòng có bản riêng (VIP đổi hung thủ) thì dùng bản đó
    room = new Room(code, c, createState(code, c.id, pid, pname || "Chủ phòng"));
    if (account) room.engine.s.owner = account; // tài khoản Google của người tạo phòng (chỉ trang quản lý thấy)
    rooms.set(code, room);
    log("tạo phòng " + code + " (" + c.id + ")");
  } else if (msg.create && !slot && room.engine.s.hostPid !== pid && !room.engine.s.players[pid] && !room.engine.isWatcher(pid)) {
    return sendWs(ws, { t: "taken" }); // mã ngẫu nhiên bị trùng: trình duyệt tự lấy mã khác
  }
  const e = room.engine;
  // máy này đang mở ở chỗ khác (tab cũ): cắt kết nối cũ
  const old = room.conns[pid];
  if (old && old !== ws) { old.room = null; try { old.close(); } catch (x) {} }
  if (ws.room && ws.room !== room) leaveSocket(ws);
  const attach = () => { room.conns[pid] = ws; ws.room = room; ws.pid = pid; delete room.lastView[pid]; };

  if (msg.watch) {
    const ck = checkKey(ws, msg.watch);
    if (ck !== "ok") return sendWs(ws, { t: "rejected", text: ck === "blocked" ? BLOCKED_TEXT : "Mã người xem không đúng." });
    const r = e.watchJoin(pid, pname);
    if (!r.ok) return sendWs(ws, { t: "rejected", text: r.err });
    attach(); room.sync(); ambience(room, pid); return;
  }
  // ván đã chạy mà máy lạ vào với đúng tên một người đang rớt mạng (vd. mở link bằng trình duyệt khác): trả lại ghế cũ
  if (e.s.phase >= 0 && !e.s.players[pid] && !e.isWatcher(pid)) {
    const norm = (x) => String(x || "").trim().toLowerCase();
    const oldPid = e.s.order.find((q) => e.s.players[q] && norm(e.s.players[q].name) === norm(pname) && !(e.s.banned || {})[q]);
    if (oldPid && !room.conns[oldPid]) return sendWs(ws, { t: "adopt", pid: oldPid });
    if (oldPid) return sendWs(ws, { t: "rejected", text: "Tên này đang có người dùng trong ván. Nếu đó là bạn trên máy khác, hãy tắt trang ở máy cũ rồi vào lại sau 15 giây." });
  }
  // ván đang chơi, người mới chỉ vào xem được: tắt với mọi phòng, riêng phòng VIP cho tối đa 2 người xem (đã qua mật khẩu ở trên)
  if (e.s.phase >= 0 && !e.s.players[pid] && !e.isWatcher(pid)) {
    if (!(slot && slot.vip)) return sendWs(ws, { t: "rejected", text: "Phòng " + code + " đang chơi, không nhận người xem. Chọn phòng khác còn ghế nhé." });
    if (room.watchCount() >= VIP_WATCH_MAX) return sendWs(ws, { t: "rejected", text: "Phòng VIP này đã đủ " + VIP_WATCH_MAX + " người xem." });
  }
  const r = e.join(pid, pname);
  if (!r.ok) return sendWs(ws, { t: "rejected", text: r.err + (e.s.phase >= 0 ? " Nếu bạn là người chơi bị rớt, hãy nhập đúng tên cũ." : "") });
  attach(); room.sync(); ambience(room, pid);
}
// người vào lại giữa chừng: phát lại âm nền của vòng hiện tại
function ambience(room, pid) { const ph = room.engine.phaseDef(); if (ph) room.send(pid, { t: "fx", fx: { kind: "ambience", name: ph.ambience } }); }

function leaveSocket(ws) {
  const room = ws.room, pid = ws.pid; if (!room) return;
  ws.room = null;
  if (room.conns[pid] !== ws) return;
  delete room.conns[pid]; delete room.lastView[pid];
  if (!rooms.has(room.code)) return;
  room.engine.setOnline(pid, false);
  room.sync();
}

// ================= HÀNH ĐỘNG TRONG VÁN =================
function act(room, pid, msg) {
  const engine = room.engine, s = engine.s;
  const isHost = engine.isBoss(pid); // chủ phòng hoặc quản lý
  if (engine.isWatcher(pid) && msg.t !== "voice" && msg.t !== "leave" && !(isHost && ["start", "allowMissing", "lock", "shuffle", "pause", "add", "next", "kick", "muteP", "announce", "toWatch", "toPlay", "done", "chat", "voice"].includes(msg.t))) return;
  switch (msg.t) {
    case "leave": { // tự bấm Rời phòng
      const w = engine.isWatcher(pid) && s.watchers[pid], p = s.players[pid];
      if (pid === s.hostPid) { // chủ phòng rời: chuyển quyền cho người khác, không ai còn thì đóng phòng
        const heir = room.pickHeir(pid);
        if (!heir) { closeRoom(room, "Chủ phòng đã rời, phòng " + room.code + " đã đóng."); return; }
        const hn = (s.players[heir] || s.watchers[heir]).name, me = p || w;
        if (p) { if (s.phase < 0) { delete s.players[pid]; s.order = s.order.filter((x) => x !== pid); } else p.online = false; }
        else if (w) delete s.watchers[pid];
        s.hostPid = heir;
        engine.log("Chủ phòng " + (me ? me.name : "") + " đã rời. " + hn + " làm chủ phòng.", { kind: "phase" });
        engine.emit({ kind: "toast", text: "Chủ phòng đã rời. " + hn + " làm chủ phòng." });
      } else if (w) { delete s.watchers[pid]; if (!w.secret) engine.log(w.name + " đã rời phòng."); }
      else if (p) {
        if (s.phase < 0) { delete s.players[pid]; s.order = s.order.filter((x) => x !== pid); }
        else engine.setOnline(pid, false); // giữa ván: giữ ghế (vai, thẻ) để ván vẫn chạy
        engine.log(p.name + " đã rời phòng.");
      }
      const ws = room.conns[pid]; delete room.conns[pid]; delete room.lastView[pid]; if (ws) ws.room = null;
    } break;
    case "toWatch": if (isHost) engine.makeWatcher(msg.pid); break;
    case "toPlay": if (isHost) { const r = engine.makePlayer(msg.pid); if (r.err) engine.emit({ to: pid, kind: "toast", text: r.err }); } break;
    case "pick": engine.pick(pid, msg.charId); break;
    case "shuffle": if (isHost) engine.shuffleSeats(); break;
    case "allowMissing": if (isHost) { s.allowMissing = !!msg.on; if (engine.isAdmin(pid) || msg.admin) s.adminMissing = !!msg.on; } break; // chỉ quản lý mở được chơi thiếu người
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
    case "muteP": if (isHost && s.players[msg.pid]) { s.players[msg.pid].muted = true; engine.emit({ to: msg.pid, kind: "forceMute" }); } break;
    case "announce": if (isHost && msg.text) { const t = String(msg.text).slice(0, 300); engine.log("📢 Quản lý: " + t, { kind: "phase" }); engine.emit({ kind: "toast", text: "📢 " + t }); engine.emit({ kind: "sfx", name: "message" }); } break;
    case "kick": if (isHost && msg.pid !== pid && msg.pid !== s.hostPid && s.players[msg.pid] && (s.phase < 0 || engine.isAdmin(pid) || (pid === s.hostPid && msg.admin))) {
      const nm = s.players[msg.pid].name;
      if (s.phase < 0) { delete s.players[msg.pid]; s.order = s.order.filter((x) => x !== msg.pid); }
      else engine.setOnline(msg.pid, false);
      (s.banned = s.banned || {})[msg.pid] = 1;
      room.reject(msg.pid, "Chủ phòng đã mời bạn ra khỏi phòng này.");
      engine.log(nm + " đã bị mời ra khỏi phòng.");
    } break;
    case "lock": if (isHost) { s.locked = !!msg.on; engine.log(msg.on ? "Chủ phòng đã khóa phòng: không nhận thêm người." : "Chủ phòng đã mở lại phòng."); } break;
    default: return;
  }
  room.sync();
}

// ================= VÉ VÀO KÊNH THOẠI (LiveKit) =================
const b64u = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
function voiceToken(room, pid) {
  if (!LK.url || !LK.key || !LK.secret) return null;
  const e = room.engine, s = e.s, w = e.isWatcher(pid) && s.watchers[pid];
  const talk = !!s.players[pid] || e.watcherTalks(pid);
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: LK.key, sub: pid, nbf: now - 10, exp: now + 6 * 3600, name: (s.players[pid] || w || {}).name || "",
    video: { room: "kbs-" + room.code, roomJoin: true, canPublish: talk, canSubscribe: true, canPublishData: false, hidden: !!(w && w.secret && !talk) },
  };
  const head = b64u({ alg: "HS256", typ: "JWT" }), body = b64u(claims);
  const sig = crypto.createHmac("sha256", LK.secret).update(head + "." + body).digest("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  return { url: LK.url, token: head + "." + body + "." + sig };
}

// ================= SẢNH CHUNG & TRANG QUẢN LÝ =================
function lobbySummary() {
  const people = new Set();
  sockets.forEach((ws) => { if (ws.lobbyId && !ws.isAdmin && ws.lobbyId !== "quanly") people.add(ws.lobbyId); }); // mỗi trang mở có đúng một đường nối sảnh
  const list = [...rooms.values()].map((r) => {
    const e = r.engine, s = e.s, ph = e.phaseDef();
    const online = s.order.filter((x) => s.players[x].online).length + (e.isWatcher(s.hostPid) && s.watchers[s.hostPid].online ? 1 : 0);
    return { code: s.code, caseId: r.caseData.id, title: r.caseData.title, watchers: r.watchCount(), phase: s.phase, phaseName: ph ? ph.name : "Phòng chờ", seated: s.order.length, need: r.caseData.players, online, locked: !!s.locked, final: !!(ph && ph.final) };
  }).filter((r) => r.online > 0 || (slotOf(r.code) && r.phase >= 0 && !r.final));
  return {
    online: people.size,
    playing: list.reduce((n, r) => n + (r.phase >= 0 && !r.final ? r.online : 0), 0),
    rooms: list.map((r) => Object.assign(r, { open: r.phase < 0 && !r.locked && r.seated < r.need })),
  };
}
function adminBroadcast(msg) { sockets.forEach((ws) => { if (ws.isAdmin) sendWs(ws, msg); }); }

// ================= KẾT NỐI =================
function sendWs(ws, msg) { if (ws.readyState === 1) try { ws.send(JSON.stringify(msg)); } catch (e) {} }
function onMessage(ws, msg) {
  ws.seen = Date.now();
  switch (msg.t) {
    case "ping": return sendWs(ws, { t: "pong" });
    case "hello": return onHello(ws, msg);
    case "siteCheck": {
      if (msg.watch && okKey(msg.watch)) { ws.siteBypass = true; ws.siteLocked = false; return sendWs(ws, { t: "siteStatus", locked: false, ok: true }); }
      const d = siteData();
      if (!d.locked) { ws.siteLocked = false; return sendWs(ws, { t: "siteStatus", locked: false, ok: true }); }
      if (siteTokenOk(msg.siteToken)) { ws.siteToken = msg.siteToken; ws.siteLocked = false; return sendWs(ws, { t: "siteStatus", locked: true, ok: true }); }
      ws.siteLocked = true; return sendWs(ws, { t: "siteStatus", locked: true, ok: false });
    }
    case "siteUnlock": {
      const d = siteData();
      if (!d.locked) { ws.siteLocked = false; return sendWs(ws, { t: "siteUnlock", ok: true }); }
      if (!siteHasPass(d)) return sendWs(ws, { t: "siteUnlock", ok: false, text: "Quản lý chưa đặt mật khẩu web." });
      const ck = siteCheckPass(ws, msg.pass);
      if (ck !== "ok") return sendWs(ws, { t: "siteUnlock", ok: false, text: ck === "blocked" ? BLOCKED_TEXT : "Mật khẩu truy cập không đúng." });
      const token = siteSign(d); ws.siteToken = token; ws.siteLocked = false;
      return sendWs(ws, { t: "siteUnlock", ok: true, token });
    }
    case "lobby": {
      if (msg.watch && okKey(msg.watch)) ws.siteBypass = true;
      if (siteData().locked && !ws.isAdmin && !ws.siteBypass && !siteTokenOk(msg.siteToken || ws.siteToken)) {
        ws.wantLobby = false; ws.siteLocked = true; return sendWs(ws, { t: "needSitePass" });
      }
      if (msg.siteToken) ws.siteToken = msg.siteToken;
      ws.siteLocked = false; ws.lobbyId = String(msg.id || "").slice(0, 40) || null; ws.wantLobby = true;
      return sendWs(ws, { t: "sum", s: lobbySummary() });
    }
    case "voiceToken": { const r = ws.room; if (!r || r.conns[ws.pid] !== ws) return sendWs(ws, { t: "voiceToken", err: "not-in-room" }); return sendWs(ws, Object.assign({ t: "voiceToken" }, voiceToken(r, ws.pid) || { err: "no-voice" })); }
    case "admin": {
      const ck = checkKey(ws, msg.key);
      if (ck !== "ok") return sendWs(ws, { t: "adminErr", text: ck === "blocked" ? BLOCKED_TEXT : "Mã quản lý không đúng." });
      ws.isAdmin = true; ws.wantLobby = true;
      sendWs(ws, { t: "adminOk" }); sendWs(ws, { t: "slots", slots: slotsForAdmin() }); sendWs(ws, Object.assign({ t: "siteLock" }, siteInfo())); sendAdminRooms(ws, true); sendWs(ws, { t: "sum", s: lobbySummary() }); return;
    }
    case "siteLock": {
      if (!ws.isAdmin) return;
      const d = Object.assign({}, siteData());
      if (msg.on && !siteHasPass(d)) return sendWs(ws, { t: "siteLockErr", text: "Hãy đặt mật khẩu web trước khi bật khóa." });
      d.locked = !!msg.on; d.at = new Date().toISOString();
      try { siteSave(d); } catch (e) { return sendWs(ws, { t: "siteLockErr", text: "Máy chủ không lưu được trạng thái khóa." }); }
      log(d.locked ? "đã BẬT khóa web" : "đã TẮT khóa web");
      return broadcastSiteLock();
    }
    case "sitePass": {
      if (!ws.isAdmin) return;
      const custom = msg.pass ? String(msg.pass).trim() : "";
      if (custom && (custom.length < 4 || custom.length > 60)) return sendWs(ws, { t: "sitePass", err: "Mật khẩu web phải dài từ 4 đến 60 ký tự." });
      let pass; try { pass = siteSetPass(custom); } catch (e) { return sendWs(ws, { t: "sitePass", err: "Máy chủ không lưu được mật khẩu web." }); }
      if (msg.lockNow) { const d = Object.assign({}, siteData(), { locked: true, at: new Date().toISOString() }); try { siteSave(d); } catch (e) {} }
      log("đổi mật khẩu khóa web");
      sendWs(ws, { t: "sitePass", pass });
      return broadcastSiteLock();
    }
    case "setKey": { // đổi mã quản lý: phải đưa đúng mã hiện tại
      const ck = checkKey(ws, msg.key);
      if (ck !== "ok") return sendWs(ws, { t: "setKey", ok: false, text: ck === "blocked" ? BLOCKED_TEXT : "Mã hiện tại không đúng." });
      const nk = String(msg.newKey || "");
      if (nk.length < 10 || nk.length > 100) return sendWs(ws, { t: "setKey", ok: false, text: "Mã mới phải dài từ 10 đến 100 ký tự." });
      try { setKey(nk); } catch (e) { return sendWs(ws, { t: "setKey", ok: false, text: "Máy chủ không lưu được mã mới." }); }
      log("đã đổi mã quản lý");
      return sendWs(ws, { t: "setKey", ok: true });
    }
    case "vipPass": { // quản lý đổi mật khẩu một phòng VIP: trả mật khẩu mới một lần, mật khẩu cũ hết tác dụng
      if (!ws.isAdmin) return;
      const sl = slotOf(String(msg.code || "")); if (!sl || !sl.vip) return sendWs(ws, { t: "vipPass", code: msg.code, err: "Không phải phòng VIP." });
      const custom = msg.pass ? String(msg.pass) : "";
      if (custom) {
        const n = custom.toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (/[^A-Za-z0-9\s-]/.test(custom)) return sendWs(ws, { t: "vipPass", code: msg.code, err: "Mật khẩu chỉ dùng chữ không dấu và số." });
        if (n.length < 4 || n.length > 40) return sendWs(ws, { t: "vipPass", code: msg.code, err: "Mật khẩu phải có từ 4 đến 40 chữ/số." });
      }
      let pass; try { pass = vipNewPass(sl.vip.code, custom); } catch (e) { return sendWs(ws, { t: "vipPass", code: msg.code, err: "Máy chủ không lưu được mật khẩu mới." }); }
      log("đổi mật khẩu " + sl.vip.code);
      sendWs(ws, { t: "vipPass", code: sl.vip.code, pass });
      return adminBroadcast({ t: "slots", slots: slotsForAdmin() });
    }
    case "vipNote": { // ghi chú phòng VIP (ai đã trả tiền, lúc nào)
      if (!ws.isAdmin) return;
      const sl = slotOf(String(msg.code || "")); if (!sl || !sl.vip) return;
      try { const d = vipData(); d[sl.vip.code] = Object.assign({}, d[sl.vip.code], { note: String(msg.note || "").slice(0, 500), noteAt: new Date().toISOString() }); vipSave(d); } catch (e) { return; }
      return adminBroadcast({ t: "slots", slots: slotsForAdmin() });
    }
    case "cmd": {
      if (!ws.isAdmin) return;
      const room = rooms.get(String(msg.code || "")); if (!room) return sendWs(ws, { t: "closed", code: msg.code });
      const c = Object.assign({}, msg.cmd || {}, { admin: true });
      if (c.t === "close") { closeRoom(room, "Quản lý đã đóng phòng " + room.code + "."); return; }
      if (c.t === "kickW") { // mời người xem ra khỏi phòng
        const s = room.engine.s, w = s.watchers && s.watchers[c.pid]; if (!w || w.secret || c.pid === s.hostPid) return;
        delete s.watchers[c.pid]; (s.banned = s.banned || {})[c.pid] = 1;
        room.reject(c.pid, "Quản lý đã mời bạn ra khỏi phòng này.");
        room.engine.log(w.name + " (người xem) đã bị mời ra khỏi phòng.");
        room.sync(); return;
      }
      if (c.t === "banOwner") { // chặn tài khoản Google đã tạo phòng này, rồi đóng phòng
        const o = room.engine.s.owner; if (!o) return;
        try { banAccount(o); } catch (e) {}
        log("chặn tài khoản " + o.email);
        closeRoom(room, "Quản lý đã đóng phòng " + room.code + "."); return;
      }
      if (["pause", "add", "next", "kick", "muteP", "announce", "lock", "allowMissing"].includes(c.t)) act(room, room.engine.s.hostPid, c);
      return;
    }
  }
  const room = ws.room;
  if (room && room.conns[ws.pid] === ws) { delete msg.admin; act(room, ws.pid, msg); } // cờ admin chỉ đến từ lệnh của trang quản lý
}
function sendAdminRooms(ws, force) {
  const list = [...rooms.values()].map((r) => r.info()), j = JSON.stringify(list);
  if (!force && ws.lastRooms === j) return; ws.lastRooms = j;
  sendWs(ws, { t: "rooms", list });
}

const server = http.createServer((req, res) => {
  if (req.url === "/health" || req.url === "/") {
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8", "access-control-allow-origin": "*" });
    res.end("ok " + rooms.size + " phòng, " + sockets.size + " kết nối\n"); return;
  }
  res.writeHead(404); res.end();
});
const wss = new WebSocketServer({ server, path: "/ws", maxPayload: MAX_CASE_BYTES + 65536, perMessageDeflate: { threshold: 1024 } });
wss.on("connection", (ws, req) => {
  const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  ws.ip = (HOST === "127.0.0.1" && fwd) || req.socket.remoteAddress || "?";
  let same = 0; sockets.forEach((o) => { if (o.ip === ws.ip) same++; });
  if (same >= LIMIT.socketsPerIp) { try { ws.close(1013, "too many"); } catch (e) {} return; }
  ws.seen = Date.now(); sockets.add(ws);
  ws.win = Date.now(); ws.cnt = 0;
  ws.on("message", (data) => {
    const now = Date.now();
    if (now - ws.win > 5000) { ws.win = now; ws.cnt = 0; }
    if (++ws.cnt > LIMIT.msgsPer5s) { if (ws.cnt > LIMIT.msgsPer5s * 4) try { ws.terminate(); } catch (e) {} return; } // gửi dồn dập: bỏ qua, quá đà thì cắt
    let msg; try { msg = JSON.parse(data); } catch (e) { return; }
    if (!msg || typeof msg !== "object" || typeof msg.t !== "string") return;
    try { const r = onMessage(ws, msg); if (r && r.catch) r.catch((e) => log("lỗi xử lý " + msg.t + ": " + (e && e.stack || e))); } catch (e) { log("lỗi xử lý " + msg.t + ": " + (e && e.stack || e)); }
  });
  ws.on("close", () => { sockets.delete(ws); leaveSocket(ws); });
  ws.on("error", () => {});
});

// ================= NHỊP 1 GIÂY =================
setInterval(() => {
  const now = Date.now();
  rooms.forEach((room) => {
    try { if (room.engine.tick()) room.sync(); } catch (e) { log("lỗi tick " + room.code + ": " + e); }
    // không còn ai: phòng chờ đóng sau 15 phút, ván đang chơi giữ 3 tiếng để mọi người kịp quay lại (phòng cố định ở sảnh chỉ giữ 15 phút cho người khác dùng)
    if (room.onlineOthers() > 0) room.aloneSince = now;
    else if (now - room.aloneSince > (room.engine.s.phase >= 0 && !(room.engine.phaseDef() || {}).final && !slotOf(room.code) ? 3 * 3600e3 : 15 * 60e3)) { log("đóng phòng trống " + room.code); closeRoom(room, "Phòng " + room.code + " đã tự đóng vì để trống quá lâu."); }
  });
  // máy im quá 30 giây (mất sóng mà không báo): cắt để bảng người chơi hiện đúng
  sockets.forEach((ws) => { if (now - ws.seen > 30000) try { ws.terminate(); } catch (e) {} });
}, 1000);
setInterval(() => {
  const sum = lobbySummary();
  sockets.forEach((ws) => { if (ws.wantLobby) { const j = JSON.stringify(sum); if (ws.lastSum !== j) { ws.lastSum = j; sendWs(ws, { t: "sum", s: sum }); } } if (ws.isAdmin) sendAdminRooms(ws); });
}, 2000);

// ================= LƯU PHÒNG (khởi động lại không mất ván) =================
const SAVE = path.join(DATA_DIR, "rooms.json");
function save() {
  if (!dirty) return; dirty = false;
  const out = {}; rooms.forEach((r) => { out[r.code] = { state: r.engine.s, caseData: r.caseData }; });
  try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(SAVE + ".tmp", JSON.stringify(out)); fs.renameSync(SAVE + ".tmp", SAVE); } catch (e) { log("không lưu được: " + e); }
}
function load() {
  try {
    const all = JSON.parse(fs.readFileSync(SAVE, "utf8"));
    Object.keys(all).forEach((code) => {
      const { state, caseData } = all[code];
      Object.values(state.players || {}).forEach((p) => { p.online = false; p.voice = false; });
      Object.values(state.watchers || {}).forEach((w) => { w.online = false; w.voice = false; });
      rooms.set(code, new Room(code, caseData, state));
    });
    log("đã khôi phục " + rooms.size + " phòng");
  } catch (e) {}
}
setInterval(save, 5000);
setInterval(() => { const now = Date.now(); fails.forEach((f, ip) => { if (now - f.first > 30 * 60e3 && f.until < now) fails.delete(ip); }); creates.forEach((a, ip) => { if (!a.some((t) => now - t < 3600e3)) creates.delete(ip); }); }, 60e3);
function shutdown() { log("tắt máy chủ, lưu phòng…"); dirty = true; save(); process.exit(0); }
process.on("SIGTERM", shutdown); process.on("SIGINT", shutdown);
function log(t) { console.log(new Date().toISOString() + " " + t); }

load();
server.listen(PORT, HOST, () => log("máy chủ ván chơi chạy ở cổng " + PORT + (LK.url ? ", thoại: " + LK.url : ", chưa bật thoại")));
