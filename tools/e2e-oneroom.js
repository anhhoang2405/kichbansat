// Mỗi máy chỉ làm chủ 1 phòng. Cần :8080 và peer-server :9000.
const { chromium } = require("playwright");
const BASE = "http://127.0.0.1:8080/index.html?signal=127.0.0.1:9000&dev=1";
const ok = (n, v) => console.log((v ? "OK  " : "FAIL") + " " + n);
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext();
  const t1 = await ctx.newPage(); await t1.goto(BASE); await t1.fill("#nameIn", "A"); await t1.click("#createBtn");
  await t1.waitForFunction(() => window.__kbs.ui.view && window.__kbs.ui.view.code);
  const t2 = await ctx.newPage(); await t2.goto(BASE); await t2.fill("#nameIn", "A"); await t2.click("#createBtn"); await t2.waitForTimeout(1500);
  ok("tab thứ hai không tạo thêm phòng", !(await t2.evaluate(() => window.__kbs.engine)) && (await t2.textContent("#homeErr")).includes("Mỗi máy chỉ mở được 1 phòng"));
  await t1.close(); await t2.waitForTimeout(500);
  await t2.click("#createBtn"); await t2.waitForTimeout(2000);
  ok("tắt tab cũ thì tạo được", !!(await t2.evaluate(() => window.__kbs.engine)));
  await b.close();
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
