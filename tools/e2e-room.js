// Thử nghiệm 5 người chơi trên trình duyệt thật (cần máy chủ tĩnh :8080 và peer-server :9000)
const { chromium } = require("playwright");
const SHOTS = process.env.SHOTS || "/tmp/shots/";
const BASE = "http://127.0.0.1:8080/test-room.html?roommode=1&dev=1";
(async () => {
  const browser = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns", "--autoplay-policy=no-user-gesture-required"] });
  const errs = [];
  const shared = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const mk = async (name) => {
    const ctx = shared;
    const p = await ctx.newPage();
    p.on("console", (m) => { if (m.type() === "error" && !/fonts|ERR_TUNNEL|ERR_FAILED|net::/.test(m.text())) errs.push(name + ": " + m.text()); });
    p.on("pageerror", (e) => errs.push(name + " PAGEERR: " + e.message));
    p.on("dialog", (d) => d.accept());
    return p;
  };
  const host = await mk("host");
  await host.goto(BASE);
  await host.screenshot({ path: SHOTS + "01-home.png" });
  await host.fill("#nameIn", "Hoàng");
  await host.click("#createBtn");
  await host.waitForFunction(() => document.querySelector("#netDot").classList.contains("online"), null, { timeout: 15000 });
  const code = (await host.textContent("#codePill")).trim();
  console.log("code", code);
  const names = ["Lan", "Minh", "Tú", "Vy"];
  const players = [];
  for (const n of names) {
    const p = await mk(n); await p.goto(BASE);
    await p.fill("#nameIn", n); await p.fill("#codeIn", code); await p.click("#joinBtn"); players.push(p);
  }
  for (const p of players) await p.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.players.length === 5, null, { timeout: 20000 });
  console.log("all joined");
  const all = [host, ...players];
  const ids = ["NV1", "NV2", "NV3", "NV4", "NV5"];
  for (let i = 0; i < 5; i++) { await all[i].click(`[data-act=pick][data-id=${ids[i]}]`); await all[i].waitForTimeout(300); }
  await host.waitForTimeout(800);
  await host.screenshot({ path: SHOTS + "02-lobby.png" });
  await host.selectOption("#paceSel", "0.03");
  await host.click("[data-act=start]");
  await host.waitForTimeout(2500);
  await players[0].screenshot({ path: SHOTS + "03-intro.png" });
  const ready = async () => {
    for (const p of all) {
      const b = await p.$("[data-act=ready]");
      const isReady = await p.evaluate(() => { const v = window.__kbs.ui.view; return v.players.find((x) => x.pid === v.me.pid).ready; });
      if (b && !isReady) await b.click();
      await p.waitForTimeout(150);
    }
    await host.waitForTimeout(900);
  };
  const phase = (p) => p.evaluate(() => window.__kbs.ui.view.phase);
  await ready(); console.log("phase", await phase(host));
  await players[1].screenshot({ path: SHOTS + "04-script.png" });
  await ready(); console.log("phase", await phase(host));
  await host.waitForTimeout(500);
  await players[2].screenshot({ path: SHOTS + "05-spotlight.png" });
  await players[0].fill("#chatIn", "Tôi ở phòng khách suốt tối."); await players[0].press("#chatIn", "Enter");
  await players[1].selectOption("#chatTo", { index: 1 }); await players[1].fill("#chatIn", "Nhắn riêng nè"); await players[1].press("#chatIn", "Enter");
  await ready(); console.log("phase", await phase(host));
  for (const p of all) {
    const btns = await p.$$("button.loc:not([disabled])");
    if (btns.length) {
      await btns[0].click(); await p.waitForTimeout(500);
      const c = await p.$("#closeFound");
      if (c) { if (p === players[3]) await p.screenshot({ path: SHOTS + "06-found.png" }); await c.click(); }
    }
  }
  await host.screenshot({ path: SHOTS + "07-search.png" });
  await players[3].click("#tabs [data-tab=clues]"); await players[3].waitForTimeout(300);
  const rv = await players[3].$("[data-act=reveal]"); if (rv) { await rv.click(); await players[3].click("[data-yes]"); }
  await players[3].waitForTimeout(600);
  await players[3].screenshot({ path: SHOTS + "08-clues.png" });
  await ready(); await ready(); console.log("phase", await phase(host));
  for (const p of all) {
    const btns = await p.$$("button.loc:not([disabled])");
    if (btns.length) { await btns[btns.length - 1].click(); await p.waitForTimeout(400); const c = await p.$("#closeFound"); if (c) await c.click(); }
  }
  await ready(); console.log("phase", await phase(host));
  for (const p of [host, players[0], players[1]]) { const h = await p.$("[data-act=hint]"); if (h) await h.click(); await p.waitForTimeout(200); }
  await host.waitForTimeout(800);
  await host.screenshot({ path: SHOTS + "08b-talk2.png" });
  await ready(); console.log("phase", await phase(host));
  await host.screenshot({ path: SHOTS + "09-vote.png" });
  for (let i = 0; i < 5; i++) {
    const p = all[i];
    await p.click(`[data-act=ballot][data-q=culprit][data-v=${i < 3 ? "NV3" : "NV1"}]`);
    await p.click(`[data-act=ballot][data-q=time][data-v=${i < 2 ? "before" : "after"}]`);
    await p.click(`[data-act=ballot][data-q=motive][data-v=m1986]`);
    await p.click("[data-act=submitVote]"); await p.click("[data-yes]"); await p.waitForTimeout(300);
  }
  await host.waitForTimeout(1500); console.log("phase", await phase(host));
  await host.screenshot({ path: SHOTS + "10-result.png", fullPage: true });
  // người chơi tải lại trang giữa chừng vẫn vào lại được
  await players[2].reload(); await players[2].waitForTimeout(6000);
  console.log("reload view phase", await players[2].evaluate(() => (window.__kbs.ui.view || {}).phase));
  const mob = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mp = await mob.newPage(); await mp.goto(BASE); await mp.screenshot({ path: SHOTS + "11-mobile-home.png", fullPage: true });
  console.log("ERRORS:", JSON.stringify(errs.slice(0, 20), null, 1));
  await browser.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
