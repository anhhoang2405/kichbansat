// Thử sảnh chờ (slots.js): phòng cố định hiện ở trang chủ, mở/vào phòng thường, phòng VIP cần mật khẩu (cả khi vào bằng link).
// Cần: http.server 8080 + node server/server.js (cổng 8787), chạy trên bản chép có config.js để trống KBS_GOOGLE_CLIENT_ID.
//   VIP=<mật khẩu VIP 1> node tools/e2e-sanh.js
const { chromium } = require("playwright");
const SRV = process.env.SRV || "ws://127.0.0.1:8787";
const BASE = "http://127.0.0.1:8080/index.html?dev=1&vu=hoa-su&server=" + encodeURIComponent(SRV);
const ok = (c, t) => { if (!c) { console.error("❌ " + t); process.exitCode = 1; } else console.log("✓ " + t); };
(async () => {
  const browser = await chromium.launch(); const errs = [];
  const mk = async (n, w) => { const ctx = await browser.newContext({ viewport: { width: w || 1280, height: 900 } }); const p = await ctx.newPage();
    p.on("pageerror", (e) => errs.push(n + ": " + e.message)); await p.goto(BASE); await p.waitForSelector(".sroom"); return p; };
  const view = (p) => p.evaluate(() => window.__kbs.ui.view);
  const cardText = (p, code) => p.$eval('[data-slot="' + code + '"]', (e) => e.closest(".sroom").textContent);
  const a = await mk("A");
  ok((await a.$$(".sroom")).length === 14, "sảnh có 14 phòng (10 thường + 4 VIP)");
  await a.click('[data-slot="HS01"]'); ok(await a.$eval("#sanhName", (e) => e.classList.contains("need")), "chưa nhập tên thì bị nhắc");
  await a.fill("#sanhName", "An"); await a.click('[data-slot="HS01"]');
  await a.waitForFunction(() => window.__kbs.ui.view, null, { timeout: 10000 });
  ok((await view(a)).code === "HS01", "mở phòng 1 (HS01)");
  const b = await mk("B");
  await b.waitForFunction(() => { const x = document.querySelector('[data-slot="HS01"]'); return x && /Đang chờ/.test(x.closest(".sroom").textContent); }, null, { timeout: 10000 });
  ok(/1\/5/.test(await cardText(b, "HS01")), "người khác thấy phòng 1 có 1/5 người");
  await b.fill("#sanhName", "Bình"); await b.click('[data-slot="HS01"]');
  await b.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.players.length === 2, null, { timeout: 10000 });
  ok(true, "vào phòng 1 bằng nút Vào");
  const c = await mk("C");
  await c.fill("#sanhName", "Chi"); await c.click('[data-slot="HSVIP1"]');
  await c.waitForSelector(".overlay input"); await c.fill(".overlay input", "SAI-SAI1"); await c.click(".overlay [data-yes]");
  await c.waitForFunction(() => /Sai mật khẩu/.test((document.querySelector(".overlay [data-err]") || {}).textContent || ""), null, { timeout: 10000 });
  ok(true, "VIP sai mật khẩu bị báo");
  await c.fill(".overlay input", process.env.VIP.toLowerCase()); await c.click(".overlay [data-yes]");
  await c.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.code === "HSVIP1", null, { timeout: 10000 });
  ok(true, "VIP đúng mật khẩu thì mở được phòng VIP 1");
  const d = await mk("D", 390);
  await d.fill("#sanhName", "Dũng"); await d.fill("#codeIn", "HSVIP1"); await d.click("#joinBtn");
  await d.waitForSelector(".overlay input", { timeout: 10000 }); ok(true, "vào VIP bằng mã cũng bị hỏi mật khẩu");
  await d.fill(".overlay input", process.env.VIP); await d.click(".overlay [data-yes]");
  await d.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.players.length === 2, null, { timeout: 10000 });
  ok(true, "nhập đúng thì vào VIP 1");
  await d.reload(); await d.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.code === "HSVIP1", null, { timeout: 10000 });
  ok(!(await d.$(".overlay input")), "tải lại trang không phải nhập lại mật khẩu");
  const e = await mk("E", 390);
  await e.waitForTimeout(2500); await e.screenshot({ path: "/tmp/sanh-mobile.png", fullPage: true });
  await a.waitForTimeout(10); const f = await mk("F"); await f.waitForTimeout(2500); await f.screenshot({ path: "/tmp/sanh-pc.png", fullPage: true });
  const r = await e.evaluate(() => new Promise((res) => { const s = new KbsNet.Sock({ onOpen() { s.raw({ t: "hello", room: "ZZZZZ", pid: "px1", name: "X", create: window.KBS_ACTIVE_CASE }); }, onMessage(m) { if (m.t !== "pong") { s.close(); res(m); } } }); }));
  ok(r.t === "rejected" && /sảnh chờ/.test(r.text), "không tạo được phòng Hoa Sứ ngoài sảnh: " + r.text);
  console.log(errs.length ? "LỖI TRANG:\n" + errs.join("\n") : "không có lỗi trang"); if (errs.length) process.exitCode = 1;
  await browser.close();
})().catch((e) => { console.error("HỎNG:", e.message); process.exit(1); });
