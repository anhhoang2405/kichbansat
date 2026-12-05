// Thử một vụ án trên trình duyệt thật: chủ phòng chọn vụ, người khác vào bằng mã phòng (trang tự chuyển sang đúng vụ),
// chọn vai, bắt đầu, lục soát một lần trên sơ đồ, xem kịch bản riêng. Báo mọi lỗi trang.
//   VU=<mã vụ> node tools/e2e-case.js      (cần máy chủ tĩnh :8080 và node tools/peer-server.js)
const { chromium } = require("playwright");
const VU = process.env.VU || "hoa-su", SHOTS = process.env.SHOTS || "/tmp/shots/";
const ROOT = "http://127.0.0.1:" + (process.env.PORT || 8080) + "/index.html?signal=127.0.0.1:9000&dev=1";
(async () => {
  require("fs").mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns", "--autoplay-policy=no-user-gesture-required"] });
  const errs = [];
  const mk = async (name) => {
    const p = await (await browser.newContext({ viewport: { width: 1280, height: 860 } })).newPage();
    p.on("console", (m) => { if (m.type() === "error" && !/fonts|ERR_TUNNEL|ERR_FAILED|net::|404|PeerJS/.test(m.text())) errs.push(name + ": " + m.text()); });
    p.on("pageerror", (e) => errs.push(name + " PAGEERR: " + e.message));
    p.on("dialog", (d) => d.accept());
    return p;
  };
  const host = await mk("host");
  await host.goto(ROOT + "&vu=" + VU);
  const C = await host.evaluate((id) => { const c = window.KBS_CASES[id]; return { players: c.players, ids: c.characters.map((x) => x.id), title: c.title }; }, VU);
  await host.screenshot({ path: SHOTS + VU + "-01-trang-chu.png" });
  await host.fill("#nameIn", "Chủ phòng"); await host.click("#createBtn");
  await host.waitForFunction(() => document.querySelector("#netDot").classList.contains("online"), null, { timeout: 15000 });
  const code = (await host.textContent("#codePill")).trim();
  const all = [host];
  for (let i = 1; i < C.players; i++) {
    const p = await mk("P" + i); await p.goto(ROOT); // không ghi vụ: trang phải tự chuyển sang vụ của phòng
    await p.fill("#codeIn", code); await p.fill("#nameIn", "Người " + i); await p.click("#joinBtn"); all.push(p);
  }
  for (const p of all) await p.waitForFunction((n) => window.__kbs.ui.view && window.__kbs.ui.view.players.length === n, C.players, { timeout: 30000 });
  for (const p of all) { const id = await p.evaluate(() => window.KBS_ACTIVE_CASE.id); if (id !== VU) throw new Error("người chơi đang ở vụ " + id); }
  console.log("đủ " + C.players + " người, phòng " + code + ", vụ " + C.title);
  for (let i = 0; i < all.length; i++) { await all[i].click(`[data-act=pick][data-id=${C.ids[i]}]`); await all[i].waitForTimeout(250); }
  await host.waitForTimeout(800);
  await host.selectOption("#paceSel", "0.03"); await host.click("[data-act=start]");
  const p1 = all[1];
  await p1.waitForFunction(() => { const v = window.__kbs.ui.view; return v && v.search && v.search.left > 0; }, null, { timeout: 120000 });
  await p1.waitForTimeout(600);
  await p1.screenshot({ path: SHOTS + VU + "-02-luc-soat.png" });
  const btn = await p1.$("[data-act=search]:not([disabled])"); if (!btn) throw new Error("không có chỗ nào bấm lục soát được");
  for (let k = 0; k < 5 && !(await p1.evaluate(() => window.__kbs.ui.view.myCards.length)); k++) {
    await p1.click("[data-act=search]:not([disabled])", { timeout: 5000 }).catch(() => {}); await p1.waitForTimeout(1200);
  }
  const got = await p1.evaluate(() => window.__kbs.ui.view.myCards.length);
  console.log("lục soát xong, đang giữ " + got + " thẻ");
  if (!got) throw new Error("lục soát không nhận được thẻ");
  // E2E_FULL=1: chạy tiếp tới hết ván (Màn 2, hồ sơ cuối, bỏ phiếu, phục bàn)
  if (process.env.E2E_FULL) {
    const phases = await host.evaluate((id) => window.KBS_CASES[id].phases.map((p) => ({ key: p.key, act2: !!p.act2, vote: !!p.vote, final: !!p.final })), VU);
    const idx = (f) => phases.findIndex(f);
    const waitPhase = async (p, i) => p.waitForFunction((n) => window.__kbs.ui.view && window.__kbs.ui.view.phase >= n, i, { timeout: 600000 });
    const a2 = idx((p) => p.act2);
    if (a2 >= 0) {
      await waitPhase(p1, a2); await p1.waitForTimeout(800);
      const t = await p1.evaluate(() => document.body.innerText);
      if (!/Màn 2/.test(t)) throw new Error("không thấy phần Màn 2 trong kịch bản");
      await p1.screenshot({ path: SHOTS + VU + "-03-man-2.png" }); console.log("Màn 2 hiện đúng");
    }
    const vi = idx((p) => p.vote);
    await waitPhase(host, vi);
    const ans = await host.evaluate((id) => { const B = window.KBS_CASES[id].ballot; return { culprit: B.culprit.answer, time: B.time.answer, motive: B.motive.answer }; }, VU);
    // nhịp thử rất nhanh nên giai đoạn phiếu chỉ vài giây: bỏ phiếu đúng cho cả bàn ngay trên máy chủ phòng
    await host.evaluate((b) => { const e = window.__kbs.engine; e.seated().forEach((pid) => e.vote(pid, b)); }, ans);
    await waitPhase(host, idx((p) => p.final));
    await host.waitForFunction(() => window.__kbs.ui.view.results, null, { timeout: 30000 }); await host.waitForTimeout(800);
    const caught = await host.evaluate(() => window.__kbs.ui.view.results.caught);
    await host.screenshot({ path: SHOTS + VU + "-04-ket-qua.png", fullPage: true });
    console.log("hết ván, " + (caught ? "hung thủ bị bắt" : "HUNG THỦ THOÁT"));
    if (!caught) throw new Error("bỏ phiếu đúng mà hung thủ thoát");
  }
  console.log(errs.length ? "LỖI TRANG:\n" + errs.join("\n") : "không có lỗi trang");
  await browser.close(); process.exit(errs.length ? 1 : 0);
})().catch((e) => { console.error("HỎNG:", e.message); process.exit(1); });
