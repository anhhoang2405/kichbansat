global.window = globalThis;
require("../cases/hoa-su.js");
const {createState, Engine} = require("../engine.js");
const C = window.KBS_CASES["hoa-su"];
const s = createState("ABCDE","hoa-su","h","Host");
const e = new Engine(C, s);
["a","b","c","d"].forEach((p,i)=>e.join(p,"P"+i));
e.shuffleSeats(); console.log(e.canStart());
e.start(1);
const pids = s.order;
const byChar = c => pids.find(p=>s.players[p].charId===c);
const step = () => { pids.forEach(p=>e.setReady(p,true)); };
step(); step(); // intro -> read -> intros
console.log("phase", s.phase, C.phases[s.phase].key, s.spotlight && s.spotlight.order.length);
step(); // -> search1
pids.forEach(p=>{ e.search(p,"Thư phòng"); e.search(p,"Bếp"); e.search(p,"Vườn"); });
console.log("holders", Object.keys(s.holders).length, e.takeFx().filter(f=>f.kind==="toast").length);
step(); step(); // talk1 -> search2
const nv1 = byChar("NV1"); e.search(nv1,"Phòng Quân"); console.log("own room blocked:", !Object.values(s.holders).includes("V2-05"));
const nv4 = byChar("NV4"); e.search(nv4,"Thư phòng"); e.search(nv4,"Thư phòng"); e.search(nv4,"Thư phòng"); console.log("NV4 cards", Object.keys(s.holders).filter(k=>s.holders[k]===nv4));
e.revealCard(nv4, "V2-01"); 
step(); // -> talk2 ; stars revealed
console.log("public", Object.keys(s.public).join(","));
e.requestHint(pids[0]); e.requestHint(pids[1]); e.requestHint(pids[2]); console.log("hints", s.hintsGiven);
step(); // vote
console.log("phase", C.phases[s.phase].key);
pids.forEach((p,i)=> e.vote(p,{culprit: i<3?"NV3":"NV2", time: i<2?"before":"after", motive:"m1986"}));
console.log("phase", C.phases[s.phase].key);
console.log(JSON.stringify(s.results.rows.map(r=>[r.charId,r.score,r.items.map(i=>i.ok?i.pts:0).join("+")]))); console.log(s.results.tally, s.results.caught);
const v = e.viewFor(pids[0]); console.log(Object.keys(v).join(","), JSON.stringify(v).length);
