// Thử vụ có mật khẩu: không mật khẩu thì không vào được, sai bị báo, đúng thì mở vụ; người vào phòng bằng mã cũng phải nhập.
//   MATKHAU=<mật khẩu> VU=<mã> node tools/e2e-unlock.js   (cần máy chủ tĩnh :8080 và node tools/peer-server.js)
const { chromium } = require("playwright");
const VU = process.env.VU || "trang-khuyet", PASS = process.env.MATKHAU;
const ROOT = "http://127.0.0.1:8080/index.html?signal=127.0.0.1:9000&dev=1";
(async () => {
  const browser = await chromium.launch(); const errs = [];
  const mk = async (n) => { const p = await (await browser.newContext()).newPage(); p.on("pageerror", (e) => errs.push(n + ": " + e.message)); return p; };
  const a = await mk("A");
  await a.goto(ROOT); await a.waitForTimeout(800);
  if (await a.$(".overlay input[type=password]")) throw new Error("trang chủ mặc định lại hỏi mật khẩu");
  const pick = await a.textContent("#casePicker"); if (!/🔒/.test(pick)) throw new Error("nút chọn vụ không có ổ khóa");
  if (await a.evaluate((id) => !!window.KBS_CASES[id], VU)) throw new Error("vụ khóa đã lộ khi chưa nhập mật khẩu");
  await a.goto(ROOT + "&vu=" + VU); await a.waitForSelector(".overlay input[type=password]");
  await a.fill(".overlay input", "000000"); await a.click(".overlay [data-yes]"); await a.waitForFunction(() => /Sai/.test(document.querySelector(".overlay [data-err]").textContent), null, { timeout: 20000 });
  console.log("sai mật khẩu: bị báo đúng");
  await a.fill(".overlay input", PASS); await a.click(".overlay [data-yes]");
  await a.waitForFunction((id) => window.KBS_ACTIVE_CASE && window.KBS_ACTIVE_CASE.id === id, VU, { timeout: 30000 });
  console.log("đúng mật khẩu: mở được vụ " + await a.evaluate(() => window.KBS_ACTIVE_CASE.title));
  await a.reload(); await a.waitForTimeout(800);
  if (await a.$(".overlay input[type=password]")) throw new Error("tải lại vẫn hỏi mật khẩu");
  await a.fill("#nameIn", "Chủ"); await a.click("#createBtn");
  await a.waitForFunction(() => document.querySelector("#netDot").classList.contains("online"), null, { timeout: 15000 });
  const code = (await a.textContent("#codePill")).trim();
  const b = await mk("B"); await b.goto(ROOT); await b.fill("#codeIn", code); await b.fill("#nameIn", "Khách"); await b.click("#joinBtn");
  await b.waitForSelector(".overlay input[type=password]", { timeout: 30000 });
  console.log("người vào phòng " + code + " bị hỏi mật khẩu");
  await b.fill(".overlay input", PASS); await b.click(".overlay [data-yes]");
  await b.waitForFunction((id) => window.__kbs && window.__kbs.ui.view && window.KBS_ACTIVE_CASE.id === id && window.__kbs.ui.view.players.length === 2, VU, { timeout: 40000 });
  console.log("nhập đúng thì vào được phòng");
  console.log(errs.length ? "LỖI TRANG:\n" + errs.join("\n") : "không có lỗi trang");
  await browser.close(); process.exit(errs.length ? 1 : 0);
})().catch((e) => { console.error("HỎNG:", e.message); process.exit(1); });
