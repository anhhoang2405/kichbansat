// Chủ phòng đang chỉ xem vẫn chat, nói, nghe được. Cần :8080 và peer-server :9000.
const { chromium } = require("playwright");
const BASE = "http://127.0.0.1:8080/index.html?signal=127.0.0.1:9000&dev=1";
(async () => {
  const b = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns", "--autoplay-policy=no-user-gesture-required", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
  const errs = [];
  const mk = async (n) => { const p = await (await b.newContext({ permissions: ["microphone"] })).newPage(); p.on("pageerror", (e) => errs.push(n + ": " + e.message)); return p; };
  const host = await mk("host");
  await host.goto(BASE); await host.fill("#nameIn", "Chủ"); await host.click("#createBtn");
  await host.waitForFunction(() => window.__kbs && window.__kbs.ui.view && window.__kbs.ui.view.code);
  const code = await host.evaluate(() => window.__kbs.ui.view.code);
  const join = async (n) => { const p = await mk(n); await p.goto(BASE + "&room=" + code); await p.fill("#nameIn", n); await p.click("#joinBtn"); await p.waitForTimeout(2500); return p; };
  const a = await join("An"), c = await join("Bình");
  const hpid = await host.evaluate(() => window.__kbs.ui.view.me.pid);
  await host.click("[data-act=toWatch][data-pid=" + hpid + "]"); await host.waitForTimeout(1000);
  for (const p of [host, a, c]) await p.waitForFunction(() => KbsVoice.connectedCount() === 2, null, { timeout: 30000 }).catch(() => {});
  console.log("voice mesh", await Promise.all([host, a, c].map((p) => p.evaluate(() => KbsVoice.connectedCount()))));
  await host.click("#micBtn"); await host.waitForTimeout(2500);
  console.log("An hears host level", JSON.stringify(await a.evaluate((h) => KbsVoice.levels[h], hpid)), "host shows mic", await a.evaluate(() => document.querySelector("#players").innerText.includes("🎙")));
  await host.fill("#chatIn", "chủ phòng nói"); await host.press("#chatIn", "Enter"); await host.waitForTimeout(1200);
  console.log("An sees host chat", await a.evaluate(() => document.querySelector("#chatlog").innerText.includes("Chủ (chủ phòng)")));
  await a.selectOption("#chatTo", { label: "Riêng: chủ phòng" }).catch((e) => console.log("no dm option")); await a.fill("#chatIn", "nhắn chủ"); await a.press("#chatIn", "Enter"); await host.waitForTimeout(1000);
  console.log("host got DM", await host.evaluate(() => window.__kbs.ui.view.chat.some((m) => m.text === "nhắn chủ" && m.to)));
  console.log("ERRORS", errs.length ? errs : "none"); await b.close();
})();
