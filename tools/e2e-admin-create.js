// Thử tạo phòng từ trang quản lý. Cần :8080 và peer-server :9000, XEM=<mã quản lý>.
const { chromium } = require("playwright");
const XEM = process.env.XEM || "";
const ROOT = process.env.ROOT || "http://127.0.0.1:8080/";
const ok = (n, v) => console.log((v ? "OK  " : "FAIL") + " " + n);
(async () => {
  const b = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns"] });
  const ctx = await b.newContext(); const errs = [];
  ctx.on("page", (p) => p.on("pageerror", (e) => errs.push(e.message)));
  const admin = await ctx.newPage();
  await admin.goto(ROOT + "quanly.html?signal=127.0.0.1:9000"); await admin.fill("#keyIn", XEM); await admin.click("#loginBtn"); await admin.waitForTimeout(1500);
  await admin.fill("#newName", "Hoàng");
  const [tab] = await Promise.all([ctx.waitForEvent("page"), admin.click("#newBtn")]);
  await tab.waitForFunction(() => window.__kbs && window.__kbs.ui.view && window.__kbs.ui.view.code, null, { timeout: 15000 });
  const v = await tab.evaluate(() => ({ code: window.__kbs.ui.view.code, watch: !!window.__kbs.ui.view.watch, url: location.search }));
  console.log("  ", JSON.stringify(v));
  ok("tab mới tạo phòng, chủ phòng chỉ xem", v.code && v.watch && !/tao=/.test(v.url));
  await admin.waitForFunction((c) => document.querySelector("#rooms").innerText.includes("Phòng " + c), v.code, { timeout: 25000 }).catch(() => {});
  ok("phòng hiện trên trang quản lý", (await admin.textContent("#rooms")).includes("Phòng " + v.code));
  const p = await (await b.newContext()).newPage(); await p.goto(ROOT + "index.html?signal=127.0.0.1:9000&dev=1");
  await p.waitForFunction((c) => document.querySelector("#lobbyRooms").innerText.includes(c), v.code, { timeout: 25000 }).catch(() => {});
  ok("phòng hiện ở trang chủ cho người lẻ", (await p.textContent("#lobbyRooms")).includes(v.code));
  await tab.reload(); await tab.waitForTimeout(3000);
  ok("tải lại tab không tạo phòng thứ hai", (await tab.evaluate(() => window.__kbs.ui.view && window.__kbs.ui.view.code)) === v.code);
  console.log("ERRORS", errs.length ? errs : "none"); await b.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
