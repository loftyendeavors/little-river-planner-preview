# The look preview

`/look/` is the planner at build 0.169 (main `408b1da`) with a proposed look laid over it, for the owner to see on his own plan. Second pass, Dec 11 afternoon: one frame for every page, one masthead, one table, one card, and parts side by side where a page is wide. Third pass: the layer sits on the planner's own scale (its type steps, corners, spaces and speeds), applies to the screen only, and the look lab's own styles moved to `css/look-preview.css`. It is a preview: nothing here is part of the planner.

- `css/look.css`: the look, one layer after `css/app.css`. `css/look-preview.css`: says "Preview: not saved" where saving is said.
- `js/look.js`: a press on a tab as one movement, and the look lab (the ` key flips today's look and the proposed one; four dials).
- `js/look-sandbox.js`: keeps the preview apart from the live planner. This page is served from the same site, so it shares the live planner's browser store. The sandbox copies the plan and its photographs out of that store, read-only, and holds its copy in memory. It writes nothing of the live planner's, signs in to nothing, and is off the network but for this site's own files. A reload starts again from the live plan.

Nothing of any farm is in this folder. In a browser that holds no plan of the live planner's, the page shows the planner's own sample.
