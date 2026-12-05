// Thử vào lại giữa ván: đóng tab mở lại link, đổi trình duyệt nhập đúng tên, chủ phòng rớt khi mã còn bị giữ, quay lại trang thì nối lại ngay.
// Cần máy chủ tĩnh :8080 và peer-server :9000.
const { chromium } = require("playwright");
const BASE = "http://127.0.0.1:8080/index.html?signal=127.0.0.1:9000";
const ok = (name, v) => console.log((v ? "OK  " : "FAIL") + " " + name);
(async () => {
  const b = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns"] });
  const errs = [];
  const watch = (p, n) => { p.on("pageerror", (e) => errs.push(n + ": " + e.message)); p.on("dialog", (d) => d.accept()); return p; };
  const ctxH = await b.newContext(), ctxA = await b.newContext(), ctxB = await b.newContext();
  const host = watch(await ctxH.newPage(), "host");
  await host.goto(BASE); await host.fill("#nameIn", "Chủ"); await host.click("#createBtn");
  await host.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.code);
  const code = await host.evaluate(() => window.__kbs.ui.view.code);
  const join = async (ctx, n) => { const p = watch(await ctx.newPage(), n); await p.goto(BASE + "&room=" + code); await p.fill("#nameIn", n); await p.click("#joinBtn"); await p.waitForFunction(() => window.__kbs.ui.view, null, { timeout: 15000 }); return p; };
  let a = await join(ctxA, "An"), bb = await join(ctxB, "Bình");
  await host.click("[data-act=pick][data-id=NV1]"); await a.click("[data-act=pick][data-id=NV2]"); await bb.click("[data-act=pick][data-id=NV3]");
  await host.click("[data-act=allowMissing]"); await host.waitForTimeout(500);
  await host.click("[data-act=start]"); await host.waitForTimeout(1500);
  const seat = (p) => p.evaluate(() => { const v = window.__kbs.ui.view; return v && v.phase >= 0 && v.me ? v.me.charId || v.me : null; });
  const myChar = (p) => p.evaluate(() => { const v = window.__kbs.ui.view; if (!v) return null; return v.me ? v.me.charId : null; });
  console.log("A seat before", await myChar(a));
  // 1) An đóng tab rồi mở lại link (mất sessionStorage, còn localStorage)
  await a.close(); await host.waitForTimeout(1500);
  a = await join(ctxA, "An");
  ok("đóng tab mở lại link vẫn về vai cũ", (await myChar(a)) === "NV2");
  // 2) Bình đổi sang trình duyệt khác, nhập đúng tên
  await bb.close(); await host.waitForTimeout(13000);
  const ctxB2 = await b.newContext();
  bb = watch(await ctxB2.newPage(), "Bình2"); await bb.goto(BASE + "&room=" + code); await bb.fill("#nameIn", "bình"); await bb.click("#joinBtn");
  await bb.waitForTimeout(5000);
  ok("trình duyệt khác + đúng tên nhận lại vai", (await myChar(bb).catch(() => null)) === "NV3");
  ok("không có người thừa", (await host.evaluate(() => window.__kbs.engine.s.order.length)) === 3);
  // 3) chủ phòng rớt khỏi dịch vụ kết nối trong lúc mã còn bị giữ: không được đổi mã
  await host.evaluate(() => window.__kbs.host.peer.disconnect());
  await a.evaluate((c) => { window.__squat = new Peer("kbsvn-v1-" + c, window.KbsNet.peerConfig()); }, code);
  await host.waitForTimeout(5000);
  await a.evaluate(() => window.__squat.destroy());
  await host.waitForTimeout(9000);
  ok("mã phòng giữ nguyên sau khi chủ phòng rớt", (await host.evaluate(() => window.__kbs.ui.view.code)) === code);
  ok("chủ phòng đã nối lại dịch vụ", await host.evaluate(() => window.__kbs.host.peer.open && !window.__kbs.host.peer.disconnected));
  // 4) kênh treo im lặng, người chơi quay lại trang: nối lại trong vài giây
  await host.evaluate(() => Object.values(window.__kbs.host.conns).forEach((c) => { c.send = () => {}; }));
  await a.waitForTimeout(500);
  await a.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await a.waitForTimeout(8000);
  await a.fill("#chatIn", "quay lại trang"); await a.press("#chatIn", "Enter"); await a.waitForTimeout(2000);
  ok("quay lại trang nối lại nhanh", await host.evaluate(() => window.__kbs.ui.view.chat.some((m) => m.text === "quay lại trang")));
  console.log("ERRORS", errs.length ? errs : "none"); await b.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
