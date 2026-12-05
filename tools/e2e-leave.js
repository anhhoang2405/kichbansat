// Thử nút Rời phòng: người chơi rời ở phòng chờ / giữa ván không tự nối lại; chủ phòng rời thì đóng phòng, mọi người về trang chủ, mã phòng được trả lại.
// Cần máy chủ tĩnh :8080 và peer-server :9000.
const { chromium } = require("playwright");
const BASE = "http://127.0.0.1:8080/index.html?signal=127.0.0.1:9000";
let fails = 0;
const ok = (name, v) => { if (!v) fails++; console.log((v ? "OK  " : "FAIL") + " " + name); };
(async () => {
  const b = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns"] });
  const errs = [];
  const watch = (p, n) => { p.on("pageerror", (e) => errs.push(n + ": " + e.message)); p.on("dialog", (d) => d.accept()); return p; };
  const host = watch(await (await b.newContext()).newPage(), "host");
  await host.goto(BASE); await host.fill("#nameIn", "Chủ"); await host.click("#createBtn");
  await host.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.code);
  const code = await host.evaluate(() => window.__kbs.ui.view.code);
  const join = async (n) => { const p = watch(await (await b.newContext()).newPage(), n); await p.goto(BASE + "&room=" + code); await p.fill("#nameIn", n); await p.click("#joinBtn"); await p.waitForFunction(() => window.__kbs.ui.view, null, { timeout: 15000 }); return p; };
  const leave = async (p) => { await p.click("#leaveBtn"); await p.click(".overlay [data-yes]"); await p.waitForTimeout(2500); };
  const atHome = (p) => p.evaluate(() => !document.querySelector("#home").hidden && !new URL(location.href).searchParams.get("room"));
  const a = await join("An"), bb = await join("Bình"), c = await join("Cường");
  await host.waitForTimeout(800);
  // 1) rời ở phòng chờ
  const pidA = await a.evaluate(() => localStorage.getItem("kbs-pid"));
  await leave(a);
  ok("An về trang chủ", await atHome(a));
  ok("An bị xóa khỏi phòng chờ", (await host.evaluate(() => window.__kbs.engine.s.order.length)) === 3);
  ok("An có định danh mới", (await a.evaluate(() => localStorage.getItem("kbs-pid"))) !== pidA);
  await a.goBack().catch(() => {}); await a.waitForTimeout(2000);
  ok("An bấm quay lại vẫn không tự vào lại", (await host.evaluate(() => window.__kbs.engine.s.order.length)) === 3);
  // 2) rời giữa ván: giữ ghế nhưng báo offline
  await host.click("[data-act=pick][data-id=NV1]"); await bb.click("[data-act=pick][data-id=NV2]"); await c.click("[data-act=pick][data-id=NV3]");
  await host.click("[data-act=allowMissing]"); await host.waitForTimeout(500);
  await host.click("[data-act=start]"); await host.waitForTimeout(1500);
  await leave(bb);
  ok("Bình về trang chủ", await atHome(bb));
  ok("ghế Bình giữ nguyên, báo offline", await host.evaluate(() => { const s = window.__kbs.engine.s; const p = Object.values(s.players).find((x) => x.name === "Bình"); return !!p && !p.online && s.order.length === 3; }));
  await bb.reload(); await bb.waitForTimeout(2500);
  ok("Bình tải lại trang vẫn ở trang chủ", (await atHome(bb)) && !(await host.evaluate(() => Object.values(window.__kbs.engine.s.players).find((x) => x.name === "Bình").online)));
  // 3) chủ phòng rời: đóng phòng
  await leave(host);
  ok("chủ phòng về trang chủ", await atHome(host));
  ok("chủ phòng không còn lưu phòng", await host.evaluate((k) => !localStorage.getItem("kbs-host-" + k) && !localStorage.getItem("kbs-host-last") && !localStorage.getItem("kbs-hosting"), code));
  ok("trang chủ không báo lỗi bị từ chối", (await host.textContent("#homeErr")).trim() === "");
  await c.waitForTimeout(2500);
  ok("Cường được đưa về trang chủ kèm lời báo", (await atHome(c)) && /đã đóng/.test(await c.textContent("#homeErr")));
  const free = await c.evaluate((k) => new Promise((r) => { const p = new Peer("kbsvn-v1-" + k, window.KbsNet.peerConfig()); p.on("open", () => { p.destroy(); r(true); }); p.on("error", () => r(false)); setTimeout(() => r(false), 8000); }), code);
  ok("mã phòng được trả lại (tạo lại được)", free);
  console.log(errs.length ? "ERRORS:\n" + errs.join("\n") : "no page errors");
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
