// Thử trang quản lý tổng. Cần máy chủ tĩnh :8080 và peer-server :9000. Mã quản lý lấy từ biến môi trường XEM.
// (Muốn thử không cần mã thật: chép web sang thư mục tạm, thay mã băm bằng sha256 của mã thử.)
const { chromium } = require("playwright");
const XEM = process.env.XEM || "";
const ROOT = process.env.ROOT || "http://127.0.0.1:8080/";
const BASE = ROOT + "index.html?signal=127.0.0.1:9000&dev=1";
const ok = (n, v) => console.log((v ? "OK  " : "FAIL") + " " + n);
(async () => {
  const b = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
  const errs = [];
  const mk = async (n) => { const p = await (await b.newContext()).newPage(); p.on("pageerror", (e) => errs.push(n + ": " + e.message)); p.on("dialog", (d) => d.accept()); return p; };
  const admin = await mk("admin");
  await admin.goto(ROOT + "quanly.html?signal=127.0.0.1:9000");
  await admin.fill("#keyIn", "sai"); await admin.click("#loginBtn"); await admin.waitForTimeout(300);
  ok("mã sai bị chặn", await admin.evaluate(() => document.querySelector("#main").hidden));
  await admin.fill("#keyIn", XEM); await admin.click("#loginBtn"); await admin.waitForTimeout(1500);
  const host = await mk("host");
  await host.goto(BASE); await host.fill("#nameIn", "Chủ"); await host.click("#createBtn");
  await host.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.code);
  const code = await host.evaluate(() => window.__kbs.ui.view.code);
  const join = async (n) => { const p = await mk(n); await p.goto(BASE + "&room=" + code); await p.fill("#nameIn", n); await p.click("#joinBtn"); await p.waitForTimeout(2500); return p; };
  const a = await join("An"), c = await join("Bình");
  await host.click("[data-act=pick][data-id=NV1]"); await a.click("[data-act=pick][data-id=NV2]"); await c.click("[data-act=pick][data-id=NV3]");
  await host.click("[data-act=allowMissing]"); await host.waitForTimeout(400);
  await host.click("[data-act=start]");
  await admin.waitForFunction((c) => document.querySelector("#rooms").innerText.includes("Phòng " + c), code, { timeout: 25000 }).catch(() => {});
  const txt = await admin.evaluate(() => document.querySelector("#rooms").innerText);
  ok("trang quản lý thấy phòng và người chơi", txt.includes("Phòng " + code) && txt.includes("An") && txt.includes("Bình"));
  ok("đếm số người trực tuyến", (await admin.textContent("#sOnline")) === "3");
  // điều khiển từ xa
  const ph0 = await host.evaluate(() => window.__kbs.engine.s.phase);
  await admin.click(`[data-c="${code}"][data-a=next]`); await host.waitForTimeout(1500);
  ok("qua vòng từ trang quản lý", (await host.evaluate(() => window.__kbs.engine.s.phase)) === ph0 + 1);
  await admin.click(`[data-c="${code}"][data-a=pause]`); await host.waitForTimeout(1200);
  ok("tạm dừng từ trang quản lý", await host.evaluate(() => window.__kbs.engine.s.paused));
  await admin.fill(`[data-ann="${code}"]`, "Xin chào cả phòng"); await admin.click(`[data-c="${code}"][data-a=announce]`); await a.waitForTimeout(1200);
  ok("thông báo tới người chơi", await a.evaluate(() => window.__kbs.ui.view.chat.some((m) => /Xin chào cả phòng/.test(m.text))));
  // An bật mic, quản lý tắt mic An
  await a.click("#micBtn"); await a.waitForTimeout(2500);
  await admin.waitForSelector(`[data-c="${code}"][data-a=muteP]`, { timeout: 8000 }).catch(() => {});
  await admin.click(`[data-c="${code}"][data-a=muteP]`).catch(() => {}); await a.waitForTimeout(1500);
  ok("quản lý tắt mic người chơi", await a.evaluate(() => KbsVoice.muted));
  // kick giữa ván
  const bpid = await c.evaluate(() => window.__kbs.ui.view.me.pid);
  await admin.click(`[data-c="${code}"][data-a=kick][data-p="${bpid}"]`); await c.waitForTimeout(4000);
  ok("đuổi người giữa ván, không vào lại được", !(await host.evaluate((p) => window.__kbs.engine.s.players[p].online, bpid)));
  // quản lý vào phòng: toàn quyền
  const link = await admin.getAttribute(`a[href*="room=${code}"]`, "href");
  const ad = await mk("adminRoom"); await ad.goto(link.replace("index.html?", "index.html?dev=1&signal=127.0.0.1:9000&")); await ad.fill("#nameIn", "Hoàng"); await ad.click("#joinBtn"); await ad.waitForTimeout(3000);
  ok("quản lý trong phòng có nút điều khiển", await ad.evaluate(() => window.__kbs.ui.view.admin && !document.querySelector("#hostCtl").hidden));
  const ph1 = await host.evaluate(() => window.__kbs.engine.s.phase);
  await ad.click("#nextBtn"); await ad.waitForTimeout(300); await ad.click("[data-yes]").catch(() => {}); await host.waitForTimeout(1200);
  ok("quản lý qua vòng ngay trong phòng", (await host.evaluate(() => window.__kbs.engine.s.phase)) === ph1 + 1);
  await ad.click("#micBtn"); await ad.waitForTimeout(4000);
  const apid = await ad.evaluate(() => window.__kbs.ui.view.me.pid);
  ok("người chơi nghe được quản lý", (await a.evaluate((p) => KbsVoice.calls[p] ? 1 : 0, apid)) === 1);
  ok("chủ phòng nghe được quản lý", (await host.evaluate((p) => KbsVoice.calls[p] ? 1 : 0, apid)) === 1);
  await ad.fill("#chatIn", "quản lý nói"); await ad.press("#chatIn", "Enter"); await a.waitForTimeout(1200);
  ok("quản lý chat được", await a.evaluate(() => window.__kbs.ui.view.chat.some((m) => m.text === "quản lý nói")));
  console.log("ERRORS", errs.length ? errs : "none"); await b.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
