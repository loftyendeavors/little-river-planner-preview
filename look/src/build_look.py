"""The layer, built and put on the planner's own scale by the repository's tool; written for the screen only."""
import pathlib, subprocess
repo = '/home/claude/loftyendeavors/little-river-planner'; work = pathlib.Path('/home/claude/work'); MARK = '/* ==LOOK== */'
subprocess.run(['python3', 'look/gen.py', repo, 'look/look-src.css', '/tmp/look-raw.css'], check=True, cwd=work, capture_output=True)
chk = pathlib.Path('/tmp/scalechk'); (chk / 'css').mkdir(parents=True, exist_ok=True)
app = pathlib.Path(repo, 'css/app.css').read_text(encoding='utf8')
(chk / 'css/app.css').write_text(app + '\n' + MARK + '\n' + pathlib.Path('/tmp/look-raw.css').read_text(encoding='utf8'), encoding='utf8')
mv = subprocess.run(['node', 'tools/scale.mjs', 'move', str(chk)], cwd=repo, capture_output=True, text=True).stdout.strip().splitlines()
print('moved:', mv[-1][:120] if mv else '')
print(subprocess.run(['node', 'tools/scale.mjs', 'check', str(chk)], cwd=repo, capture_output=True, text=True).stdout.strip().splitlines()[-1][:700])
head, layer = (chk / 'css/app.css').read_text(encoding='utf8').split(MARK, 1)
assert head.rstrip() == app.rstrip(), 'the tool changed the planner\'s own part'
(work / 'out/look-layer-plain.css').write_text(layer.lstrip('\n'), encoding='utf8')
(work / 'site/css/look.css').write_text('/* The look: every rule is for the screen; a printed sheet keeps its own. */\n@media screen {\n' + layer.strip('\n') + '\n}\n', encoding='utf8')
print('look.css', (work / 'site/css/look.css').stat().st_size, 'bytes')
