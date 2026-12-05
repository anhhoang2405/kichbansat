// Quản lý đóng phòng và dọn phòng bỏ hoang. Cần :8080 và peer-server :9000, XEM=<mã quản lý>.
const { chromium } = require("playwright");
const XEM = process.env.XEM || "";
const ROOT = "http://127.0.0.1:8080/", BASE = ROOT + "index.html?signal=127.0.0.1:9000&dev=1";
const ok = (n, v) => console.log((v ? "OK  " : "FAIL") + " " + n);
(async () => {
  const b = await chromium.launch({ args: ["--disable-features=WebRtcHideLocalIpsWithMdns"] });
  const errs = [];
  const mk = async (n, url) => { const p = await (await b.newContext()).newPage(); p.on("pageerror", (e) => errs.push(n + ": " + e.message)); p.on("dialog", (d) => d.accept()); await p.goto(url || BASE); return p; };
  const admin = await mk("admin", ROOT + "quanly.html?signal=127.0.0.1:9000"); await admin.fill("#keyIn", XEM); await admin.click("#loginBtn");
  const host = async (n) => { const h = await mk(n); await h.fill("#nameIn", n); await h.click("#createBtn"); await h.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.code); return [h, await h.evaluate(() => window.__kbs.ui.view.code)]; };
  const [ha, ca] = await host("A"); const pa = await mk("pa"); await pa.fill("#nameIn", "Lan"); await pa.fill("#codeIn", ca); await pa.click("#joinBtn"); await pa.waitForTimeout(2000);
  const [hb, cb] = await host("B"); const [hc, cc] = await host("C");
  await admin.waitForFunction((cs) => cs.every((c) => document.querySelector("#rooms").innerText.includes("Phòng " + c)), [ca, cb, cc], { timeout: 30000 }).catch(() => {});
  await admin.click(`[data-c="${ca}"][data-a=close]`); await pa.waitForTimeout(5000);
  ok("người chơi bị đưa về trang chủ, có lý do", (await pa.textContent("#homeErr")).includes("đóng phòng"));
  ok("chủ phòng về trang chủ, không còn nút tiếp tục", await ha.evaluate(() => !document.querySelector("#home").hidden && document.querySelector("#resumeBtn").hidden));
  ok("phòng biến khỏi trang quản lý", !(await admin.textContent("#rooms")).includes("Phòng " + ca));
  await admin.click("#cleanBtn"); await admin.waitForTimeout(5000);
  const t = await admin.textContent("#rooms");
  ok("dọn 2 phòng bỏ hoang", !t.includes("Phòng " + cb) && !t.includes("Phòng " + cc));
  console.log("ERRORS", errs.length ? errs : "none"); await b.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
