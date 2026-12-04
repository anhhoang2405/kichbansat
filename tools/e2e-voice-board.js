// Thử gọi thoại (micro giả) và bảng manh mối với 3 người. Cần máy chủ tĩnh :8080 và peer-server :9000.
const { chromium } = require("playwright");
const SHOTS = process.env.SHOTS || "/tmp/shots/";
const BASE = "http://127.0.0.1:8080/index.html?signal=127.0.0.1:9000&dev=1";
(async () => {
  const browser = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns", "--autoplay-policy=no-user-gesture-required", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
  const errs = [];
  const mk = async (name, w) => {
    const ctx = await browser.newContext({ viewport: { width: w || 1280, height: 900 }, permissions: ["microphone"] });
    const p = await ctx.newPage();
    p.on("console", (m) => { if (m.type() === "error" && !/fonts|ERR_TUNNEL|ERR_FAILED|net::|404/.test(m.text())) errs.push(name + ": " + m.text()); });
    p.on("pageerror", (e) => errs.push(name + " PAGEERR: " + e.message));
    return p;
  };
  const host = await mk("host");
  await host.goto(BASE); await host.fill("#nameIn", "Hoàng"); await host.click("#createBtn");
  await host.waitForFunction(() => document.querySelector("#netDot").classList.contains("online"), null, { timeout: 15000 });
  const code = (await host.textContent("#codePill")).trim();
  const players = [];
  for (const [n, w] of [["Lan"], ["Minh", 400]]) { const p = await mk(n, w); await p.goto(BASE + "&room=" + code); await p.fill("#nameIn", n); await p.click("#joinBtn"); players.push(p); }
  const all = [host, ...players];
  for (const p of players) await p.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.players.length === 3, null, { timeout: 20000 });
  console.log("joined", code);
  // --- thoại: vào phòng là tự nối để nghe, mic mặc định tắt ---
  for (const p of all) await p.waitForFunction(() => KbsVoice.connectedCount() === 2, null, { timeout: 30000 });
  console.log("auto listen mesh ok, muted:", await host.evaluate(() => KbsVoice.muted));
  await host.waitForTimeout(1200);
  console.log("levels before mic (should be ~0)", JSON.stringify(await host.evaluate(() => KbsVoice.levels)));
  await players[0].click("#micBtn"); await players[1].keyboard.press("m");
  await host.waitForTimeout(2500);
  const lv = await host.evaluate(() => KbsVoice.levels);
  console.log("levels after Lan+Minh mic on", JSON.stringify(lv));
  console.log("host view muted flags", JSON.stringify(await host.evaluate(() => window.__kbs.ui.view.players.map((p) => [p.name, p.voice, p.muted]))));
  await host.screenshot({ path: SHOTS + "v1-voice.png" });
  await players[0].click("#micBtn"); await host.waitForTimeout(1500);
  console.log("Lan muted again:", await host.evaluate(() => window.__kbs.ui.view.players.find((p) => p.name === "Lan").muted));
  await players[1].reload(); await players[1].waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.players.length === 3, null, { timeout: 20000 });
  await players[1].waitForFunction(() => KbsVoice.connectedCount() === 2, null, { timeout: 45000 });
  await host.waitForFunction(() => KbsVoice.connectedCount() === 2, null, { timeout: 20000 });
  console.log("rejoin after reload ok");
  // --- vào game tới vòng lục soát ---
  const ids = ["NV1", "NV2", "NV3"];
  for (let i = 0; i < 3; i++) { await all[i].click(`[data-act=pick][data-id=${ids[i]}]`); await all[i].waitForTimeout(300); }
  await host.click("[data-act=allowMissing]"); await host.waitForTimeout(400);
  await host.selectOption("#paceSel", "0.03"); await host.click("[data-act=start]"); await host.waitForTimeout(1500);
  const ready = async () => { for (const p of all) { const b = await p.$("[data-act=ready]"); const r = await p.evaluate(() => { const v = window.__kbs.ui.view; return v.players.find((x) => x.pid === v.me.pid).ready; }); if (b && !r) await b.click(); await p.waitForTimeout(150); } await host.waitForTimeout(900); };
  for (let k = 0; k < 6; k++) { const ph = await host.evaluate(() => window.__kbs.ui.view.phase); if (ph === 3) break; await ready(); }
  console.log("phase", await host.evaluate(() => window.__kbs.ui.view.phase));
  await host.click("[data-tab=search]"); await host.waitForTimeout(500);
  await host.screenshot({ path: SHOTS + "m1-search-map.png", fullPage: true });
  await players[1].click("[data-tab=search]"); await players[1].waitForTimeout(500);
  await players[1].screenshot({ path: SHOTS + "m3-search-mobile.png", fullPage: true });
  await host.click("[data-tab=story]"); await host.waitForTimeout(500);
  await host.screenshot({ path: SHOTS + "m2-story-map.png", fullPage: true });
  await host.click("[data-tab=search]"); await host.waitForTimeout(300);
  await host.click('.map [data-loc="Thư phòng"]'); await host.waitForTimeout(600);
  console.log("map click searched:", await host.evaluate(() => window.__kbs.ui.view.search.left));
  const cf = await host.$("#closeFound"); if (cf) await cf.click();
  for (const p of all) { for (let t = 0; t < 2; t++) { const b = await p.$("button.loc:not([disabled])"); if (b) { await b.click(); await p.waitForTimeout(500); const c = await p.$("#closeFound"); if (c) await c.click(); } } }
  // công khai 1 thẻ
  await host.click("[data-tab=clues]"); await host.waitForTimeout(600);
  await players[0].click("[data-tab=clues]"); await players[1].click("[data-tab=clues]"); await host.waitForTimeout(600);
  const note = await players[0].$(".bi.note.secret");
  await note.click(); await players[0].waitForTimeout(400);
  await players[0].screenshot({ path: SHOTS + "v2-cardmodal.png" });
  await players[0].click("#overlay [data-act=reveal]"); await players[0].waitForTimeout(300); await players[0].click("[data-yes]"); await host.waitForTimeout(1200);
  console.log("public cards", await host.evaluate(() => window.__kbs.ui.view.publicCards.length));
  // căng dây rồi kéo thẻ trên máy chủ
  await host.click("[data-act=boardString]");
  await host.click(".bi.suspect >> nth=2"); await host.click(".bi.note >> nth=0");
  await host.click(".bi.suspect >> nth=0"); await host.click(".bi.note >> nth=2");
  await host.click("[data-act=boardString]");
  const n1 = await host.$(".bi.note"); const bb = await n1.boundingBox();
  await host.mouse.move(bb.x + 40, bb.y + 40); await host.mouse.down(); await host.mouse.move(bb.x + 60, bb.y + 330, { steps: 8 }); await host.mouse.up();
  await host.waitForTimeout(1500); // đợi vài nhịp đồng hồ: bảng không được vẽ lại mất vị trí
  const st = await host.evaluate(() => ({ links: document.querySelectorAll("#boardStrings path").length, saved: JSON.parse(localStorage.getItem("kbs-board-" + window.__kbs.ui.view.code)) }));
  console.log("strings", st.links, "saved pos", Object.keys(st.saved.pos).length, "links", st.saved.links.length);
  await host.screenshot({ path: SHOTS + "v3-board.png", fullPage: true });
  await players[1].waitForTimeout(500);
  await players[1].screenshot({ path: SHOTS + "v4-board-mobile.png", fullPage: true });
  console.log("ERRORS", errs.length ? errs : "none");
  await browser.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
