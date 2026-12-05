// Người đến muộn vào phòng đang chơi: thành người xem, nghe được cả bàn, không có mic. Cần :8080 và peer-server :9000.
const { chromium } = require("playwright");
const BASE = "http://127.0.0.1:8080/index.html?signal=127.0.0.1:9000&dev=1";
const ok = (n, v) => console.log((v ? "OK  " : "FAIL") + " " + n);
(async () => {
  const b = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
  const errs = [];
  const mk = async (n) => { const p = await (await b.newContext()).newPage(); p.on("pageerror", (e) => errs.push(n + ": " + e.message)); p.on("dialog", (d) => d.accept()); await p.goto(BASE); return p; };
  const h = await mk("host"); await h.fill("#nameIn", "Tú"); await h.click("#createBtn"); await h.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.code);
  const code = await h.evaluate(() => window.__kbs.ui.view.code);
  const join = async (n) => { const p = await mk(n); await p.fill("#nameIn", n); await p.fill("#codeIn", code); await p.click("#joinBtn"); await p.waitForTimeout(2500); return p; };
  const y = await join("Vy");
  await h.click("[data-act=pick][data-id=NV1]"); await y.click("[data-act=pick][data-id=NV2]");
  await h.click("[data-act=allowMissing]"); await h.waitForTimeout(500); await h.click("[data-act=start]"); await h.waitForTimeout(1500);
  await y.click("#micBtn"); await y.waitForTimeout(1500);
  const viewer = await mk("viewer");
  await viewer.waitForFunction((c) => !!document.querySelector(`[data-lobby="${c}"]`), code, { timeout: 25000 }).catch(() => {});
  ok("trang chủ có nút Vào xem cho phòng đang chơi", ((await viewer.textContent("#lobbyRooms")) || "").includes("Vào xem"));
  await viewer.fill("#nameIn", "Khách"); await viewer.click(`[data-lobby="${code}"]`); await viewer.waitForTimeout(3000);
  ok("người đến muộn vào được, làm người xem", await viewer.evaluate(() => !!(window.__kbs.ui.view && window.__kbs.ui.view.watch)));
  ok("không có nút mic", await viewer.evaluate(() => document.querySelector("#micBtn").hidden));
  await viewer.waitForFunction(() => KbsVoice.connectedCount() >= 2, null, { timeout: 25000 }).catch(() => {});
  const vpid = await y.evaluate(() => window.__kbs.ui.view.me.pid);
  ok("nghe được người chơi", await viewer.evaluate((p) => !!KbsVoice.calls[p], vpid));
  ok("chủ phòng thấy người xem", await h.evaluate(() => (window.__kbs.ui.view.watchers || []).some((w) => w.name === "Khách")));
  await viewer.keyboard.press("m"); await viewer.waitForTimeout(800);
  ok("phím M không bật mic", await viewer.evaluate(() => KbsVoice.muted));
  console.log("ERRORS", errs.length ? errs : "none"); await b.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
