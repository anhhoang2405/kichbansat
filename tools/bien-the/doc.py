# Xuất bản đọc duyệt (markdown) cho một biến thể: python3 tools/bien-the/doc.py VIP "Chú Tư" "bẫy..." <file ra>
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chung import B, ROOT
room, who, trap, outp = sys.argv[1:5]
v = json.load(open(os.path.join(ROOT, "tools/vu-an/bien-the/hoa-su-" + room + ".json"), encoding="utf-8"))
bch = {c["id"]: c for c in B["characters"]}; bc = {c["id"]: c for g in B["cards"].values() for c in g}
o = ["# Phòng VIP: %s là hung thủ" % who, "", "**Bẫy cho người chơi cũ:** " + trap, "", "## Lõi vụ án", "", v["solution"]["summary"], ""]
o += ["- **%s.** %s" % (t, x) for t, x in v["solution"]["chain"]]
if v.get("intro"): o += ["", "## Giới thiệu chung (ai cũng đọc)", ""] + [p + "\n" for p in v["intro"]]
o += ["", "## Kịch bản nhân vật", ""]
for c in sorted(v["characters"], key=lambda c: not c.get("culprit")):
    old = bch[c["id"]]["story"]
    if c["story"] == old: o += ["### %s: giữ nguyên bản thường" % c["name"], ""]; continue
    if c.get("culprit") or len([1 for a, b in zip(old, c["story"]) if a != b]) > 2 or len(old) != len(c["story"]):
        o += ["### %s%s" % (c["name"], " (HUNG THỦ)" if c.get("culprit") else ""), ""] + [p + "\n" for p in c["story"]]
    else:
        o += ["### %s: chỉ đổi đoạn sau" % c["name"], ""] + [b + "\n" for a, b in zip(old, c["story"]) if a != b]
    o += ["**Nhiệm vụ:**"] + ["- " + m for m in c["missionsText"]] + [""]
o += ["## Thẻ manh mối đổi hoặc thêm", ""]
ids = set()
for g in v["cards"].values():
    for c in g:
        ids.add(c["id"])
        if c["id"] not in bc or c != bc[c["id"]]:
            o += ["**%s · %s · %s**%s" % (c["id"], c["loc"], c["title"], " (MỚI)" if c["id"] not in bc else ""), "", c["text"], "", "_Ghi chú quản trò: %s_" % c["gm"], ""]
gone = [i for i in bc if i not in ids]
if gone: o += ["Bỏ thẻ: " + ", ".join(gone), ""]
B_ = v["ballot"]; opt = lambda q: next(x["text"] for x in B_[q]["options"] if x["id"] == B_[q]["answer"])
o += ["## Phiếu bầu", "", "Hung thủ: %s. %s → %s. Động cơ: %s." % (who, B_["time"]["label"], opt("time"), opt("motive")), "", "## Lời kết", ""]
o += ["> " + e["say"] + "\n" for e in v["solution"]["epilogue"]]
o += ["## Ảnh cần vẽ (câu lệnh ChatGPT, dán câu lệnh phong cách cũ trước)", ""]
allc = {c["id"]: c for g in v["cards"].values() for c in g}
for k in v.get("imgOwn", []):
    if k in allc: o += ["```", "Ảnh %s-%s, tỉ lệ 3:2: %s" % (room, k, allc[k]["text"]), "```"]
open(outp, "w", encoding="utf-8").write("\n".join(o)); print(outp, len("\n".join(o)))
