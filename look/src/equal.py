"""The built app with the closing section in css/app.css shows what the same app shows with main's css/app.css and the section as a
sheet of its own (the form the owner agreed to). Run after `sh tests/setup.sh` on the feature branch.
usage: python3 equal.py <repo>   -> last line {"same": N, "of": M, "differ": [...]}"""
import json, pathlib, re, shutil, subprocess, sys
from PIL import Image, ImageChops
repo = pathlib.Path(sys.argv[1]); here = pathlib.Path(__file__).parent; work = here.parent
B = pathlib.Path('/tmp/lrf-work/app'); A = pathlib.Path('/tmp/eq-A')
assert 'THE LOOK (Dec 11' in (B / 'css/app.css').read_text(encoding='utf8'), 'run tests/setup.sh on the branch first'
shutil.rmtree(A, ignore_errors=True); shutil.copytree(B, A)
(A / 'css/app.css').write_text(subprocess.run(['git', 'show', 'origin/main:css/app.css'], cwd=repo, capture_output=True, text=True, check=True).stdout, encoding='utf8')
(A / 'css/look.css').write_text((here / 'tail.css').read_text(encoding='utf8'), encoding='utf8')
h = (A / 'index.html').read_text(encoding='utf8')
h2 = re.sub(r'(<link rel="stylesheet" href="css/app\.css[^>]*>)', r'\1\n<link rel="stylesheet" href="css/look.css">', h, count=1); assert h2 != h
(A / 'index.html').write_text(h2, encoding='utf8')
differ, n = [], 0
for name, folder in (('a', A), ('b', B)):
    for W, H, only in ((1707, 960, ''), (390, 800, 'tasks')):
        subprocess.run(['python3', str(work / 'shoot2.py'), str(folder), '/tmp/lrf-work/backup.zip', f'/tmp/eq-shots-{name}', 'eq', str(W), str(H), only], capture_output=True, text=True)
for pa in sorted(pathlib.Path('/tmp/eq-shots-a').glob('*.png')):
    pb = pathlib.Path('/tmp/eq-shots-b') / pa.name; n += 1
    if not pb.exists(): differ.append(pa.name + ': missing'); continue
    ia, ib = Image.open(pa).convert('RGB'), Image.open(pb).convert('RGB')
    box = None if ia.size != ib.size else ImageChops.difference(ia, ib).getbbox()
    if ia.size != ib.size or box: differ.append(f'{pa.name}: {box}')
print(json.dumps({'same': n - len(differ), 'of': n, 'differ': differ}))
