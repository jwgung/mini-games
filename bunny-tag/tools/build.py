"""글꼴 부분 집합과 파일 버전을 만든다. 게임 파일을 고친 뒤 실행한다.
사용: python3 tools/build.py [node_modules/@fontsource 폴더]
폴더를 주면 글꼴도 다시 만든다(문구를 바꿨을 때). 원본: @fontsource/jua, @fontsource/ibm-plex-sans-kr. 필요: pip install fonttools brotli"""
import hashlib, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) > 1:
    from fontTools import subset
    from fontTools.ttLib import TTFont
    src = pathlib.Path(sys.argv[1]); (root / "fonts").mkdir(exist_ok=True)
    text = "".join((root / f).read_text(encoding="utf-8") for f in ("index.html", "game.js"))
    ko = {ord(c) for c in text if ord(c) > 0x10FF}
    la = set(range(0x20, 0x7F)) | {ord(c) for c in text if 0x7F < ord(c) <= 0x2FFF}
    for out, pkg, weight, family in [("title", "jua", 400, "BT Title"), ("text", "ibm-plex-sans-kr", 400, "BT Text"), ("bold", "ibm-plex-sans-kr", 600, "BT Text")]:
        for part, chars in (("latin", la), ("korean", ko)):
            f = TTFont(src / pkg / "files" / f"{pkg}-{part}-{weight}-normal.woff2")
            o = subset.Options(); o.flavor = "woff2"; o.name_IDs = [0, 1, 2, 4, 6, 13, 14]; o.notdef_outline = True
            s = subset.Subsetter(o); s.populate(unicodes=chars); s.subset(f)
            for n in f["name"].names:  # OFL: 수정한 글꼴은 원래 이름을 쓰지 않는다
                if n.nameID in (1, 4): n.string = family
                if n.nameID == 6: n.string = family.replace(" ", "")
            name = f"{out}-{'ko' if part == 'korean' else 'latin'}.woff2"; f.flavor = "woff2"; f.save(root / "fonts" / name)
            print(name, (root / "fonts" / name).stat().st_size, "없는 글자:", "".join(map(chr, sorted(chars - set(f.getBestCmap())))))
strip = lambda s: re.sub(r'\?v=\w+', "?v=", re.sub(r'const V = "\w+"', "", s))
page, sw = root / "index.html", root / "sw.js"
h = hashlib.sha256((strip(page.read_text(encoding="utf-8")) + strip(sw.read_text(encoding="utf-8"))).encode())
for f in ["engine.js", "puzzles.js", "draw.js", "game.js", "bunnies.webp", "manifest.webmanifest", *sorted(p.relative_to(root) for d in ("fonts", "icons") for p in (root / d).glob("*.*2") or []), *sorted(p.relative_to(root) for p in (root / "icons").glob("*.png"))]: h.update((root / f).read_bytes())
v = h.hexdigest()[:8]
page.write_text(re.sub(r'\?v=\w+', "?v=" + v, page.read_text(encoding="utf-8")), encoding="utf-8")
sw.write_text(re.sub(r'const V = "\w+"', f'const V = "{v}"', sw.read_text(encoding="utf-8"), count=1), encoding="utf-8")
print("version", v)
