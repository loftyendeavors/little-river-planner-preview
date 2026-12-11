"""Builds css/look.css for the working site: generated neutralisers from app.css + the hand-written layer."""
import re, sys
from pathlib import Path
repo, src, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
css = (repo / "css/app.css").read_text(encoding="utf8")
nc = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
R = [(m.group(1).strip(), m.group(2)) for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", nc)]
def clean(s):
    s = re.sub(r"\s+", " ", s)
    s = re.sub(r"^.*@media[^{]*$", "", s)
    return s.strip()
up = sorted({clean(s) for s, b in R if re.search(r"text-transform:\s*uppercase", b) and clean(s) and not clean(s).startswith("@")})
st = sorted({clean(s) for s, b in R if "font-stretch" in b and clean(s) and not clean(s).startswith("@")})
mono = sorted({clean(s) for s, b in R if "var(--mono)" in b and clean(s) and not clean(s).startswith("@")})
gen = "/* generated from app.css: one voice. Labels in sentence case, titles at their own width, figures aligned. */\n"
gen += ":is(" + ",\n".join(up) + ") { text-transform: none; letter-spacing: 0; }\n"
gen += ":is(" + ",\n".join(st) + ") { font-stretch: 100%; }\n"
gen += ":is(" + ",\n".join(mono) + ") { font-variant-numeric: tabular-nums; letter-spacing: 0; }\n"
out.write_text(src.read_text(encoding="utf8").replace("/*@@GENERATED@@*/", gen), encoding="utf8")
print("look.css", out.stat().st_size, "bytes;", len(up), "caps rules,", len(st), "condensed,", len(mono), "mono")
