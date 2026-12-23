"""파일 버전(주소의 ?v=, sw.js의 V)을 내용 해시로 갱신한다. 목록 화면이나 데굴데굴 고슴도치를 고친 뒤 실행한다.
사용: python3 tools/build.py
펜토미노 달력과 똥 피하기는 각 폴더의 tools/build.py를 실행한다."""
import hashlib, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
strip = lambda s: re.sub(r'\?v=\w+', "?v=", re.sub(r'const V = "\w+"', "", s))
for name in (".", "rolling-hedgehogs"):
    d = root / name; page, sw = d / "index.html", d / "sw.js"
    h = hashlib.sha256((strip(page.read_text(encoding="utf-8")) + strip(sw.read_text(encoding="utf-8"))).encode())
    files = sorted(p for g in ("*.js", "*.webp", "*.webmanifest", "img/*.webp", "fonts/*.woff2", "icons/*.png") for p in d.glob(g) if p != sw)
    for p in files: h.update(p.read_bytes())
    v = h.hexdigest()[:8]
    page.write_text(re.sub(r'\?v=\w+', "?v=" + v, page.read_text(encoding="utf-8")), encoding="utf-8")
    sw.write_text(re.sub(r'const V = "\w+"', f'const V = "{v}"', sw.read_text(encoding="utf-8"), count=1), encoding="utf-8")
    print(name, v)
