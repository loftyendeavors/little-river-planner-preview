# How the look layer is built

Not served to the planner: the working files behind `look/css/look.css`, kept so a later session can carry on (planner issue #360).

- `look-src.css`: the layer as written by hand. `gen.py` adds three generated rules from the planner's `css/app.css` (capitals, condensed titles, the mono face).
- `build_look.py`: builds the layer, appends it to a copy of the planner's `css/app.css`, runs the planner's own `tools/scale.mjs move` and `check` on it, and writes `look.css` inside `@media screen`.
- `make_tail.py`, `apply.py`: the closing section for the planner's `css/app.css` and the DESIGN.md edits (build 1). `equal.py`: the built app shows pixel for pixel what the layered form shows.
- `shoot2.py`: opens every screen on the made-up farm and reports page errors. `isolate_test.py`: the preview beside a live planner on one site.

Paths inside the scripts are the workspace's of Dec 11, 2026 (`/home/claude/work`, the planner at `/home/claude/little-river-planner`): change them where you run them.
