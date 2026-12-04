// Thử mất kết nối: tin gửi lúc mất mạng phải tới được chủ phòng sau khi nối lại. Cần :8080 và peer-server :9000.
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
  const a = await mk("An"); await a.goto(BASE + "&room=" + code); await a.fill("#nameIn", "An"); await a.click("#joinBtn"); await a.waitForTimeout(2500);
  // cắt kết nối phía chủ phòng rồi người chơi gửi tin ngay lúc đang mất
  await host.evaluate(() => { const h = window.__kbs.host; Object.values(h.conns).forEach((c) => c.close()); });
  await a.waitForTimeout(300);
  await a.fill("#chatIn", "tin gửi lúc mất mạng"); await a.press("#chatIn", "Enter");
  await a.waitForTimeout(9000);
  const got = await host.evaluate(() => window.__kbs.ui.view.chat.some((m) => m.text === "tin gửi lúc mất mạng"));
  console.log("chat delivered after reconnect:", got);
  // treo kênh: chủ phòng ngừng trả lời ping -> người chơi phải tự nối lại
  await host.evaluate(() => { const h = window.__kbs.host; Object.values(h.conns).forEach((c) => { c.send = () => {}; }); });
  await a.waitForTimeout(24000);
  await a.fill("#chatIn", "sau khi treo"); await a.press("#chatIn", "Enter"); await a.waitForTimeout(4000);
  console.log("chat after stall:", await host.evaluate(() => window.__kbs.ui.view.chat.some((m) => m.text === "sau khi treo")));
  console.log("ERRORS", errs.length ? errs : "none"); await b.close();
})();
