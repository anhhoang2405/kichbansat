# Hàm dùng chung cho các file biến thể Hoa Sứ (vipN.py).
import json, copy, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
B = json.load(open(os.path.join(ROOT, "tools/vu-an/hoa-su.json"), encoding="utf-8"))

def chars(): return {c["id"]: copy.deepcopy(c) for c in B["characters"]}
def cards(): return copy.deepcopy(B["cards"])
def rep(s, a, b):
    assert a in s, "không thấy: " + a[:70]
    return s.replace(a, b)
def edit_story(c, pairs):
    st = "\n".join(c["story"])
    for a, b in pairs: st = rep(st, a, b)
    c["story"] = st.split("\n")
def card(cs, cid, **kw):
    for g in cs.values():
        for c in g:
            if c["id"] == cid:
                if kw.get("drop"): g.remove(c); return
                c.update(kw); return
    raise KeyError(cid)
def get(cs, cid): return next(c for g in cs.values() for c in g if c["id"] == cid)
def epi(): return {e["who"]: copy.deepcopy(e) for e in B["solution"]["epilogue"]}
def save(room, out):
    out = dict({"room": room}, **out)
    d = os.path.join(ROOT, "tools/vu-an/bien-the"); os.makedirs(d, exist_ok=True)
    json.dump(out, open(os.path.join(d, "hoa-su-" + room + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("ok", room)

# Mở màn chung cho các phòng VIP (người chơi cũ quay lại). Câu mới chưa thu giọng thì đọc bằng giọng trình duyệt.
def vip_extra():
    n = copy.deepcopy(B["narration"])
    n["intro"] = [
        {"sfx": "clockStrike", "say": "Có người trong các người đã từng ngồi bên lò sưởi này. Đã từng nghe chiếc đồng hồ dừng ở mười một giờ mười lăm.", "audio": "vip-intro-a", "mood": "whisper"},
        {"say": "Các người tưởng mình đã biết chuyện gì xảy ra đêm ấy. Hồ sơ này được mở lại. Đừng tin vào trí nhớ của mình.", "audio": "vip-intro-b", "mood": "slow"},
        {"pause": 1.0}] + n["intro"]
    return {"title": B["title"] + " · Hồ sơ mở lại", "narration": n}
