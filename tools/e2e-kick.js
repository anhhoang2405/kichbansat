// Thử khóa phòng và mời người ra. Cần máy chủ tĩnh :8080 và peer-server :9000.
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
  const a = await join("An");
  console.log("players", await host.evaluate(() => window.__kbs.ui.view.players.length));
  await host.click("[data-act=lock]"); await host.waitForTimeout(800);
  const c = await join("Lạ");
  console.log("after lock players", await host.evaluate(() => window.__kbs.ui.view.players.length), "stranger view", await c.evaluate(() => !!(window.__kbs.ui.view)));
  await host.click("[data-act=lock]"); await host.waitForTimeout(500);
  await host.click('[data-act=kick]'); await host.waitForTimeout(1500);
  console.log("after kick players", await host.evaluate(() => window.__kbs.ui.view.players.length));
  await a.waitForTimeout(3000);
  console.log("kicked url", a.url().includes("room=") ? "still in room" : "sent home");
  await a.goto(BASE + "&room=" + code); await a.fill("#nameIn", "An"); await a.click("#joinBtn").catch(() => {}); await a.waitForTimeout(2500);
  console.log("rejoin players", await host.evaluate(() => window.__kbs.ui.view.players.length));
  console.log("ERRORS", errs.length ? errs : "none"); await b.close();
})();
