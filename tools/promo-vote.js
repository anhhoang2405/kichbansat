// Chụp màn bỏ phiếu (chủ phòng tự chuyển vòng). Cần :8080 và peer-server :9000.
const { chromium } = require("playwright");
const OUT = process.env.OUT || "/tmp/promo/";
const BASE = "http://127.0.0.1:8080/index.html?signal=127.0.0.1:9000";
(async () => {
  const browser = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns"] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1250 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.addInitScript(() => { addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = "#toast,#subtitle,#flash{display:none!important}"; document.head.appendChild(s); }); });
  await p.goto(BASE); await p.fill("#nameIn", "Hoàng"); await p.click("#createBtn");
  await p.waitForFunction(() => window.__kbs && window.__kbs.ui.view, null, { timeout: 20000 });
  await p.click("[data-act=pick][data-id=NV1]"); await p.click("[data-act=allowMissing]"); await p.waitForTimeout(300);
  await p.click("[data-act=start]"); await p.waitForTimeout(1500);
  for (let k = 0; k < 12; k++) {
    const key = await p.evaluate(() => window.KBS_CASES["hoa-su"].phases[window.__kbs.ui.view.phase].key);
    if (key === "vote") break;
    await p.click("#nextBtn"); await p.waitForTimeout(300); await p.click("[data-yes]"); await p.waitForTimeout(900);
  }
  await p.click("[data-tab=vote]").catch(() => {}); await p.waitForTimeout(800);
  await p.click("[data-act=ballot][data-q=culprit] >> nth=3").catch(() => {}); await p.waitForTimeout(400);
  await p.screenshot({ path: OUT + "11-bo-phieu.png" });
  console.log("phase", await p.evaluate(() => window.KBS_CASES["hoa-su"].phases[window.__kbs.ui.view.phase].key));
  await browser.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
