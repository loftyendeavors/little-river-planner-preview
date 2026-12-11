"""The look preview beside a live planner on one site: the preview reads the live plan and writes nothing of it."""
import functools, http.server, json, sys, threading
from playwright.sync_api import sync_playwright
ROOT, BACKUP = "/home/claude/work/origin", "/tmp/lrf-work/backup.zip"
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_address[1]}"
LIVE, LOOK, INSPECT = base + "/little-river-planner/index.html", base + "/little-river-planner-preview/look/index.html", base + "/inspect.html"
results, failed = [], []
def check(name, ok, detail=None):
    results.append((name, bool(ok), detail)); print(("ok   " if ok else "FAIL ") + name + ("" if ok else "  " + json.dumps(detail, default=str)[:700]))
    if not ok: failed.append(name)
READY = "window.LRFApp && LRFApp.state.ready"
EDIT = "(id => { const A = LRFApp, p = A.state.plan.plantings.find(x => x.id === id); return A.commit('Look test', [{ before: p, after: { ...p, dtm: p.dtm + 1 } }], { unchecked: true }); })"
DTM = "(id => LRFApp.state.plan.plantings.find(x => x.id === id).dtm)"
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 1707, "height": 960})
    ctx.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
    errs = {"A": [], "B": [], "C": []}
    A = ctx.new_page(); A.on("pageerror", lambda e: errs["A"].append(str(e)[:200]))
    A.goto(LIVE); A.wait_for_function(READY, timeout=60000); A.wait_for_timeout(800)
    A.set_input_files("#importFile", BACKUP); A.wait_for_timeout(400)
    if A.locator("dialog[open] .btn.primary").count(): A.locator("dialog[open] .btn.primary").click()
    A.wait_for_function("LRFApp.state.plan.plantings.length > 600 && !LRFApp.isSample()", timeout=60000); A.wait_for_timeout(6000)
    I = ctx.new_page(); I.goto(INSPECT)
    I.evaluate("localStorage.setItem('lrf-preview:meta', '{\"source\":\"old preview\"}'); localStorage.setItem('lrf-next:sync', '{\"url\":\"https://sync.invalid\",\"pass\":\"secret\"}')")
    A.reload(); A.wait_for_function(READY, timeout=60000); A.wait_for_timeout(2500)   # the live page as it stands with those keys there
    s0 = I.evaluate("snapshot()")
    saveA = A.evaluate("[document.getElementById('saveState').dataset.state, document.getElementById('saveState').textContent]")   # with made-up sync settings the live page cannot reach its cloud: that is this test's doing
    ids = A.evaluate("LRFApp.state.plan.plantings.filter(p => typeof p.dtm === 'number' && !p.liveTray).slice(0, 2).map(p => p.id)"); P1, P2 = ids
    liveN, liveThumbs, d1, d2 = A.evaluate("LRFApp.state.plan.plantings.length"), A.evaluate("LRFThumbs.count()"), A.evaluate(DTM + f"('{P1}')"), A.evaluate(DTM + f"('{P2}')")
    check("the live page holds the made-up farm, saved in this browser", liveN > 600 and "lrf-next:plan" in s0["ls"] and "lrf-next" in s0["dbs"], {"n": liveN, "ls": list(s0["ls"]), "dbs": list(s0["dbs"])})

    B = ctx.new_page(); B.on("pageerror", lambda e: errs["B"].append(str(e)[:200]))
    B.goto(LOOK); B.wait_for_function(READY, timeout=60000); B.wait_for_timeout(3000)
    st = B.evaluate("({sample: LRFApp.isSample(), n: LRFApp.state.plan.plantings.length, thumbs: LRFThumbs.count(), photo: !!document.getElementById('mapPhoto').getAttribute('href'), said: LRFLookPreview.said, radius: getComputedStyle(document.querySelector('.top')).borderRadius, save: getComputedStyle(document.getElementById('saveState'), '::after').content, strip: document.getElementById('windowStrip').hidden, first: document.getElementById('firstRun').hidden, sync: localStorage.getItem('lrf-next:sync'), title: document.title, date: String(LRFApp.state.date).slice(0, 15)})")
    check("the preview opens the live plan, not the sample", not st["sample"] and st["n"] == liveN and st["said"]["plan"], st)
    check("with its farm photo and its variety photographs", st["photo"] and st["thumbs"] == liveThumbs and "mapimage" in st["said"]["blobs"] and "thumbs" in st["said"]["blobs"], {**st, "liveThumbs": liveThumbs})
    check("in the look, and saying it is not saved", st["radius"] == "20px" and "not saved" in st["save"] and st["title"].startswith("Look preview"), st)
    check("cloud sync's settings are not read", st["sync"] is None, st["sync"])
    check("no strip about another window, in either page", st["strip"] and st["first"] and A.evaluate("document.getElementById('windowStrip').hidden"), st)
    okB = B.evaluate(EDIT + f"('{P2}')"); B.wait_for_timeout(3000)
    check("a change in the preview takes there", okB is not False and B.evaluate(DTM + f"('{P2}')") == d2 + 1, okB)
    B.click(".lab-btn"); B.wait_for_timeout(200)
    B.evaluate("(() => { const i = document.querySelector('[data-dial=tone]'); i.value = 150; i.dispatchEvent(new Event('input', { bubbles: true })); })()"); B.keyboard.press("Escape")
    net = B.evaluate("Promise.all([fetch('https://example.com/').then(() => 'reached', e => e.message), fetch('css/look.css').then(r => r.status, e => e.message)])")
    check("the network is off but for the site's own files", net[0] == "The look preview is off the network." and net[1] == 200, net)
    s1 = I.evaluate("snapshot()")
    ls_same = {k: v for k, v in s1["ls"].items() if k != "lrf-look:lab"} == s0["ls"]
    check("the browser's text storage is as it was, but for the lab's own key", ls_same and "lrf-look:lab" in s1["ls"], {"new": [k for k in s1["ls"] if k not in s0["ls"]], "changed": [k for k in s0["ls"] if s1["ls"].get(k) != s0["ls"][k]]})
    db_same = all(s1["dbs"].get(name) == was for name, was in s0["dbs"].items())
    new_dbs = [n for n in s1["dbs"] if n not in s0["dbs"]]
    check("every database of the live planner is as it was", db_same, {n: (s0["dbs"][n], s1["dbs"].get(n)) for n in s0["dbs"] if s1["dbs"].get(n) != s0["dbs"][n]})
    check("the preview's own databases all carry its name", new_dbs and all(n.startswith("lrf-look:") for n in new_dbs), new_dbs)
    check("no offline copy of the preview is kept", not any("look" in r for r in s1["regs"]), s1["regs"])
    check("the live plan in the live page did not move, and its saving says what it said before", A.evaluate(DTM + f"('{P2}')") == d2 and A.evaluate("[document.getElementById('saveState').dataset.state, document.getElementById('saveState').textContent]") == saveA, [saveA, A.evaluate("[document.getElementById('saveState').dataset.state, document.getElementById('saveState').textContent]")])
    okA = A.evaluate(EDIT + f"('{P1}')"); A.wait_for_timeout(3000)
    s2 = I.evaluate("snapshot()")
    check("the live page still saves, with the preview open beside it", okA is not False and s2["ls"]["lrf-next:plan"] != s1["ls"]["lrf-next:plan"] and s2["ls"]["lrf-next:plan-n"] != s1["ls"]["lrf-next:plan-n"], [okA, s1["ls"]["lrf-next:plan-n"], s2["ls"]["lrf-next:plan-n"]])
    check("and the preview goes on with its own copy", B.evaluate(DTM + f"('{P1}')") == d1 and B.evaluate(DTM + f"('{P2}')") == d2 + 1 and B.evaluate("document.getElementById('windowStrip').hidden"))
    B.reload(); B.wait_for_function(READY, timeout=60000); B.wait_for_timeout(2500)
    check("a reload of the preview starts again from the live plan", B.evaluate(DTM + f"('{P1}')") == d1 + 1 and B.evaluate(DTM + f"('{P2}')") == d2 and "150" in B.evaluate("document.documentElement.style.getPropertyValue('--look-ground')"), [B.evaluate(DTM + f"('{P1}')"), B.evaluate(DTM + f"('{P2}')"), B.evaluate("getComputedStyle(document.querySelector('.top')).borderRadius")])
    for v in ["sow", "harvest", "timeline", "seeds", "trays", "assume", "succession", "map"]:
        B.click(f'[data-view-btn="{v}"]'); B.wait_for_timeout(450)
    check("every tab opens in the preview", B.evaluate("document.body.dataset.view") == "map")
    B.screenshot(path="/home/claude/work/shots/preview-local.png")
    A.reload(); A.wait_for_function(READY, timeout=60000); A.wait_for_timeout(1500)
    check("the live page reloads to its own plan", A.evaluate(DTM + f"('{P1}')") == d1 + 1 and A.evaluate(DTM + f"('{P2}')") == d2 and A.evaluate("getComputedStyle(document.querySelector('.top')).borderRadius") == "0px")
    check("no page error in the live page or the preview", not errs["A"] and not errs["B"], errs)

    # a browser with no plan of the live planner's
    ctx2 = b.new_context(viewport={"width": 1707, "height": 960}); ctx2.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
    C = ctx2.new_page(); C.on("pageerror", lambda e: errs["C"].append(str(e)[:200]))
    C.goto(LOOK); C.wait_for_function(READY, timeout=60000); C.wait_for_timeout(2000)
    c = C.evaluate("({sample: LRFApp.isSample(), first: document.getElementById('firstRun').hidden, cloud: getComputedStyle(document.getElementById('firstCloud')).display, said: LRFLookPreview.said})")
    check("with no live plan in the browser the preview shows the sample and says so", c["sample"] and not c["first"] and not c["said"]["plan"] and not errs["C"], [c, errs["C"]])
    C.screenshot(path="/home/claude/work/shots/preview-local-empty.png")
    I2 = ctx2.new_page(); I2.goto(INSPECT); s3 = I2.evaluate("snapshot()")
    check("and leaves nothing in text storage there, and no database without its name", not s3["ls"] and all(n.startswith("lrf-look:") for n in s3["dbs"]), s3)
    print(json.dumps({"passed": len(results) - len(failed), "of": len(results), "failed": failed}))
    b.close()
