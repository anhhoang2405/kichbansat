// Chụp ảnh giao diện để giới thiệu (không lộ đáp án). Cần :8080 và peer-server :9000.
const { chromium } = require("playwright");
const OUT = process.env.OUT || "/tmp/promo/";
const BASE = "http://127.0.0.1:8080/index.html?signal=127.0.0.1:9000";
const CLEAN = "#toast,#subtitle,#flash{display:none!important}";
(async () => {
  const browser = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns", "--autoplay-policy=no-user-gesture-required"] });
  const mk = async (mobile) => {
    const ctx = await browser.newContext(mobile ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    await p.addInitScript((css) => { addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s); }); }, CLEAN);
    return p;
  };
  const shot = async (p, name, full) => {
    await p.waitForTimeout(700);
    if (full) { // kéo cao khung nhìn thay cho fullPage để thanh trên cùng không bị đè lên giữa ảnh
      const vp = p.viewportSize(); const h = await p.evaluate(() => document.documentElement.scrollHeight);
      await p.setViewportSize({ width: vp.width, height: Math.min(h, 2400) }); await p.waitForTimeout(900);
      await p.screenshot({ path: OUT + name + ".png" }); await p.setViewportSize(vp); await p.waitForTimeout(500);
    } else await p.screenshot({ path: OUT + name + ".png" });
    console.log("shot", name);
  };
  const closeOverlay = async (p) => { await p.keyboard.press("Escape"); const x = await p.$("#overlay .close, #overlay [data-close], #closeFound"); if (x) await x.click().catch(() => {}); };
  const host = await mk(false);
  await host.goto(BASE); await host.waitForTimeout(1500);
  await shot(host, "01-trang-chu");
  await host.fill("#nameIn", "Hoàng"); await host.click("#createBtn");
  await host.waitForFunction(() => window.__kbs && window.__kbs.ui.view && window.__kbs.ui.view.code, null, { timeout: 20000 });
  const code = await host.evaluate(() => window.__kbs.ui.view.code);
  const names = ["Thu", "Minh", "Tú", "Vy"], players = [];
  for (let i = 0; i < 4; i++) { const p = await mk(i === 3); await p.goto(BASE + "&room=" + code); await p.fill("#nameIn", names[i]); await p.click("#joinBtn"); players.push(p); }
  const all = [host, ...players];
  await host.waitForFunction(() => window.__kbs.ui.view.players.length === 5, null, { timeout: 30000 });
  const ids = ["NV1", "NV2", "NV3", "NV4", "NV5"];
  for (let i = 0; i < 4; i++) { await all[i].click(`[data-act=pick][data-id=${ids[i]}]`); await all[i].waitForTimeout(400); }
  await host.waitForTimeout(800);
  await shot(host, "02-phong-cho-chon-vai", true);
  await all[4].click("[data-act=pick][data-id=NV5]"); await host.waitForTimeout(800);
  await host.click("[data-act=start]"); await host.waitForTimeout(6000);
  await host.click("[data-tab=story]").catch(() => {}); await host.waitForTimeout(1500);
  await shot(host, "03-mo-man-loi-dan-chuyen");
  const ready = async () => {
    for (const p of all) {
      const b = await p.$("[data-act=ready]");
      const r = await p.evaluate(() => { const v = window.__kbs.ui.view; return v.players.find((x) => x.pid === v.me.pid).ready; });
      if (b && !r) await b.click().catch(() => {});
      await p.waitForTimeout(150);
    }
    await host.waitForTimeout(1200);
  };
  for (let k = 0; k < 8; k++) { const ph = await host.evaluate(() => window.__kbs.ui.view.phase); if (ph === 3) break; await ready(); }
  await host.click("[data-tab=search]"); await host.waitForTimeout(1500);
  await shot(host, "05-luc-soat-so-do-nha");
  for (const p of all) {
    await p.click("[data-tab=search]").catch(() => {});
    for (let t = 0; t < 2; t++) {
      const b = await p.$("button.loc:not([disabled])");
      if (b) { await b.click(); await p.waitForTimeout(800); if (p === host && t === 0) await shot(host, "06-tim-thay-manh-moi"); const c = await p.$("#closeFound"); if (c) await c.click(); }
    }
  }
  for (const p of all.slice(0, 4)) {
    await p.click("[data-tab=clues]"); await p.waitForTimeout(600);
    const n = await p.$(".bi.note.secret");
    if (n) {
      await n.click(); await p.waitForTimeout(400);
      const rb = await p.$("#overlay [data-act=reveal]");
      if (rb) { await rb.click(); await p.waitForTimeout(300); const y = await p.$("[data-yes]"); if (y) await y.click(); }
      await p.waitForTimeout(500); await closeOverlay(p);
    }
  }
  await host.waitForTimeout(1200);
  await host.click("[data-tab=clues]"); await host.waitForTimeout(1200);
  const sus = await host.$$(".bi.suspect"), notes = await host.$$(".bi.note");
  await host.click("[data-act=boardString]");
  for (const [a, b] of [[2, 0], [0, 1], [3, 2], [1, 3], [4, 4]]) { if (sus[a] && notes[b]) { await sus[a].click(); await notes[b].click(); await host.waitForTimeout(150); } }
  await host.click("[data-act=boardString]"); await host.waitForTimeout(1000);
  await shot(host, "07-bang-manh-moi-day-do", true);
  const note = await host.$(".bi.note");
  if (note) { await note.click(); await host.waitForTimeout(700); await shot(host, "08-the-manh-moi-chi-tiet"); await closeOverlay(host); }
  const mob = players[3];
  await mob.click("[data-tab=clues]"); await mob.waitForTimeout(1500); await shot(mob, "09-dien-thoai-bang-manh-moi");
  await mob.click("[data-tab=search]").catch(() => {}); await mob.waitForTimeout(1000); await shot(mob, "10-dien-thoai-so-do");
  for (let k = 0; k < 10; k++) {
    const ph = await host.evaluate(() => { const v = window.__kbs.ui.view; return window.KBS_CASES["hoa-su"].phases[v.phase].key; });
    if (ph === "vote") break; await ready();
  }
  await host.click("[data-tab=vote]").catch(() => {}); await host.waitForTimeout(1500);
  await shot(host, "11-bo-phieu", true);
  await browser.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
