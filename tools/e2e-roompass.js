// Thử mật khẩu phòng Hoa Sứ: sai bị báo; đúng mở phòng mã cố định; mật khẩu đang dùng không mở phòng thứ 2; khách vào bằng mã không cần mật khẩu.
//   MK1=<mật khẩu phòng 1> MK2=<mật khẩu phòng 2> node tools/e2e-roompass.js   (cần máy chủ tĩnh :8080 và node tools/peer-server.js)
const { chromium } = require("playwright");
const ROOT = "http://127.0.0.1:8080/index.html?signal=127.0.0.1:9000&dev=1&khoa=1&vu=hoa-su";
(async () => {
  const browser = await chromium.launch(); const errs = [];
  const mk = async (n) => { const p = await (await browser.newContext()).newPage(); p.on("pageerror", (e) => errs.push(n + ": " + e.message)); await p.goto(ROOT); await p.waitForTimeout(600); return p; };
  const create = async (p, name, pass) => {
    await p.fill("#nameIn", name); await p.click("#createBtn"); await p.waitForSelector(".overlay input");
    await p.fill(".overlay input", pass); await p.click(".overlay [data-yes]");
  };
  const online = (p) => p.waitForFunction(() => document.querySelector("#netDot").classList.contains("online"), null, { timeout: 20000 });
  const a = await mk("A");
  await create(a, "Chủ A", "SAI-0000"); await a.waitForFunction(() => /Sai/.test(document.querySelector(".overlay [data-err]").textContent), null, { timeout: 20000 });
  console.log("sai mật khẩu: bị báo");
  await a.fill(".overlay input", process.env.MK1.toLowerCase()); await a.click(".overlay [data-yes]"); await online(a);
  const code1 = (await a.textContent("#codePill")).trim(); console.log("phòng 1 mở, mã " + code1);
  const b = await mk("B"); await create(b, "Chủ B", process.env.MK1);
  await b.waitForFunction(() => /đang có người chơi/.test(document.querySelector("#homeErr").textContent), null, { timeout: 30000 });
  console.log("mật khẩu 1 lần hai: bị chặn → " + (await b.textContent("#homeErr")));
  await create(b, "Chủ B", process.env.MK2); await online(b);
  const code2 = (await b.textContent("#codePill")).trim(); if (code2 === code1) throw new Error("hai phòng trùng mã");
  console.log("phòng 2 mở, mã " + code2);
  const g = await mk("G"); await g.fill("#codeIn", code1); await g.fill("#nameIn", "Khách"); await g.click("#joinBtn");
  await g.waitForFunction(() => window.__kbs && window.__kbs.ui.view && window.__kbs.ui.view.players.length === 2, null, { timeout: 30000 });
  if (await g.$(".overlay input")) throw new Error("khách bị hỏi mật khẩu");
  console.log("khách vào phòng 1 bằng mã, không cần mật khẩu");
  await a.close(); await a.context().close(); await b.waitForTimeout(6000);
  const c = await mk("C"); await create(c, "Chủ C", process.env.MK1); await online(c);
  console.log("phòng 1 đóng thì mật khẩu 1 mở lại được: " + (await c.textContent("#codePill")).trim());
  console.log(errs.length ? "LỖI TRANG:\n" + errs.join("\n") : "không có lỗi trang");
  await browser.close(); process.exit(errs.length ? 1 : 0);
})().catch((e) => { console.error("HỎNG:", e.message); process.exit(1); });
