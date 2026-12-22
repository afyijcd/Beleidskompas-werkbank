import pathlib, functools, http.server, socketserver, threading, json
from playwright.sync_api import sync_playwright
hier = pathlib.Path(__file__).resolve().parent
root = hier.parent / 'dist'
(hier / 'uitvoer').mkdir(exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv = socketserver.TCPServer(('127.0.0.1',0), functools.partial(Q, directory=str(root))); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{port}/beleidskompas-werkbank.html'
errs = []
def watch(pg, tag):
    pg.on('pageerror', lambda e: errs.append(f'{tag}: {e}'))
    pg.on('console', lambda m: m.type=='error' and '404' not in m.text and errs.append(f'{tag} console: {m.text}'))
PICK = """window.__kies = 'Documenten/beleidskompas'; window.__opties = [];
window.showDirectoryPicker = async o => { window.__opties.push(o);
  if (window.__kies === 'afbreken') throw new DOMException('x', 'AbortError');
  if (window.__kies === 'verboden') throw new DOMException('x', 'SecurityError');
  let d = await navigator.storage.getDirectory(); for (const n of window.__kies.split('/')) d = await d.getDirectoryHandle(n, {create:true}); return d; };"""
TREE = """async () => { const out=[]; const walk = async (d,p) => { for await (const [k,h] of d.entries()){ if (h.kind==='directory'){ out.push(p+k+'/'); await walk(h,p+k+'/'); } else out.push(p+k); } }; await walk(await navigator.storage.getDirectory(),''); return out.sort(); }"""
def nieuw(pg, naam, vast=False):
    # vast=False: zonder vaste map, dus de verkenner opent bij het aanmaken
    if not vast: pg.evaluate("vergeetMap()")
    pg.evaluate("go('#nieuw')"); pg.fill('#new-naam', naam); pg.click('[data-act="create"]')
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width':1280,'height':800}); ctx.add_init_script(PICK); pg = ctx.new_page(); watch(pg,'los')
    pg.goto(url); pg.click('.keuze.nieuw')
    print('vakken op nieuw-scherm:', pg.eval_on_selector_all('#main input, #main select, #main textarea', 'e => e.map(x => x.id)'))
    pg.screenshot(path=str(hier / 'uitvoer/nieuw.png'), full_page=True)
    pg.evaluate("window.__kies='afbreken'"); pg.fill('#new-naam','Batterijen in het restafval'); pg.click('[data-act="create"]'); pg.wait_for_timeout(300)
    print('afgebroken:', pg.inner_text('#toast'), '|', pg.inner_text('#main h1'), '| naam blijft', pg.input_value('#new-naam'), '| gemaakt', pg.evaluate('S.gemaakt'))
    pg.evaluate("window.__kies='Documenten/beleidskompas'"); pg.press('#new-naam','Enter'); pg.wait_for_selector('#toast:has-text("mappen aangemaakt")')
    print('picker-opties:', pg.evaluate('window.__opties.at(-1)'))
    print(*pg.evaluate(TREE), sep='\n  ')
    print('kop:', pg.inner_text('#dossiertitel').replace('\n',' / '), '| knoppen/velden in kop:', pg.locator('header button, header input:not([type=file]), header label').count(), '| geel label:', pg.locator('#main .toolhead .tag').count())
    print('regel:', pg.inner_text('#main .mapregel'))
    pg.wait_for_timeout(6500); pg.screenshot(path=str(hier / 'uitvoer/overzicht.png'))
    pg.evaluate("go('#startscan')"); print('startscan vakken:', pg.eval_on_selector_all('#main .panel:first-child label', 'e => e.map(x => x.textContent)'), '| soort:', repr(pg.input_value('[data-k="d.aanleidingType"]')))
    pg.fill('[data-k="d.team"]','Directie Voorbeeld'); pg.fill('[data-k="d.aanleiding"]','Een motie.'); pg.screenshot(path=str(hier / 'uitvoer/startscan.png'))
    pg.click('#main [data-act="docx"]'); pg.wait_for_selector('.bewaard li.good'); print(pg.inner_text('.bewaard'))
    # tweede dossier op een andere plek; elk blijft bij zijn eigen map, ook na herladen
    pg.evaluate("window.__kies='Projectschijf'"); nieuw(pg,'Tweede traject'); pg.wait_for_selector('#toast:has-text("mappen aangemaakt")')
    pg.wait_for_timeout(400); pg.reload(); pg.wait_for_timeout(500); print('na herladen:', pg.inner_text('#dossiernaam'))
    pg.evaluate("go('#probleem')"); pg.click('#main [data-act="docx"]'); pg.wait_for_selector('.bewaard li.good'); print(pg.inner_text('.bewaard'))
    pg.evaluate("go('#openen')"); pg.locator('[data-act="openArch"]').first.click(); pg.evaluate("go('#probleem')"); pg.click('#main [data-act="docx"]'); pg.wait_for_selector('.bewaard li.good'); print(pg.inner_text('.bewaard'))
    # hernoemen: kop volgt, map blijft
    pg.evaluate("go('#dossier')"); pg.fill('[data-k="d.naam"]','Batterijen, nieuwe titel'); print('hernoemd, kop:', pg.inner_text('#dossiernaam'))
    pg.evaluate("go('#probleem')"); pg.click('#main [data-act="docx"]'); pg.wait_for_selector('.bewaard li.good'); print(pg.inner_text('.bewaard'))
    # lege map met dezelfde naam kiezen: dan wordt die map zelf gebruikt
    pg.evaluate("window.__kies='Elders/Derde traject'"); nieuw(pg,'Derde traject'); pg.wait_for_selector('#toast:has-text("mappen aangemaakt")')
    print('zelfde naam:', [x for x in pg.evaluate(TREE) if x.startswith('Elders/')][:3], '|', pg.inner_text('#main .mapregel'))
    # bestaand dossier uit de verkenner: dossiermap zelf, of de map erboven
    pg.evaluate("localStorage.clear()"); pg.wait_for_timeout(300); pg.reload(); pg.wait_for_timeout(400)
    pg.evaluate("window.showDirectoryPicker") 
    pg.evaluate("go('#start')"); pg.click('[data-act="naarOpenen"]'); pg.wait_for_timeout(400)
    pg.evaluate("window.__kies='Projectschijf/Tweede traject'")
    knop = pg.locator('[data-act="kiesBestaand"]'); knop.first.click(); pg.wait_for_selector('#dossiertitel:not([hidden])'); print('dossiermap gekozen ->', pg.inner_text('#dossiernaam'))
    pg.evaluate("ACTIONS.naarOpenen()"); pg.wait_for_timeout(300); pg.evaluate("window.__kies='Documenten/beleidskompas'"); pg.locator('[data-act="kiesBestaand"]').first.click(); pg.wait_for_selector('text=map Batterijen in het restafval'); print('map erboven ->', pg.inner_text('#uit-map').replace('\n',' | '))
    pg.screenshot(path=str(hier / 'uitvoer/openen.png'), full_page=True)
    # werkplek verbiedt de verkenner
    pg.evaluate("window.__kies='verboden'"); nieuw(pg,'Zonder map'); pg.wait_for_timeout(300); print('verboden:', pg.inner_text('#toast'), '|', pg.inner_text('#dossiernaam'))
    pg.evaluate("go('#probleem')"); print('knop dan:', pg.inner_text('#main [data-act="docx"]'))
    # de mappen zijn buiten de werkbank om weggegooid
    pg.evaluate("window.__kies='Documenten/beleidskompas'"); nieuw(pg,'Verdwijnt'); pg.wait_for_selector('#toast:has-text("mappen aangemaakt")')
    pg.evaluate("(async () => { await (await navigator.storage.getDirectory()).removeEntry('Documenten', {recursive:true}) })()"); pg.wait_for_timeout(200)
    pg.evaluate("go('#probleem')"); pg.click('#main [data-act="docx"]'); pg.wait_for_timeout(600); print('map weg:', pg.inner_text('#toast'), '|', pg.inner_text('#main [data-act="docx"]'), '| opnieuw kiezen:', pg.locator('#main [data-act="kiesDossierMap"]').count())
    pg.click('#main [data-act="kiesDossierMap"]'); pg.wait_for_selector('#toast:has-text("Mappen aangemaakt")'); pg.click('#main [data-act="docx"]'); pg.wait_for_selector('.bewaard li.good'); print(pg.inner_text('.bewaard'))
    ctx.close()

    print('--- binnen Claude (nagebootst)')
    ctx = b.new_context(viewport={'width':760,'height':800}); pg = ctx.new_page(); watch(pg,'viewer')
    pg.add_init_script("window.claude={use: async n => ({save: async () => ({status:'saved'})})};")
    pg.goto(url); pg.click('.keuze.nieuw'); print(pg.inner_text('#main section .help'))
    pg.fill('#new-naam','Een heel erg lange dossiernaam over het inzamelen van batterijen en accu’s in de openbare ruimte'); pg.click('[data-act="create"]'); pg.wait_for_timeout(300); print(pg.inner_text('#toast'), '| breedte', pg.evaluate('document.documentElement.scrollWidth')); pg.screenshot(path=str(hier / 'uitvoer/viewer.png')); ctx.close()
    ctx = b.new_context(viewport={'width':390,'height':760}); pg = ctx.new_page(); watch(pg,'mob'); pg.goto(url); pg.click('[data-act="example"]'); print('mobiel breedte', pg.evaluate('document.documentElement.scrollWidth')); pg.screenshot(path=str(hier / 'uitvoer/mob.png')); ctx.close()
    b.close()
print('FOUTEN:', errs or 'geen')
srv.shutdown()
raise SystemExit(1 if errs else 0)
