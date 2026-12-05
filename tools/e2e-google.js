// Thử bắt chủ phòng đăng nhập Google (dùng khóa giả thay Google).
// Cần: máy chủ chạy với GOOGLE_CLIENT_ID=test-client GOOGLE_CERTS_URL=<certs.json giả>, TOKENS=<tokens.json giả>, ADMIN_KEY=<mã quản lý>.
const { chromium } = require("playwright");
const fs = require("fs");
const T = JSON.parse(fs.readFileSync(process.env.TOKENS || "/tmp/gtest/tokens.json", "utf8"));
const S = "server=ws://127.0.0.1:8787";
const BASE = "http://127.0.0.1:8080/index.html?dev=1&" + S;
const ok = (c, t) => { console.log((c ? "✓ " : "❌ ") + t); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const mk = async (tok) => {
    const ctx = await b.newContext();
    await ctx.route(/config\.js/, (r) => r.fulfill({ contentType: "application/javascript", body: 'window.KBS_SERVER="";window.KBS_GOOGLE_CLIENT_ID="test-client";' + (tok ? "window.KBS_TEST_ID_TOKEN=" + JSON.stringify(tok) + ";" : "") }));
    const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message)); p.on("dialog", (d) => d.accept()); return p;
  };
  // 1. chưa đăng nhập: bấm Tạo phòng thì hiện ô đăng nhập Google
  let p = await mk(null); await p.goto(BASE); await p.fill("#nameIn", "An"); await p.click("#createBtn");
  await p.waitForTimeout(800); ok(/đăng nhập Google/.test(await p.textContent("body")), "chưa đăng nhập: hiện ô đăng nhập Google, chưa tạo phòng");
  ok(!(await p.evaluate(() => window.__kbs.client)), "chưa nối máy chủ khi chưa đăng nhập");
  // 2. vé sai ứng dụng: máy chủ từ chối
  p = await mk(T.wrongAud); await p.goto(BASE); await p.fill("#nameIn", "Cường"); await p.click("#createBtn");
  await p.waitForFunction(() => /Cần đăng nhập Google/.test(document.querySelector("#homeErr").textContent), null, { timeout: 8000 }).then(() => ok(true, "vé Google sai: bị từ chối, báo cần đăng nhập"), () => ok(false, "vé sai mà không bị từ chối"));
  // 3. vé đúng: tạo được phòng, khách vào bằng mã không cần đăng nhập
  const host = await mk(T.a); await host.goto(BASE); await host.fill("#nameIn", "Bình"); await host.click("#createBtn");
  await host.waitForFunction(() => window.__kbs.ui.view, null, { timeout: 8000 });
  const code = await host.evaluate(() => window.__kbs.ui.view.code); ok(!!code, "đăng nhập đúng: tạo được phòng " + code);
  const guest = await mk(null); await guest.goto(BASE); await guest.fill("#nameIn", "Khách"); await guest.fill("#codeIn", code); await guest.click("#joinBtn");
  await guest.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.players.length === 2, null, { timeout: 8000 }).then(() => ok(true, "khách vào bằng mã, không cần đăng nhập"), () => ok(false, "khách không vào được"));
  ok(!JSON.stringify(await guest.evaluate(() => window.__kbs.ui.view)).includes("a@test.vn"), "người chơi không thấy email chủ phòng");
  // 4. trang quản lý thấy tài khoản, chặn tài khoản
  const q = await mk(null); await q.goto("http://127.0.0.1:8080/quanly.html?" + S);
  await q.fill("#keyIn", process.env.ADMIN_KEY); await q.click("#loginBtn");
  await q.waitForFunction((c) => document.querySelector("#rooms").textContent.includes(c), code, { timeout: 8000 });
  ok((await q.textContent("#rooms")).includes("a@test.vn"), "trang quản lý thấy email người tạo phòng");
  await q.click(`[data-c="${code}"][data-a="banOwner"]`);
  await guest.waitForFunction(() => /Quản lý đã đóng phòng/.test(sessionStorage.getItem("kbs-rejected") || document.body.textContent), null, { timeout: 8000 }).then(() => ok(true, "chặn: phòng bị đóng"), () => ok(false, "chặn: phòng không đóng"));
  const again = await mk(T.a); await again.goto(BASE); await again.fill("#nameIn", "Bình"); await again.click("#createBtn");
  await again.waitForFunction(() => /bị chặn/.test(document.querySelector("#homeErr").textContent + (sessionStorage.getItem("kbs-rejected") || "")), null, { timeout: 10000 }).then(() => ok(true, "tài khoản bị chặn không tạo được phòng nữa"), () => ok(false, "tài khoản bị chặn vẫn tạo được phòng"));
  const other = await mk(T.b); await other.goto(BASE); await other.fill("#nameIn", "Dung"); await other.click("#createBtn");
  await other.waitForFunction(() => window.__kbs.ui.view, null, { timeout: 8000 }).then(() => ok(true, "tài khoản khác vẫn tạo phòng bình thường"), () => ok(false, "tài khoản khác không tạo được"));
  console.log(errs.length ? errs : "không lỗi trang"); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
