// Tạo mật khẩu phòng cho vụ giới hạn số phòng (ROOM_LOCK trong app.js).
//   node tools/room-pass.js 2        -> in ra 2 mật khẩu mới + khối ROOM_LOCK để dán vào app.js
// Mỗi mật khẩu ứng với một mã phòng cố định nên một lúc chỉ mở được một phòng.
const c = require("crypto");
const N = Number(process.argv[2] || 2), iter = 150000, salt = c.randomBytes(16).toString("base64");
const P = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", R = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const rooms = [];
for (let i = 0; i < N; i++) {
  let p = ""; for (let j = 0; j < 8; j++) p += P[c.randomInt(P.length)];
  const k = c.pbkdf2Sync(p, Buffer.from(salt, "base64"), iter, 32, "sha256");
  rooms.push(k.subarray(0, 16).toString("hex"));
  console.log("Phòng " + (i + 1) + ": mật khẩu " + p.slice(0, 4) + "-" + p.slice(4) + "  (mã phòng " + [...k.subarray(16, 21)].map((x) => R[x % 32]).join("") + ")");
}
console.log(JSON.stringify({ salt, iter, rooms }));
