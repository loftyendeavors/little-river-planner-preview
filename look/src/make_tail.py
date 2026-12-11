"""The closing section for css/app.css, built against the repository's own style sheet and put on its scale by its own tool.
usage: make_tail.py <repo> <issue-number> -> writes impl/tail.css and prints the scale check's verdict"""
import pathlib, subprocess, sys, shutil
repo, issue = sys.argv[1], sys.argv[2]; work = pathlib.Path('/home/claude/work')
subprocess.run(['python3', 'look/gen.py', repo, 'look/look-src.css', '/tmp/look-raw2.css'], check=True, cwd=work, capture_output=True)
HEAD = f"""
/* ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
   THE LOOK (Dec 11, 2026; DESIGN.md, "The look"). One closing section, for the screen only: a printed sheet keeps the
   rules above. It restates colour, type and frame for every screen. The rules above that it overrides are deleted area
   by area (#{issue}), each deletion shown to change no picture; until then, change a screen's look here.
   ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════ */
@media screen {{
"""
chk = pathlib.Path('/tmp/scalechk2'); (chk / 'css').mkdir(parents=True, exist_ok=True); shutil.copy(pathlib.Path(repo, 'DESIGN.md'), chk / 'DESIGN.md')
app = pathlib.Path(repo, 'css/app.css').read_text(encoding='utf8')
assert 'THE LOOK (Dec 11' not in app, 'the section is already in css/app.css'
raw = pathlib.Path('/tmp/look-raw2.css').read_text(encoding='utf8')
raw = raw[raw.index('/* ── 1. the tokens'):]          # the preview's own opening comment stays behind
(chk / 'css/app.css').write_text(app.rstrip('\n') + '\n' + HEAD + raw.rstrip('\n') + '\n}\n', encoding='utf8')
subprocess.run(['node', 'tools/scale.mjs', 'move', str(chk)], cwd=repo, capture_output=True)
print(subprocess.run(['node', 'tools/scale.mjs', 'check', str(chk)], cwd=repo, capture_output=True, text=True).stdout.strip().splitlines()[-1][:300])
out = (chk / 'css/app.css').read_text(encoding='utf8')
assert out.startswith(app.rstrip('\n')), 'the tool changed the planner\'s own rules'
tail = out[len(app.rstrip('\n')):]
(work / 'impl/tail.css').write_text(tail, encoding='utf8'); print('tail.css', len(tail.encode()), 'bytes', tail.count('{') == tail.count('}'))
