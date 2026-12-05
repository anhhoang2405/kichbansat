# Đọc file Word (.docx) thành văn bản thường (tiêu đề có dấu #, bảng thành dòng "a | b | c"). Không cần cài thêm gì.
#   python3 -I tools/docx2txt.py kich-ban.docx > /tmp/kich-ban.md
import sys, zipfile, re
import xml.etree.ElementTree as ET
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"

def ptext(p):
    out = []
    for n in p.iter():
        if n.tag == W + "t": out.append(n.text or "")
        elif n.tag == W + "tab": out.append("\t")
        elif n.tag in (W + "br", W + "cr"): out.append("\n")
    return "".join(out).strip()

def level(p):
    st = p.find(W + "pPr/" + W + "pStyle")
    v = st.get(W + "val", "") if st is not None else ""
    m = re.search(r"(?:Heading|Title|u)(\d?)$", v, re.I) if re.match(r"(heading|title|u\d)", v, re.I) else None
    if not m: return 0
    return int(m.group(1)) if m.group(1) else 1

def main(path):
    z = zipfile.ZipFile(path)
    body = ET.fromstring(z.read("word/document.xml")).find(W + "body")
    lines = []
    for el in body:
        if el.tag == W + "p":
            t = ptext(el)
            if not t: continue
            lv = level(el)
            if el.find(W + "pPr/" + W + "numPr") is not None and not lv: t = "- " + t
            lines.append(("#" * lv + " " if lv else "") + t)
        elif el.tag == W + "tbl":
            for tr in el.iter(W + "tr"):
                cells = [" ".join(ptext(p) for p in tc.iter(W + "p")).strip() for tc in tr.iter(W + "tc")]
                lines.append("| " + " | ".join(cells) + " |")
            lines.append("")
    sys.stdout.write("\n".join(lines) + "\n")

if __name__ == "__main__":
    main(sys.argv[1])
