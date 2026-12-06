// Không đủ người thì không bắt đầu được (không có ô "chơi thiếu người"). Cần :8080 và peer-server :9000.
const { chromium } = require("playwright");
const BASE = "http://127.0.0.1:8080/index.html?p2p=1&signal=127.0.0.1:9000";
const ok = (n, v) => console.log((v ? "OK  " : "FAIL") + " " + n);
(async () => {
  const b = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns"] }); const errs = [];
  const mk = async () => { const p = await (await b.newContext()).newPage(); p.on("pageerror", (e) => errs.push(e.message)); p.on("dialog", (d) => d.accept()); await p.goto(BASE); return p; };
  const h = await mk(); await h.fill("#nameIn", "Tú"); await h.click("#createBtn"); await h.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.code);
  const code = await h.evaluate(() => window.__kbs.ui.view.code);
  const ps = []; for (const n of ["A", "B"]) { const p = await mk(); await p.fill("#nameIn", n); await p.fill("#codeIn", code); await p.click("#joinBtn"); await p.waitForTimeout(2500); ps.push(p); }
  await h.click("[data-act=pick][data-id=NV1]"); await ps[0].click("[data-act=pick][data-id=NV2]"); await ps[1].click("[data-act=pick][data-id=NV3]"); await h.waitForTimeout(800);
  ok("không có ô chơi thiếu người", !(await h.$("[data-act=allowMissing]")));
  ok("nút bắt đầu bị khóa khi thiếu người", await h.evaluate(() => document.querySelector("[data-act=start]").disabled));
  // cố gửi lệnh thẳng vẫn không được
  await h.evaluate(() => { const e = window.__kbs.engine; e.s.allowMissing = true; }); await h.waitForTimeout(300);
  ok("ép cờ thiếu người cũng không bắt đầu được", !(await h.evaluate(() => window.__kbs.engine.start(1).ok)));
  console.log("ERRORS", errs.length ? errs : "none"); await b.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
