// Thử khóa chế độ xem: phòng thường đang chơi không nhận người xem; phòng VIP đang chơi tối đa 2 người xem (phải có mật khẩu);
// quản lý vẫn vào xem bí mật được và mời được người xem ra.
// Cần: bản chép repo có config.js để trống KBS_GOOGLE_CLIENT_ID và WATCH_HASH = sha256(XEM), http.server 8080, node server/server.js.
//   VIP=<mật khẩu VIP 1> XEM=<mã quản lý thử> node tools/e2e-watch-lock.js
const { chromium } = require("playwright");
const S = "&server=" + encodeURIComponent(process.env.SRV || "ws://127.0.0.1:8787");
const BASE = "http://127.0.0.1:8080/index.html?dev=1&vu=hoa-su" + S;
const ok = (c, t) => { if (!c) { console.error("❌ " + t); process.exitCode = 1; } else console.log("✓ " + t); };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const pg = async () => { const p = await (await b.newContext()).newPage(); p.on("pageerror", (e) => errs.push(e.message)); p.on("dialog", (d) => d.accept()); return p; };
  const home = async (name) => { const p = await pg(); await p.goto(BASE); await p.waitForSelector(".sroom"); await p.fill("#sanhName", name); return p; };
  const vipPass = async (p) => { await p.waitForSelector(".overlay input"); await p.fill(".overlay input", process.env.VIP); await p.click(".overlay [data-yes]"); };
  const full = async (code) => {
    const ps = [];
    for (const n of ["A", "B", "C", "D", "E"]) { const p = await home(n + code); await p.click('[data-slot="' + code + '"]'); if (code.includes("VIP")) await vipPass(p); await p.waitForFunction(() => window.__kbs.ui.view, null, { timeout: 10000 }); ps.push(p); }
    const ids = ["NV1", "NV2", "NV3", "NV4", "NV5"];
    for (let i = 0; i < 5; i++) { await ps[i].click(`[data-act=pick][data-id=${ids[i]}]`); await ps[i].waitForTimeout(150); }
    await ps[0].click("[data-act=start]"); await ps[0].waitForFunction(() => window.__kbs.ui.view.phase === 0, null, { timeout: 8000 });
    return ps;
  };
  await full("HS03");
  const x = await home("Lạ"); await x.waitForTimeout(2500);
  ok(await x.$eval('.sroom:has-text("Phòng 3") button', (e) => e.disabled), "sảnh: phòng thường đang chơi không có nút Xem");
  await x.goto(BASE.replace("index.html?", "index.html?room=HS03&")); await x.fill("#codeIn", "HS03"); await x.fill("#nameIn", "Lạ").catch(() => {});
  await x.evaluate(() => { document.querySelector("#nameIn").value = "Lạ"; }); await x.click("#joinBtn");
  await x.waitForFunction(() => /không nhận người xem/.test(document.querySelector("#homeErr").textContent + (document.querySelector("#toast") || {}).textContent), null, { timeout: 15000 });
  ok(true, "vào phòng thường đang chơi bằng mã: bị từ chối");
  const vp = await full("HSVIP1");
  const w = [];
  for (const n of ["Xem1", "Xem2"]) { const p = await home(n); await p.waitForTimeout(2200); await p.click('[data-slot="HSVIP1"]'); await vipPass(p); await p.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.watch, null, { timeout: 10000 }); w.push(p); }
  ok(true, "phòng VIP đang chơi: 2 người xem vào được (có mật khẩu)");
  const w3 = await home("Xem3"); await w3.waitForTimeout(2500);
  ok(/Đủ 2 người xem/.test(await w3.textContent('.sroom:has-text("VIP 1")')), "sảnh: VIP hiện đủ 2 người xem");
  const adm = await pg(); await adm.goto("http://127.0.0.1:8080/quanly.html?x=1" + S); await adm.fill("#keyIn", process.env.XEM); await adm.click("#loginBtn");
  await adm.waitForSelector('[data-sel="HSVIP1"]'); await adm.click('[data-sel="HSVIP1"]'); await adm.waitForSelector('#detail [data-a="kickW"]');
  ok((await adm.$$('#detail [data-a="kickW"]')).length === 2, "quản lý thấy 2 người xem kèm nút mời ra");
  await adm.click('#detail [data-a="kickW"]');
  await w[0].waitForFunction(() => /mời bạn ra/.test(document.body.innerText), null, { timeout: 10000 });
  ok(true, "mời người xem ra: người đó bị đưa ra");
  await adm.click('[data-sel="HS03"]'); await adm.waitForSelector("#detail a.btn");
  const [sec] = await Promise.all([adm.context().waitForEvent("page"), adm.click("#detail a.btn")]);
  await sec.waitForFunction(() => window.__kbs && window.__kbs.ui.view && window.__kbs.ui.view.code === "HS03", null, { timeout: 15000 });
  ok(true, "quản lý vẫn vào xem bí mật phòng thường đang chơi");
  console.log(errs.length ? "LỖI TRANG:\n" + errs.join("\n") : "không có lỗi trang");
  await b.close();
})().catch((e) => { console.error("HỎNG:", e.message); process.exit(1); });
