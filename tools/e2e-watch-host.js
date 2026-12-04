// Thử chủ phòng chuyển người chơi thành người xem và ngược lại. Cần :8080 và peer-server :9000.
const { chromium } = require("playwright");
const BASE = "http://127.0.0.1:8080/index.html?signal=127.0.0.1:9000&dev=1";
(async () => {
  const b = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns"] });
  const errs = [];
  const mk = async (n) => { const p = await (await b.newContext()).newPage(); p.on("pageerror", (e) => errs.push(n + ": " + e.message)); return p; };
  const host = await mk("host");
  await host.goto(BASE); await host.fill("#nameIn", "Chủ"); await host.click("#createBtn");
  await host.waitForFunction(() => window.__kbs && window.__kbs.ui.view && window.__kbs.ui.view.code);
  const code = await host.evaluate(() => window.__kbs.ui.view.code);
  const join = async (n) => { const p = await mk(n); await p.goto(BASE + "&room=" + code); await p.fill("#nameIn", n); await p.click("#joinBtn"); await p.waitForTimeout(2500); return p; };
  const a = await join("An"), c = await join("Bình");
  const apid0 = await a.evaluate(() => window.__kbs.ui.view.me.pid);
  await host.click("#players [data-act=toWatch][data-pid=" + apid0 + "]"); await host.waitForTimeout(1200);
  console.log("players", await host.evaluate(() => window.__kbs.ui.view.players.map((p) => p.name)), "watchers", await host.evaluate(() => window.__kbs.ui.view.watchers.map((w) => w.name)));
  console.log("An is watcher", await a.evaluate(() => !!window.__kbs.ui.view.watch), "Bình sees watcher list", await c.evaluate(() => window.__kbs.ui.view.watchers.length));
  await host.click("[data-act=toPlay]"); await host.waitForTimeout(1200);
  console.log("after toPlay An watcher?", await a.evaluate(() => !!window.__kbs.ui.view.watch), "players", await host.evaluate(() => window.__kbs.ui.view.players.length));
  const apid = await a.evaluate(() => window.__kbs.ui.view.me.pid);
  await host.click("[data-act=toWatch][data-pid=" + apid + "]"); await host.waitForTimeout(800);
  await host.click("[data-act=pick][data-id=NV1]"); await c.click("[data-act=pick][data-id=NV2]");
  await host.click("[data-act=allowMissing]"); await host.waitForTimeout(500);
  await host.click("[data-act=start]"); await host.waitForTimeout(2000);
  await a.reload(); await a.waitForTimeout(4000);
  console.log("An after reload mid-game watcher", await a.evaluate(() => !!(window.__kbs.ui.view && window.__kbs.ui.view.watch)), "phase", await a.evaluate(() => window.__kbs.ui.view && window.__kbs.ui.view.phase));
  await a.screenshot({ path: process.env.SHOT || "/tmp/w2.png" });
  console.log("ERRORS", errs.length ? errs : "none"); await b.close();
})();
