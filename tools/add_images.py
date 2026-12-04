# Thêm ảnh minh họa: python3 tools/add_images.py <ảnh gốc> <mã> [<ảnh gốc> <mã> ...]
# mã: cover, dinner, study, char-NV1..NV5, hoặc mã thẻ (V1-01, T-02, V2-12...). Ảnh được thu nhỏ, đổi sang webp, ghi vào manifest.
import sys, json, hashlib, os
from PIL import Image, ImageOps
CASE = os.environ.get("CASE", "hoa-su")
root = os.path.join(os.path.dirname(__file__), "..", "images", CASE)
os.makedirs(root, exist_ok=True)
man_path = os.path.join(root, "manifest.json")
man = json.load(open(man_path)) if os.path.exists(man_path) else {}
args = sys.argv[1:]
for src, key in zip(args[0::2], args[1::2]):
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    if key in ("cover", "dinner", "study"): size, ratio = 1600, 16 / 9
    elif key.startswith("char-"): size, ratio = 640, 1.0
    else: size, ratio = 900, 4 / 3
    w, h = im.size
    if abs(w / h - ratio) > 0.02:  # cắt giữa cho đúng tỉ lệ khung
        if w / h > ratio: nw = int(h * ratio); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
        else: nh = int(w / ratio); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    if im.width > size: im = im.resize((size, round(size / ratio)), Image.LANCZOS)
    out = os.path.join(root, key + ".webp")
    im.save(out, "WEBP", quality=74, method=6)
    man[key] = hashlib.sha1(open(out, "rb").read()).hexdigest()[:8]
    print(key, im.size, os.path.getsize(out) // 1024, "KB")
json.dump(man, open(man_path, "w"), indent=0, sort_keys=True)
