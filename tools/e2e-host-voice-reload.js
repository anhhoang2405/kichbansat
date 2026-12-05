// Chủ phòng làm người xem: nói được sau khi bắt đầu ván, sau khi chủ phòng tải lại trang, và khi người chơi tải lại. Cần :8080 và peer-server :9000.
const { chromium } = require("playwright");
const BASE = "http://127.0.0.1:8080/index.html?signal=127.0.0.1:9000&dev=1";
(async () => {
  const b = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
  const errs = [];
  const mk = async (n) => { const p = await (await b.newContext()).newPage(); p.on("pageerror", (e) => errs.push(n + ": " + e.message)); p.on("dialog", (d) => d.accept()); return p; };
  const host = await mk("host");
  await host.goto(BASE); await host.fill("#nameIn", "Chủ"); await host.click("#createBtn");
  await host.waitForFunction(() => window.__kbs && window.__kbs.ui.view && window.__kbs.ui.view.code);
  const code = await host.evaluate(() => window.__kbs.ui.view.code);
  const join = async (n) => { const p = await mk(n); await p.goto(BASE + "&room=" + code); await p.fill("#nameIn", n); await p.click("#joinBtn"); await p.waitForTimeout(2500); return p; };
  const a = await join("An"), c = await join("Bình");
  const hpid = await host.evaluate(() => window.__kbs.ui.view.me.pid);
  await host.click("[data-act=toWatch][data-pid=" + hpid + "]"); await host.waitForTimeout(1000);
  await a.click("[data-act=pick][data-id=NV1]"); await c.click("[data-act=pick][data-id=NV2]");
  await host.click("[data-act=allowMissing]"); await host.waitForTimeout(500);
  await host.click("[data-act=start]"); await host.waitForTimeout(3000);
  const check = async (label) => {
    for (const p of [host, a, c]) await p.waitForFunction(() => KbsVoice.connectedCount() === 2, null, { timeout: 20000 }).catch(() => {});
    console.log(label, "mesh", await Promise.all([host, a, c].map((p) => p.evaluate(() => KbsVoice.connectedCount()))),
      "micBtn visible", await host.evaluate(() => { const m = document.querySelector("#micBtn"); return !!m && m.offsetParent !== null; }));
  };
  await check("after start");
  await host.click("#micBtn"); await host.waitForTimeout(3000);
  console.log("An hears host", await a.evaluate((h) => KbsVoice.levels[h], hpid));
  await host.reload(); await host.waitForTimeout(5000);
  await check("after host reload");
  await host.click("#micBtn").catch((e) => console.log("no mic btn")); await host.waitForTimeout(3000);
  console.log("An hears host after reload", await a.evaluate((h) => KbsVoice.levels[h], hpid));
  await a.reload(); await a.waitForTimeout(6000);
  console.log("An reloaded hears host", await a.evaluate((h) => KbsVoice.levels[h], hpid));
  console.log("ERRORS", errs.length ? errs : "none"); await b.close();
})();
