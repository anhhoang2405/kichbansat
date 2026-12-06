// Tạo mật khẩu mới cho phòng VIP trong slots.js (sảnh chờ).
//   node tools/vip-pass.js hoa-su 4      -> in mật khẩu VIP 1..4 và ghi lại slots.js (mật khẩu cũ hết hiệu lực)
//   node tools/vip-pass.js hoa-su 4 2    -> chỉ đổi mật khẩu VIP 2
// Máy chủ tự đọc lại slots.js sau tối đa 30 giây kể từ khi bản mới lên main.
const fs = require("fs"), path = require("path"), c = require("crypto");
const [id, nArg, only] = process.argv.slice(2);
if (!id) { console.error("Cách dùng: node tools/vip-pass.js <mã vụ> <số phòng VIP> [chỉ đổi phòng số]"); process.exit(1); }
const FILE = path.join(__dirname, "..", "slots.js");
const txt = fs.readFileSync(FILE, "utf8"), m = txt.match(/KBS_SLOTS\s*=\s*(\{[\s\S]*\})\s*;/);
const cfg = JSON.parse(m[1]); const S = (cfg[id] = cfg[id] || { free: [], vip: [] });
const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", pre = (S.free[0] || "XX").replace(/\d+$/, "") || "XX";
const n = Number(nArg || S.vip.length || 4);
for (let i = 1; i <= n; i++) {
  if (only && Number(only) !== i) continue;
  let p = ""; for (let j = 0; j < 8; j++) p += A[c.randomInt(A.length)];
  const salt = c.randomBytes(16), hash = c.scryptSync(p, salt, 32, { N: 16384, r: 8, p: 1 });
  S.vip[i - 1] = { code: (S.vip[i - 1] && S.vip[i - 1].code) || pre + "VIP" + i, salt: salt.toString("base64"), hash: hash.toString("base64") };
  console.log("VIP " + i + ": " + p.slice(0, 4) + "-" + p.slice(4));
}
S.vip = S.vip.slice(0, n);
fs.writeFileSync(FILE, txt.replace(m[1], JSON.stringify(cfg)));
