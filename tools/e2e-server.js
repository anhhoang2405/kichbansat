// Thử chế độ có máy chủ thật: 5 người chơi, chủ phòng tắt trang giữa ván mà phòng vẫn chạy, chủ phòng quay lại,
// máy chủ khởi động lại không mất ván, chủ phòng rời thì chuyển quyền.
// Cần: python3 -m http.server 8080 (trong repo), node server/server.js (cổng 8787). Thoại: livekit-server --dev.
// Chạy: node tools/e2e-server.js   (RESTART="lệnh khởi động lại máy chủ" để thử khởi động lại)
const { chromium } = require("playwright");
const { execSync } = require("child_process");
const SRV = process.env.SRV || "ws://127.0.0.1:8787";
const BASE = "http://127.0.0.1:8080/index.html?dev=1&server=" + encodeURIComponent(SRV);
const ok = (c, t) => { if (!c) { console.error("❌ " + t); process.exitCode = 1; } else console.log("✓ " + t); };
(async () => {
  const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
  const errs = [];
  const ctxs = [];
  const mk = async (name) => {
    const ctx = await browser.newContext({ viewport: { width: 1200, height: 820 }, permissions: ["microphone"] }); ctxs.push(ctx);
    const p = await ctx.newPage();
    p.on("console", (m) => { if (m.type() === "error" && !/fonts|ERR_|net::|favicon|404/.test(m.text())) errs.push(name + ": " + m.text()); });
    p.on("pageerror", (e) => errs.push(name + " PAGEERR: " + e.message));
    p.on("dialog", (d) => d.accept());
    return p;
  };
  const view = (p) => p.evaluate(() => window.__kbs.ui.view);
  let host = await mk("host");
  await host.goto(BASE);
  await host.fill("#nameIn", "Hoàng"); await host.click("#createBtn");
  await host.waitForFunction(() => window.__kbs.ui.view, null, { timeout: 10000 });
  const code = (await view(host)).code; console.log("phòng", code);
  const names = ["Lan", "Minh", "Tú", "Vy"], players = [];
  for (const n of names) { const p = await mk(n); await p.goto(BASE); await p.fill("#nameIn", n); await p.fill("#codeIn", code); await p.click("#joinBtn"); players.push(p); }
  for (const p of players) await p.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.players.length === 5, null, { timeout: 15000 });
  ok(true, "5 người vào phòng");
  const all = [host, ...players], ids = ["NV1", "NV2", "NV3", "NV4", "NV5"];
  for (let i = 0; i < 5; i++) { await all[i].click(`[data-act=pick][data-id=${ids[i]}]`); await all[i].waitForTimeout(200); }
  await host.waitForTimeout(500);
  await host.selectOption("#paceSel", "0.03"); await host.click("[data-act=start]");
  await host.waitForFunction(() => window.__kbs.ui.view.phase === 0, null, { timeout: 8000 });
  ok(true, "bắt đầu ván");

  // thoại: Lan bật mic, Minh phải thấy Lan trong kênh
  if (!process.env.NOVOICE) {
    await players[0].click("#micBtn").catch(() => {});
    await players[1].waitForFunction(() => window.KbsVoice.connectedCount() >= 3, null, { timeout: 20000 }).then(() => ok(true, "thoại: đã vào kênh LiveKit, thấy người khác"), () => ok(false, "thoại: không thấy người khác trong kênh"));
    await players[0].waitForFunction(() => !window.KbsVoice.muted, null, { timeout: 10000 }).then(() => ok(true, "thoại: Lan bật được mic"), () => ok(false, "thoại: Lan không bật được mic"));
    await players[1].waitForFunction(() => document.querySelectorAll("audio").length >= 1, null, { timeout: 15000 }).then(() => ok(true, "thoại: Minh nhận được luồng tiếng của Lan"), () => ok(false, "thoại: Minh không nhận được tiếng"));
  }

  // chủ phòng tắt trang giữa ván
  await ctxs[0].close();
  await players[0].waitForFunction(() => { const v = window.__kbs.ui.view; return !v.players.find((p) => p.host).online; }, null, { timeout: 40000 });
  await players[0].fill("#chatIn", "Chủ phòng đi rồi mà vẫn chat được"); await players[0].press("#chatIn", "Enter");
  await players[1].waitForFunction(() => window.__kbs.ui.view.chat.some((m) => /vẫn chat được/.test(m.text)), null, { timeout: 8000 })
    .then(() => ok(true, "chủ phòng tắt trang: phòng vẫn chạy, chat vẫn tới"), () => ok(false, "chủ phòng tắt trang: phòng không chạy"));
  // ván vẫn đi tiếp khi chủ phòng vắng (mọi người bấm sẵn sàng)
  const ph0 = (await view(players[0])).phase;
  for (const p of players) { const b = await p.$("[data-act=ready]"); if (b) await b.click(); await p.waitForTimeout(150); }
  await players[0].waitForTimeout(1500);
  console.log("vòng", ph0, "->", (await view(players[0])).phase);

  // chủ phòng quay lại (máy khác, nhập đúng tên cũ): nhận lại ghế và quyền
  host = await mk("host2"); await host.goto(BASE);
  await host.fill("#nameIn", "Hoàng"); await host.fill("#codeIn", code); await host.click("#joinBtn");
  await host.waitForFunction(() => { const v = window.__kbs.ui.view; return v && v.me && v.me.charId === "NV1"; }, null, { timeout: 15000 })
    .then(() => ok(true, "chủ phòng quay lại bằng máy khác: về đúng vai NV1"), () => ok(false, "chủ phòng quay lại không về vai"));
  const hv = await view(host); ok(hv.hostPid === hv.me.pid, "chủ phòng vẫn giữ quyền chủ phòng");

  // máy chủ khởi động lại
  if (process.env.RESTART) {
    execSync(process.env.RESTART, { stdio: "inherit" });
    await players[2].waitForTimeout(3000);
    await players[2].fill("#chatIn", "sau khi khởi động lại"); await players[2].press("#chatIn", "Enter");
    await players[3].waitForFunction(() => window.__kbs.ui.view.chat.some((m) => /sau khi khởi động lại/.test(m.text)), null, { timeout: 20000 })
      .then(() => ok(true, "máy chủ khởi động lại: ván còn nguyên, mọi người tự nối lại"), () => ok(false, "máy chủ khởi động lại: mất ván"));
    const v = await view(players[3]); ok(v.players.length === 5 && v.phase >= 0, "ván còn đủ 5 người, đang ở vòng " + v.phase);
  }

  // chủ phòng bấm Rời phòng: chuyển quyền cho người khác
  await host.click("#leaveBtn"); await host.click("[data-yes]");
  await players[0].waitForFunction(() => { const v = window.__kbs.ui.view; return v.hostPid === v.me.pid || v.players.some((p) => p.host && p.name !== "Hoàng"); }, null, { timeout: 10000 })
    .then(() => ok(true, "chủ phòng rời: quyền chuyển cho người khác"), () => ok(false, "chủ phòng rời: không chuyển quyền"));

  // sảnh chung thấy phòng
  const home = await mk("home"); await home.goto(BASE);
  await home.waitForFunction((c) => document.querySelector("#lobbyRooms").textContent.includes(c), code, { timeout: 10000 })
    .then(() => ok(true, "trang chủ thấy phòng đang chơi"), () => ok(false, "trang chủ không thấy phòng"));
  console.log((await home.textContent("#lobbyStats")).trim());

  console.log(errs.length ? "Lỗi trên trang:\n" + errs.join("\n") : "Không có lỗi trên trang.");
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
