"""usage: shoot2.py <site> <backup.zip> <shots-dir> <prefix> <W> <H> [screen,screen,...]"""
import functools, http.server, json, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
site, backup, shots, prefix = Path(sys.argv[1]), sys.argv[2], Path(sys.argv[3]), sys.argv[4]
W, H = int(sys.argv[5]), int(sys.argv[6])
only = set(sys.argv[7].split(',')) if len(sys.argv) > 7 and sys.argv[7] else None
shots.mkdir(parents=True, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(site)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_address[1]}/index.html"
SCREENS = [
    ("map", "A.setView('map'); A.select(null);"),
    ("timeline", "A.setView('timeline');"),
    ("successions", "A.setView('succession');"),
    ("water", "localStorage.setItem('lrf.water', '1'); A.setView('water');"),
    ("forecast", "A.setView('harvest');"),
    ("tasks", "A.setView('sow');"),
    ("nursery-bench-room", "A.setView('trays'); LRFTraysView.setTab('room');"),
    ("nursery-live-trays", "A.setView('trays'); LRFTraysView.setTab('live');"),
    ("nursery-supplies", "A.setView('trays'); LRFTraysView.setTab('supplies');"),
    ("nursery-set-up", "A.setView('trays'); LRFTraysView.setTab('setup');"),
    ("seeds", "A.setView('seeds');"),
    ("seeds-gallery", "A.setView('seeds'); document.querySelector('[data-sd-tab=gallery]').click();"),
    ("assumptions-days", "A.setView('assume'); document.querySelector('[data-as-mode=days]').click();"),
    ("assumptions-yield", "A.setView('assume'); document.querySelector('[data-as-mode=harvest]').click();"),
]
FAKE = "(() => { const R = Date, off = new R(2027, 5, 9, 10).getTime() - R.now(); class D extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } } window.Date = D; })();"
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": W, "height": H}, color_scheme="light", device_scale_factor=1, service_workers="block")
    ctx.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
    page = ctx.new_page(); page.add_init_script(FAKE)
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)[:200]))
    page.goto(url); page.wait_for_function("window.LRFApp && LRFApp.state.ready", timeout=60000); page.wait_for_timeout(900)
    if page.evaluate("LRFApp.isSample()"):
        page.set_input_files("#importFile", backup); page.wait_for_timeout(400)
        if page.locator("dialog[open] .btn.primary").count(): page.locator("dialog[open] .btn.primary").click()
        page.wait_for_function("LRFApp.state.plan.plantings.length > 600 && !LRFApp.isSample()", timeout=60000); page.wait_for_timeout(5000)
    page.add_style_tag(content=".lab-btn{display:none!important}")
    page.evaluate("async () => { await Promise.all([...document.fonts].map(f => f.load().catch(() => null))); await document.fonts.ready; }")
    for name, how in SCREENS:
        if only and name not in only: continue
        try:
            page.evaluate("(() => { try { localStorage.removeItem('lrf.water'); } catch (_) {} const A = LRFApp; " + how + " })()")
            page.wait_for_timeout(1300)
            page.evaluate("async () => { await Promise.all([...document.images].filter(i => !i.complete).map(i => new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 3000); }))); for (const t of document.querySelectorAll('.toast, .toasts > *')) t.remove(); }")
            page.mouse.move(0, 0)
            page.screenshot(path=str(shots / f"{prefix}-{W}-{name}.png"))
        except Exception as e:
            errs.append(f"{name}: {str(e)[:200]}")
    if not only or "map-card" in only:
        try:
            page.evaluate("(() => { const A = LRFApp; A.setView('map'); })()")
            page.wait_for_timeout(1000)
            # the Kitchen Garden's first bed: a planted bed that is easy to see
            bid = page.evaluate("(() => { const S = LRFApp.state, g = S.plan.gardens.find(x => /Kitchen/.test(x.name)); const b = S.plan.beds.find(x => x.gardenId === g.id); return b.id; })()")
            box = page.locator(f'#mapBeds [data-bed="{bid}"]').bounding_box()
            page.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
            page.wait_for_timeout(1500)
            page.screenshot(path=str(shots / f"{prefix}-{W}-map-card.png"))
        except Exception as e:
            errs.append("map-card: " + str(e)[:200])
    print(json.dumps({"errors": errs}))
    ctx.close(); b.close()
