// Thử nút Rời phòng: người chơi rời không tự nối lại nhưng nhập lại mã phòng là về đúng vai;
// chủ phòng rời thì chuyển quyền (và máy chủ) cho người khác, ván vẫn chạy; còn một mình thì đóng phòng, trả lại mã.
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
  const enter = async (p, n) => { await p.goto(BASE); await p.fill("#nameIn", n); await p.fill("#codeIn", code); await p.click("#joinBtn"); await p.waitForFunction(() => window.__kbs.ui.view, null, { timeout: 15000 }); };
  const join = async (n) => { const p = watch(await (await b.newContext()).newPage(), n); await enter(p, n); return p; };
  const leave = async (p) => { await p.click("#leaveBtn"); await p.click(".overlay [data-yes]"); await p.waitForTimeout(2500); };
  const atHome = (p) => p.evaluate(() => !document.querySelector("#home").hidden && !new URL(location.href).searchParams.get("room"));
  const pidOf = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("kbs-pid")));
  const a = await join("An"), bb = await join("Bình"), c = await join("Cường");
  await host.waitForTimeout(800);
  // 1) rời ở phòng chờ, rồi nhập lại mã phòng
  await leave(a);
  ok("An về trang chủ", await atHome(a));
  ok("An được bỏ khỏi phòng chờ", (await host.evaluate(() => window.__kbs.engine.s.order.length)) === 3);
  await a.goBack().catch(() => {}); await a.waitForTimeout(2000);
  ok("An bấm quay lại không tự vào lại", (await host.evaluate(() => window.__kbs.engine.s.order.length)) === 3);
  await enter(a, "An"); await host.waitForTimeout(800);
  ok("An nhập lại mã phòng là vào lại", (await host.evaluate(() => window.__kbs.engine.s.order.length)) === 4);
  // 2) rời giữa ván rồi nhập lại mã phòng: về đúng vai
  await host.click("[data-act=pick][data-id=NV1]"); await bb.click("[data-act=pick][data-id=NV2]"); await c.click("[data-act=pick][data-id=NV3]"); await a.click("[data-act=pick][data-id=NV4]");
  await host.click("[data-act=allowMissing]"); await host.waitForTimeout(500);
  await host.click("[data-act=start]"); await host.waitForTimeout(1500);
  await leave(bb);
  ok("Bình về trang chủ", await atHome(bb));
  ok("ghế Bình giữ nguyên, báo offline", await host.evaluate(() => { const p = Object.values(window.__kbs.engine.s.players).find((x) => x.name === "Bình"); return !!p && !p.online; }));
  await bb.reload(); await bb.waitForTimeout(2500);
  ok("Bình tải lại trang vẫn ở trang chủ", await atHome(bb));
  await enter(bb, "Bình"); await bb.waitForTimeout(1000);
  ok("Bình nhập lại mã phòng về đúng vai NV2", (await bb.evaluate(() => (window.__kbs.ui.view.me || {}).charId)) === "NV2");
  // 3) chủ phòng rời: Bình (người đầu danh sách còn kết nối) làm chủ phòng, ván vẫn chạy
  const phase = await host.evaluate(() => window.__kbs.engine.s.phase);
  const pidB = await pidOf(bb);
  await leave(host);
  ok("chủ phòng cũ về trang chủ", await atHome(host));
  await bb.waitForFunction(() => window.__kbs.engine && window.__kbs.host, null, { timeout: 20000 }).catch(() => {});
  ok("Bình thành máy chủ phòng", await bb.evaluate((p) => !!window.__kbs.engine && window.__kbs.engine.s.hostPid === p, pidB));
  await bb.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.code, null, { timeout: 20000 }).catch(() => {});
  ok("mã phòng giữ nguyên", (await bb.evaluate(() => window.__kbs.engine && window.__kbs.engine.s.code)) === code);
  ok("ván giữ nguyên vòng", (await bb.evaluate(() => window.__kbs.engine && window.__kbs.engine.s.phase)) === phase);
  for (const [p, n] of [[c, "Cường"], [a, "An"]]) {
    await p.waitForFunction((x) => window.__kbs.ui.view && window.__kbs.ui.view.hostPid === x && document.querySelector("#netDot").classList.contains("online"), pidB, { timeout: 30000 }).catch(() => {});
    ok(n + " tự nối lại với chủ phòng mới, vẫn giữ vai", await p.evaluate((x) => window.__kbs.ui.view.hostPid === x && !!(window.__kbs.ui.view.me || {}).charId, pidB));
  }
  ok("Bình có nút điều khiển chủ phòng", await bb.evaluate(() => !document.querySelector("#hostCtl").hidden));
  // 4) chủ phòng cũ nhập lại mã phòng: về làm người chơi với vai NV1
  await enter(host, "Chủ"); await host.waitForTimeout(1500);
  ok("chủ phòng cũ vào lại với vai NV1", (await host.evaluate(() => (window.__kbs.ui.view.me || {}).charId)) === "NV1");
  // 5) còn một mình thì rời = đóng phòng, trả lại mã
  for (const p of [host, c, a]) await leave(p);
  await leave(bb);
  ok("người cuối rời thì đóng phòng", (await atHome(bb)) && (await bb.evaluate((k) => !localStorage.getItem("kbs-host-" + k), code)));
  const free = await c.evaluate((k) => new Promise((r) => { const p = new Peer("kbsvn-v1-" + k, window.KbsNet.peerConfig()); p.on("open", () => { p.destroy(); r(true); }); p.on("error", () => r(false)); setTimeout(() => r(false), 8000); }), code);
  ok("mã phòng được trả lại", free);
  console.log(errs.length ? "ERRORS:\n" + errs.join("\n") : "no page errors");
  await b.close(); process.exit(fails || errs.length ? 1 : 0);
})();
