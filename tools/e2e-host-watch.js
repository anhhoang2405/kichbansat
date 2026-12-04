// Chủ phòng tự chuyển thành người xem rồi vẫn điều khiển ván. Cần :8080 và peer-server :9000.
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
  const hpid = await host.evaluate(() => window.__kbs.ui.view.me.pid);
  await host.click("[data-act=toWatch][data-pid=" + hpid + "]"); await host.waitForTimeout(800);
  console.log("host watch", await host.evaluate(() => !!window.__kbs.ui.view.watch), "players", await a.evaluate(() => window.__kbs.ui.view.players.map((p) => p.name)));
  await a.click("[data-act=pick][data-id=NV1]"); await c.click("[data-act=pick][data-id=NV3]");
  await host.click("[data-act=allowMissing]"); await host.waitForTimeout(600);
  await host.click("[data-act=start]"); await host.waitForTimeout(1500);
  console.log("phase after start", await a.evaluate(() => window.__kbs.ui.view.phase), "hostCtl visible", await host.evaluate(() => !document.querySelector("#hostCtl").hidden));
  await host.click("#nextBtn"); await host.waitForTimeout(300); await host.click("[data-yes]").catch(() => {}); await host.waitForTimeout(1000);
  console.log("phase after next", await a.evaluate(() => window.__kbs.ui.view.phase));
  await host.screenshot({ path: process.env.SHOT || "/tmp/hw.png" });
  console.log("ERRORS", errs.length ? errs : "none"); await b.close();
})();
