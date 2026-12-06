// Chơi thử tự động một vụ án từ đầu tới cuối bằng luật chơi thật (không cần trình duyệt).
//   node tools/case-test.js <mã vụ>
global.window = globalThis;
const id = process.argv[2] || "hoa-su", ROOMC = process.argv[3] || "ABCDE"; // tham số 2: mã phòng (thử bản riêng, vd. HSVIP1)
require("../cases/" + id + ".js");
const { createState, Engine, applyVariant } = require("../engine.js");
const C = applyVariant(window.KBS_CASES[id], ROOMC);
const fail = (m) => { console.error("HỎNG:", m); process.exit(1); };
const s = createState(ROOMC, id, "h", "Host");
const e = new Engine(C, s);
for (let i = 1; i < C.players; i++) e.join("p" + i, "Người " + i);
e.shuffleSeats();
if (!e.canStart()) fail("không bắt đầu được với " + C.players + " người");
e.start(1);
const pids = s.order.slice();
if (pids.length !== C.players) fail("số ghế " + pids.length);
let guard = 0, searched = 0;
while (!C.phases[s.phase].final && guard++ < 50) {
  const ph = C.phases[s.phase];
  if (ph.search) {
    for (const p of pids) for (let k = 0; k < 6; k++) {
      const info = e.searchInfo(p); if (!info || info.left <= 0) break;
      const L = info.locs.filter((x) => x.left > 0 && !x.blocked).sort((a, b) => b.left - a.left)[0]; if (!L) break;
      const before = Object.keys(s.holders).length; e.search(p, L.loc); if (Object.keys(s.holders).length > before) searched++; else break;
    }
  }
  if (ph.search) { const total = C.cards[ph.search.round].length, can = pids.length * ph.search.perPlayer; if (can < total) console.log("  lưu ý " + ph.key + ": " + total + " thẻ nhưng chỉ có " + can + " lượt lục soát (thẻ ★ bị sót sẽ được mở cuối vòng)"); }
  if (ph.vote) {
    pids.forEach((p) => e.vote(p, { culprit: C.ballot.culprit.answer, time: C.ballot.time.answer, motive: C.ballot.motive.answer }));
  } else pids.forEach((p) => e.setReady(p, true));
  pids.forEach((p) => JSON.stringify(e.viewFor(p)));
}
if (!C.phases[s.phase].final) fail("không tới được giai đoạn cuối");
const r = s.results; if (!r) fail("không có kết quả");
if (!r.caught) fail("bỏ phiếu đúng mà hung thủ không bị bắt");
console.log("OK " + id + ": " + C.players + " người, " + C.phases.length + " giai đoạn, rút được " + searched + " thẻ, điểm: " + r.rows.map((x) => x.charId + "=" + x.score).join(" "));
