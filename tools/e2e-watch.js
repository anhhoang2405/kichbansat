// Thử chế độ người xem. Cần máy chủ tĩnh :8080 và peer-server :9000. Mã người xem lấy từ biến môi trường XEM.
const { chromium } = require("playwright");
const BASE = "http://127.0.0.1:8080/index.html?signal=127.0.0.1:9000&dev=1";
const XEM = process.env.XEM || "";
(async () => {
  const b = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns"] });
  const errs = [];
  const mk = async (n) => { const p = await (await b.newContext()).newPage(); p.on("pageerror", (e) => errs.push(n + ": " + e.message)); return p; };
  const host = await mk("host");
  await host.goto(BASE); await host.fill("#nameIn", "Chủ"); await host.click("#createBtn");
  await host.waitForFunction(() => window.__kbs && window.__kbs.ui.view && window.__kbs.ui.view.code);
  const code = await host.evaluate(() => window.__kbs.ui.view.code);
  const join = async (n, extra) => { const p = await mk(n); await p.goto(BASE + "&room=" + code + (extra || "")); await p.fill("#nameIn", n); await p.click("#joinBtn"); await p.waitForTimeout(2500); return p; };
  const a = await join("An");
  const bad = await join("Giả", "&xem=sai");
  console.log("wrong code got view:", await bad.evaluate(() => !!window.__kbs.ui.view && !!window.__kbs.ui.view.code && !!window.__kbs.ui.view.watch));
  const w = await join("Xem", "&xem=" + XEM);
  console.log("watcher view:", await w.evaluate(() => !!(window.__kbs.ui.view && window.__kbs.ui.view.watch)), "players seen by host:", await host.evaluate(() => window.__kbs.ui.view.players.length));
  await host.click("[data-act=pick][data-id=NV1]"); await a.click("[data-act=pick][data-id=NV3]");
  await host.click("[data-act=allowMissing]"); await host.waitForTimeout(500);
  await host.click("[data-act=start]"); await host.waitForTimeout(2000);
  await a.evaluate(() => { const v = window.__kbs.ui.view; }); 
  // An nhắn riêng cho chủ phòng
  await a.selectOption("#chatTo", { index: 1 }).catch(() => {}); await a.fill("#chatIn", "tin riêng bí mật"); await a.press("#chatIn", "Enter"); await host.waitForTimeout(1200);
  console.log("watcher sees DM:", await w.evaluate(() => window.__kbs.ui.view.chat.some((m) => m.text === "tin riêng bí mật")));
  await w.click("[data-tab=script]").catch(() => {}); await w.waitForTimeout(500);
  await w.click("[data-act=watchChar][data-id=NV3]").catch(() => {}); await w.waitForTimeout(400);
  console.log("watcher reads Hiền:", await w.evaluate(() => document.querySelector("#content").innerText.includes("Đỗ Văn Hiền")));
  // đi tới vòng lục soát, An rút thẻ
  for (let k = 0; k < 6; k++) { const s = await a.evaluate(() => !!window.__kbs.ui.view.search); if (s) break; await host.click("#nextBtn"); await host.waitForTimeout(300); await host.click("[data-yes]").catch(() => {}); await host.waitForTimeout(800); }
  await a.click("[data-tab=search]").catch(() => {}); await a.waitForTimeout(400);
  const lb = await a.$("button.loc:not([disabled])"); if (lb) { await lb.click(); await a.waitForTimeout(800); }
  await host.waitForTimeout(800);
  console.log("An holds", await a.evaluate(() => window.__kbs.ui.view.myCards.length), "watcher sees held", await w.evaluate(() => window.__kbs.ui.view.myCards.length));
  await w.click("[data-tab=clues]").catch(() => {}); await w.waitForTimeout(500);
  console.log("watcher clue tab:", (await w.evaluate(() => document.querySelector("#content").innerText)).slice(0, 120).replace(/\n/g, " | "));
  await w.screenshot({ path: process.env.SHOT || "/tmp/watch.png" });
  console.log("host players still", await host.evaluate(() => window.__kbs.ui.view.players.length));
  console.log("ERRORS", errs.length ? errs : "none"); await b.close();
})();
