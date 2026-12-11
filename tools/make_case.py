# Dựng một vụ án cho web từ file JSON nguồn (tools/vu-an/<mã>.json).
#   python3 tools/make_case.py tools/vu-an/<mã>.json      -> kiểm tra, sinh cases/<mã>.js, thêm vào cases/list.js
#   python3 tools/make_case.py --dump hoa-su               -> xuất vụ đang có ra tools/vu-an/hoa-su.json
# Định dạng xem tools/CASE_FORMAT.md. Lỗi thì in danh sách và thoát mã 1, không ghi gì.
import json, os, re, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SFX = "thunder rainUp wind glass chime1 clockStrike shatter powerDown scream sting heartbeat paper doorCreak fireCrackle dawn whoosh tick message turn swell".split()
AMB = "storm clock fire heart dawn dark".split()
VFX = "lightning blackout flash".split()
MOODS = "slow tense shock whisper calm old".split()
MISSION = {"cardHidden": ["card"], "holdsCard": ["card"], "notTopVoted": ["who"], "majority": ["q", "value"]}


def load_js(cid):
    js = open(os.path.join(ROOT, "cases", cid + ".js"), encoding="utf-8").read()
    return json.loads(js[js.index("] = ") + 4: js.rstrip().rindex(";")])


def check(c):
    E = []
    err = E.append
    for k in ["id", "title", "tagline", "players", "minutes", "intro", "characters", "locations", "cards", "phases", "narration", "ballot", "scoring", "solution"]:
        if k not in c: err("thiếu trường " + k)
    if E: return E
    if not re.fullmatch(r"[a-z0-9-]+", c["id"]): err("id chỉ gồm chữ thường không dấu, số, gạch ngang")
    chars = {ch["id"]: ch for ch in c["characters"]}
    if len(chars) != c["players"]: err("players=%d nhưng có %d nhân vật" % (c["players"], len(chars)))
    culprits = [ch["id"] for ch in c["characters"] if ch.get("culprit")]
    if len(culprits) != 1: err("phải có đúng 1 nhân vật culprit: true, đang có %s" % culprits)
    for ch in c["characters"]:
        for k in ["id", "name", "short", "role", "color", "story", "missionsText"]:
            if not ch.get(k): err("nhân vật %s thiếu %s" % (ch.get("id"), k))
        if not isinstance(ch.get("story"), list): err("nhân vật %s: story phải là danh sách đoạn văn" % ch.get("id"))
        if "act2" in ch and not isinstance(ch["act2"], list): err("nhân vật %s: act2 phải là danh sách đoạn văn" % ch.get("id"))
    cards = {}
    for pile in ["scene", "r1", "twist", "r2", "final"]:
        for cd in c["cards"].get(pile, []):
            if cd["id"] in cards: err("trùng mã thẻ " + cd["id"])
            cards[cd["id"]] = (pile, cd)
            for k in ["id", "loc", "title", "text", "kind"]:
                if not cd.get(k): err("thẻ %s thiếu %s" % (cd.get("id"), k))
            cd.setdefault("star", False); cd.setdefault("gm", "")
            if pile in ("r1", "r2") and cd["loc"] not in c["locations"].get(pile, []):
                err("thẻ %s ở '%s' nhưng locations.%s không có địa điểm này" % (cd["id"], cd["loc"], pile))
    for r in ["r1", "r2"]:
        for loc in c["locations"].get(r, []):
            if not any(cd["loc"] == loc for cd in c["cards"].get(r, [])): err("địa điểm '%s' (%s) không có thẻ nào" % (loc, r))
    for room, who in c.get("roomOwner", {}).items():
        if who not in chars: err("roomOwner '%s' trỏ tới %s không tồn tại" % (room, who))
    keys = [p["key"] for p in c["phases"]]
    for p in c["phases"]:
        if p.get("ambience") and p["ambience"] not in AMB: err("giai đoạn %s: ambience '%s' không có (dùng %s)" % (p["key"], p["ambience"], AMB))
        if p.get("narrate") and p["narrate"] not in c["narration"]: err("giai đoạn %s: narration '%s' không có" % (p["key"], p["narrate"]))
        if p.get("reveal") and p["reveal"] not in c["cards"]: err("giai đoạn %s: reveal '%s' sai" % (p["key"], p["reveal"]))
        if p.get("search") and p["search"]["round"] not in ("r1", "r2"): err("giai đoạn %s: search.round phải là r1/r2" % p["key"])
    if not any(p.get("vote") for p in c["phases"]): err("thiếu giai đoạn bỏ phiếu (vote: true)")
    if not c["phases"] or not c["phases"][-1].get("final"): err("giai đoạn cuối phải có final: true")
    for k, lines in c["narration"].items():
        for i, l in enumerate(lines):
            if l.get("sfx") and l["sfx"] not in SFX: err("lời dẫn %s[%d]: sfx '%s' không có" % (k, i, l["sfx"]))
            if l.get("vfx") and l["vfx"] not in VFX: err("lời dẫn %s[%d]: vfx '%s' không có" % (k, i, l["vfx"]))
            if l.get("mood") and l["mood"] not in MOODS: err("lời dẫn %s[%d]: mood '%s' không có" % (k, i, l["mood"]))
    B = c["ballot"]
    if B["culprit"]["answer"] not in chars: err("ballot.culprit.answer phải là mã nhân vật")
    if culprits and B["culprit"]["answer"] != culprits[0]: err("ballot.culprit.answer khác nhân vật culprit")
    for q in ["time", "motive"]:
        ids = [o["id"] for o in B[q]["options"]]
        if B[q]["answer"] not in ids: err("ballot.%s.answer không nằm trong options" % q)
    for cid, ms in c["scoring"]["missions"].items():
        if cid not in chars: err("scoring.missions có %s không tồn tại" % cid)
        for m in ms:
            if m.get("type") not in MISSION:
                err("nhiệm vụ %s: type '%s' không hỗ trợ (dùng %s)" % (cid, m.get("type"), list(MISSION))); continue
            for f in MISSION[m["type"]]:
                if f not in m: err("nhiệm vụ %s/%s thiếu %s" % (cid, m["type"], f))
            if "card" in m and m["card"] not in cards: err("nhiệm vụ %s: thẻ %s không có" % (cid, m["card"]))
            if "who" in m and m["who"] not in chars: err("nhiệm vụ %s: who %s không có" % (cid, m["who"]))
    for ch in chars:
        if ch not in c["scoring"]["missions"]: err("nhân vật %s chưa có nhiệm vụ tính điểm" % ch)
    for e in c["solution"].get("epilogue", []):
        if e["who"] not in chars: err("epilogue who %s không có" % e["who"])
    if c.get("mapDetailCard") and c["mapDetailCard"] not in cards: err("mapDetailCard không có")
    if "claude" in json.dumps(c, ensure_ascii=False).lower(): err("nội dung có chữ 'Claude', phải bỏ")
    return E


