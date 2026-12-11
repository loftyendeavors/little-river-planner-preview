"""Build 1 of the look, applied to a checkout of the planner: the closing section onto css/app.css, and DESIGN.md brought up to date.
usage: python3 apply.py <repo> <issue-number>      (run once, on the feature branch; it refuses to run twice)"""
import pathlib, re, subprocess, sys
repo, issue = pathlib.Path(sys.argv[1]), sys.argv[2]
here = pathlib.Path(__file__).parent
print(subprocess.run(['python3', str(here / 'make_tail.py'), str(repo), issue], capture_output=True, text=True, check=True).stdout.strip())
css = repo / 'css/app.css'; app = css.read_text(encoding='utf8')
assert 'THE LOOK (Dec 11' not in app
css.write_text(app.rstrip('\n') + (here / 'tail.css').read_text(encoding='utf8'), encoding='utf8')
d = repo / 'DESIGN.md'; s = d.read_text(encoding='utf8')
def swap(old, new, count=1):
    global s
    assert s.count(old) == count, (old[:60], s.count(old)); s = s.replace(old, new)
swap('One switch: bordered, the chosen side in\n  ink.', 'One switch: a track, the chosen side raised in\n  white.')
swap('| A switch | `.seg` | Bordered, the chosen side in ink |', '| A switch | `.seg` | A track, the chosen side raised in white |')
s, n = re.subn(r"The three typefaces, each in its place: Bricolage Grotesque for titles.*?the Nursery[’']s figures\)\.",
               "The one typeface of the screen, Instrument Sans in sentence case, with tabular\nfigures down a column; the three typefaces of the printed sheets (Bricolage Grotesque, Instrument Sans, JetBrains Mono), until the\nsheets are redrawn.", s, flags=re.S)
assert n == 1, 'the typefaces passage was not found'
s = s.rstrip('\n') + f"""

## The look (Dec 11, 2026)

Agreed on the owner's own plan, in three passes on a preview. On the screen:

- **The ground and the plates.** The page is a daylight grey. What the planner draws on it is a white plate with a soft fall. The
  farm (Map, Timeline) runs to the window's edges, with the header, the library, the tools and the season as plates over it. Tasks
  and Water are cards on the ground. Forecast, Nursery, Seeds, Successions and Assumptions are one white sheet.
- **One frame.** A page that is read has one width in one place (`--frame`), so its name does not move from tab to tab; Forecast
  and Seeds may run wider (`--frame-wide`). The tabs stand centred over the page on a window 1500 wide or more. Where a page is
  wide its parts stand side by side: Tasks' lists beside the coming weeks, Water's boards in two columns, Nursery supplies beside
  fertilizer, Nursery set-up two-up.
- **One voice.** One typeface, sentence case, tabular figures down a column. A page's name is the 24 step; the figure that leads
  the Forecast is the 32 step.
- **Chosen.** The chosen side of a switch is raised in white on a track; a chosen filter is a tint; ink is for the one main button
  of a screen and for today.
- **Quiet until wanted.** A box in a table row has no ring until the pointer or the keyboard is on it. Scroll bars are thin.
- **Where it lives.** The closing section of `css/app.css`, inside `@media screen`, on the scale above. The rules it overrides are
  deleted area by area (#{issue}); until then a screen's colour, type or frame is changed there, not in the rule above it. A
  printed sheet is not touched by it.
"""
d.write_text(s, encoding='utf8')
print('applied: css/app.css', css.stat().st_size, 'bytes; DESIGN.md', d.stat().st_size, 'bytes')
