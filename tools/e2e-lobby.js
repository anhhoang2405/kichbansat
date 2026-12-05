// Thử sảnh chung: đếm người truy cập, người đang chơi, phòng thiếu người hiện ở trang chủ và bấm vào được. Cần :8080 và peer-server :9000.
const { chromium } = require("playwright");
const ROOT = process.env.ROOT || "http://127.0.0.1:8080/";
const BASE = ROOT + "index.html?signal=127.0.0.1:9000&dev=1";
const ok = (n, v) => console.log((v ? "OK  " : "FAIL") + " " + n);
(async () => {
  const b = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns"] });
  const errs = [];
  const mk = async (n) => { const p = await (await b.newContext()).newPage(); p.on("pageerror", (e) => errs.push(n + ": " + e.message)); p.on("dialog", (d) => d.accept()); await p.goto(BASE); return p; };
  const v1 = await mk("v1"), v2 = await mk("v2"), host = await mk("host");
  await host.fill("#nameIn", "Chủ"); await host.click("#createBtn");
  await host.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.code);
  const code = await host.evaluate(() => window.__kbs.ui.view.code);
  await v1.waitForFunction((c) => document.querySelector("#lobbyRooms").innerText.includes(c), code, { timeout: 25000 }).catch(() => {});
  ok("phòng thiếu người hiện ở trang chủ", (await v1.textContent("#lobbyRooms")).includes(code));
  const st = await v2.textContent("#lobbyStats"); console.log("  ", st);
  ok("đếm 3 người truy cập", /3 người đang truy cập/.test(st));
  await v1.fill("#nameIn", "Lan"); await v1.click(`[data-lobby="${code}"]`);
  await v1.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.players.length === 2, null, { timeout: 15000 }).catch(() => {});
  ok("bấm Vào là vào được phòng", (await v1.evaluate(() => window.__kbs.ui.view && window.__kbs.ui.view.code)) === code);
  // khóa phòng thì biến khỏi danh sách
  await host.click("[data-act=lock]"); await v2.waitForTimeout(8000);
  ok("phòng khóa hiện là đã khóa, không có nút Vào", (await v2.textContent("#lobbyRooms")).includes("đã khóa") && !(await v2.$(`[data-lobby="${code}"]`)));
  // máy giữ sổ tắt trang: sảnh vẫn chạy
  await v2.close(); await host.waitForTimeout(22000);
  const st2 = await host.textContent("#lobbyStats"); console.log("  ", st2);
  ok("đóng một máy vẫn đếm đúng", /2 người đang truy cập/.test(st2));
  // máy giữ sổ tắt trang: máy khác tự lên thay
  const dir = (await v1.evaluate(() => KbsLobby.isDir())) ? v1 : host, other = dir === v1 ? host : v1;
  await dir.close(); await other.waitForTimeout(25000);
  const st3 = await other.textContent("#lobbyStats"); console.log("  ", st3, "giữ sổ mới:", await other.evaluate(() => KbsLobby.isDir()));
  ok("máy giữ sổ tắt thì máy khác lên thay", /1 người đang truy cập/.test(st3));
  console.log("ERRORS", errs.length ? errs : "none"); await b.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