def finish(c):
    # mã file giọng thu sẵn cho từng câu dẫn (audio/<mã vụ>/<key>-<i>.mp3) và giọng mặc định
    for key, lines in c["narration"].items():
        for i, l in enumerate(lines):
            if not l.get("say"): continue
            l.setdefault("audio", key + "-" + str(i))
            if l.get("voice") == "old": l["mood"] = "old"
    for i, e in enumerate(c["solution"].get("epilogue", [])):
        e.setdefault("audio", "epi-" + str(i)); e.setdefault("mood", "calm")
    c.setdefault("hints", []); c.setdefault("roomOwner", {}); c.setdefault("rules", [])
    return c


def locked_js(c, password):
    # vụ có mật khẩu: chỉ ghi dữ liệu đã mã hóa AES-GCM, khóa sinh từ mật khẩu bằng PBKDF2-SHA256 (cases/unlock.js giải mã)
    import base64
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
    from cryptography.hazmat.primitives import hashes
    salt, iv, it = os.urandom(16), os.urandom(12), 600000
    key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=it).derive(password.encode())
    data = AESGCM(key).encrypt(iv, json.dumps(c, ensure_ascii=False).encode(), None)
    b = lambda x: base64.b64encode(x).decode()
    meta = {"title": c["title"], "players": c["players"], "ver": str(int(time.time())), "iter": it, "salt": b(salt), "iv": b(iv), "data": b(data)}
    return ("// Vụ có mật khẩu, sinh bởi tools/make_case.py --khoa. Nguồn JSON không để trong kho mã.\nwindow.KBS_LOCKED = window.KBS_LOCKED || {};\nwindow.KBS_LOCKED["
            + json.dumps(c["id"]) + "] = " + json.dumps(meta) + ";\n")


