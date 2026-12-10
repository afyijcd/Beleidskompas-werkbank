"""Nabootsing van een beheerde Windows-werkplek, in het losse bestand (file://).
Vervangt geen test op een echte werkplek: zie docs/testchecklist-werkplek.md."""
import pathlib
from playwright.sync_api import sync_playwright
hier = pathlib.Path(__file__).resolve().parent
url = (hier.parent / 'dist/beleidskompas-werkbank.html').as_uri()
EDGE = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0'
fout = []
def check(naam, ok, extra=''):
    print(('ok  ' if ok else 'FOUT'), naam, extra)
    if not ok: fout.append(naam)
def pagina(b, init='', **kw):
    ctx = b.new_context(user_agent=EDGE, accept_downloads=True, **kw)
    if init: ctx.add_init_script(init)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_timeout(300)
    return ctx, pg, errs
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx, pg, errs = pagina(b)
    namen = pg.evaluate("['CON', 'nul.docx', 'Com1', 'LPT9 test', 'Dossier.', ' x:y?z ', 'a'.repeat(80)].map(veilig)")
    check('Windows-namen veilig', namen[:5] == ['CON dossier', 'nul.docx dossier', 'Com1 dossier', 'LPT9 test', 'Dossier'] and namen[5] == 'x y z' and len(namen[6]) == 60, namen[:6])
    check('Edge: verkenner beschikbaar', pg.evaluate('canPickFolder()'))
    pg.click('[data-act="example"]'); pg.evaluate("go('#probleem')"); pg.wait_for_timeout(200)
    pg.click('#main [data-act="copyWord"]'); pg.wait_for_timeout(200)
    check('Kopieer voor Word', 'Gekopieerd' in pg.inner_text('#toast'), pg.inner_text('#toast'))
    check('geen paginafouten (Edge)', not errs, errs); ctx.close()

    # beleid verbiedt de verkenner (DefaultFileSystemReadGuardSetting / WriteGuard)
    ctx, pg, errs = pagina(b, "window.showDirectoryPicker = async () => { throw new DOMException('geblokkeerd', 'SecurityError'); };")
    pg.click('.keuze.nieuw'); pg.fill('#new-naam', 'Verboden map'); pg.click('[data-act="create"]'); pg.wait_for_timeout(400)
    check('verkenner verboden: dossier toch gemaakt', 'geen map kiezen' in pg.inner_text('#toast') and pg.inner_text('#dossiernaam') == 'Verboden map', pg.inner_text('#toast'))
    pg.evaluate("go('#probleem')"); pg.wait_for_timeout(200)
    with pg.expect_download() as d: pg.click('#main [data-act="docx"]')
    check('dan werkt Download Word', d.value.suggested_filename.endswith('.docx'))
    check('geen paginafouten (verboden)', not errs, errs); ctx.close()

    # geen verkenner in de browser (oud of ander merk)
    ctx, pg, errs = pagina(b, "delete window.showDirectoryPicker; window.showDirectoryPicker = undefined;")
    check('zonder verkenner: downloadweg', not pg.evaluate('canPickFolder()') and 'Bewaar je downloads' in pg.inner_text('#main'))
    check('geen paginafouten (geen verkenner)', not errs, errs); ctx.close()

    # opslag in de browser geblokkeerd of gewist bij afsluiten
    ctx, pg, errs = pagina(b, "Object.defineProperty(window, 'localStorage', {get(){ throw new DOMException('geblokkeerd', 'SecurityError'); }}); Object.defineProperty(window, 'indexedDB', {get(){ return undefined; }});")
    pg.click('[data-act="example"]'); pg.evaluate("go('#startscan')"); pg.wait_for_timeout(300)
    check('zonder browseropslag: werkbank werkt', pg.locator('#main h1').count() > 0)
    pg.wait_for_timeout(400); check('en waarschuwt', 'bewaart hier niets' in pg.inner_text('#toast'), pg.inner_text('#toast'))
    check('geen paginafouten (geen opslag)', not errs, errs); ctx.close()

    # kleine laptop met 150% schaal: 1280x720 wordt 853x480
    ctx, pg, errs = pagina(b, viewport={'width': 853, 'height': 480})
    pg.click('[data-act="example"]'); pg.evaluate("go('#startscan')"); pg.wait_for_timeout(300)
    check('150% schaal: geen zijwaarts scrollen', pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth"))
    pg.screenshot(path=str(hier / 'uitvoer/werkplek-150.png')); ctx.close()
    b.close()
print('FOUTEN:', fout or 'geen')
raise SystemExit(1 if fout else 0)