def register(cid):
    p = os.path.join(ROOT, "cases", "list.js"); s = open(p, encoding="utf-8").read()
    m = re.search(r"window\.KBS_CASE_LIST = (\[.*?\]);", s)
    ids = json.loads(m.group(1))
    if cid not in ids: ids.append(cid)
    s = s.replace(m.group(0), "window.KBS_CASE_LIST = " + json.dumps(ids) + ";")
    s = re.sub(r'window\.KBS_CASE_VER = "[^"]*";', 'window.KBS_CASE_VER = "%d";' % int(time.time()), s)
    open(p, "w", encoding="utf-8").write(s)
    # đổi số phiên bản để trình duyệt tải danh sách vụ mới, không dùng bản cũ trong bộ nhớ đệm
    ver = str(int(time.time()))
    for fname in ("index.html", "studio.html"):
        ip = os.path.join(ROOT, fname)
        if os.path.exists(ip):
            h = open(ip, encoding="utf-8").read()
            open(ip, "w", encoding="utf-8").write(re.sub(r'cases/list\.js\?v=[^"]*', "cases/list.js?v=" + ver, h))
    return ids


def main():
    a = sys.argv[1:]
    if a[:1] == ["--dump"]:
        c = load_js(a[1]); os.makedirs(os.path.join(ROOT, "tools", "vu-an"), exist_ok=True)
        out = os.path.join(ROOT, "tools", "vu-an", a[1] + ".json")
        json.dump(c, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1); print("đã xuất", out); return
    khoa = None
    if "--khoa" in a: i = a.index("--khoa"); khoa = a[i + 1]; del a[i:i + 2]
    c = json.load(open(a[0], encoding="utf-8"))
    E = check(c)
    if E:
        print("LỖI (%d):" % len(E)); [print(" -", e) for e in E]; sys.exit(1)
    # biến thể theo phòng (vd. phòng VIP đổi hung thủ): tools/vu-an/bien-the/<mã>-<PHÒNG>.json, chỉ chứa phần đổi
    import glob, copy
    for vp in sorted(glob.glob(os.path.join(ROOT, "tools", "vu-an", "bien-the", c["id"] + "-*.json"))):
        v = json.load(open(vp, encoding="utf-8")); room = v.pop("room")
        for i, e in enumerate(v.get("solution", {}).get("epilogue", [])):
            e.setdefault("audio", room + "-epi-" + str(i)); e.setdefault("mood", "calm")  # câu mới chưa thu giọng thì đọc bằng giọng trình duyệt
        m = copy.deepcopy(c); m.update(copy.deepcopy(v))
        VE = check(m)
        if VE:
            print("LỖI biến thể %s (%d):" % (room, len(VE))); [print(" -", e) for e in VE]; sys.exit(1)
        for r in v.pop("rooms", [room]): c.setdefault("variantOf", {})[r] = room  # một bản riêng dùng cho nhiều phòng
        c.setdefault("variants", {})[room] = v
    finish(c)
    if khoa: js = locked_js(c, khoa)
    else: js = "// Sinh tự động bởi tools/make_case.py từ tools/vu-an/" + c["id"] + ".json — sửa file JSON rồi chạy lại.\nwindow.KBS_CASES = window.KBS_CASES || {};\nwindow.KBS_CASES[" + json.dumps(c["id"]) + "] = " + json.dumps(c, ensure_ascii=False, indent=1) + ";\n"
    open(os.path.join(ROOT, "cases", c["id"] + ".js"), "w", encoding="utf-8").write(js)
    ids = register(c["id"])
    n = sum(len(v) for v in c["cards"].values())
    print("ok: cases/%s.js · %d người · %d thẻ · %d giai đoạn · danh sách vụ: %s" % (c["id"], c["players"], n, len(c["phases"]), ids))


if __name__ == "__main__":
    main()
