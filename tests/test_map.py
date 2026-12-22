"""Zelf een map kiezen en veranderen: de vaste map voor nieuwe dossiers, en een dossier overzetten.
De verkenner is nagebootst met de testopslag van de browser."""
import pathlib, functools, http.server, socketserver, threading
from playwright.sync_api import sync_playwright
hier = pathlib.Path(__file__).resolve().parent
(hier / 'uitvoer').mkdir(exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(hier.parent / 'dist')))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_address[1]}/beleidskompas-werkbank.html'
PICK = """window.__kies = 'A'; window.__keren = 0;
window.__dir = async p => { let d = await navigator.storage.getDirectory(); for (const n of p.split('/')) d = await d.getDirectoryHandle(n, {create:true}); return d; };
window.showDirectoryPicker = async () => { window.__keren++;
  if (window.__kies === 'afbreken') throw new DOMException('x', 'AbortError');
  return window.__dir(window.__kies); };
window.__lees = async p => { const d = p.split('/'), n = d.pop(); return (await (await (await window.__dir(d.join('/'))).getFileHandle(n)).getFile()).text(); };
window.__zet = async (p, t) => { const d = p.split('/'), n = d.pop(); const w = await (await (await window.__dir(d.join('/'))).getFileHandle(n, {create:true})).createWritable(); await w.write(t); await w.close(); };"""
TREE = """async () => { const out=[]; const walk = async (d,p) => { for await (const [k,h] of d.entries()){ if (h.kind==='directory'){ out.push(p+k+'/'); await walk(h,p+k+'/'); } else out.push(p+k); } }; await walk(await navigator.storage.getDirectory(),''); return out.sort(); }"""
fout, errs = [], []
def check(naam, ok, extra=''):
    print('ok  ' if ok else 'FOUT', naam, extra if not ok else '')
    if not ok: fout.append(naam)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1280, 'height': 800}); ctx.add_init_script(PICK)
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    toast = lambda t: pg.wait_for_selector(f'#toast:has-text("{t}")', timeout=8000)
    kies = lambda m: pg.evaluate('m => { window.__kies = m }', m)
    tree = lambda: pg.evaluate(TREE)
    def nieuw(naam): pg.evaluate("go('#nieuw')"); pg.fill('#new-naam', naam); pg.click('[data-act="create"]')
    def verander(m): kies(m); pg.evaluate("go('#kompas')"); pg.click('#main [data-act="kiesDossierMap"]')
    pg.goto(url)

    # vaste map
    check('start: nog geen map', 'nog geen map gekozen' in pg.inner_text('#mappaneel'))
    pg.screenshot(path=str(hier / 'uitvoer/map-start-leeg.png'))
    pg.click('[data-act="kiesVasteMap"]'); toast('Nieuwe dossiers komen in de map A')
    check('start: map A in beeld', 'in de map A' in pg.inner_text('#mappaneel')); pg.screenshot(path=str(hier / 'uitvoer/map-start.png'))
    pg.reload(); pg.wait_for_selector('#mappaneel:has-text("in de map A")'); check('map A onthouden na herladen', True)
    n = pg.evaluate('__keren'); nieuw('Een'); toast('mappen aangemaakt')
    check('nieuw dossier zonder verkenner in A', pg.evaluate('__keren') == n and 'A/Een/werkbestand.json' in tree())
    pg.evaluate("go('#nieuw')"); pg.fill('#new-naam', 'Twee'); kies('B'); pg.click('#main [data-act="kiesVasteMap"]'); toast('in de map B')
    check('naam blijft staan na wisselen', pg.input_value('#new-naam') == 'Twee')
    pg.screenshot(path=str(hier / 'uitvoer/map-nieuw.png'))
    pg.click('[data-act="create"]'); toast('mappen aangemaakt'); check('tweede dossier in B', 'B/Twee/werkbestand.json' in tree())
    pg.evaluate("go('#start')"); kies('A/Een'); pg.click('[data-act="kiesVasteMap"]'); toast('map van één dossier'); check('dossiermap geweigerd als vaste map', pg.evaluate('MAP.name') == 'B')
    kies('afbreken'); pg.click('[data-act="kiesVasteMap"]'); pg.wait_for_timeout(200); check('annuleren verandert niets', pg.evaluate('MAP.name') == 'B')

    # overzetten, met een in Word aangepast bestand, een eigen bestand en een gevuld doel
    pg.evaluate("go('#probleem')"); pg.fill('[data-k="d.probleem"]', 'Tekst'); pg.click('#main [data-act="docx"]'); pg.wait_for_selector('.bewaard li.good')
    pg.evaluate("""async () => { await __zet('B/Twee/03 Probleem en doel/Probleem en doel.docx', 'aangepast in Word'); await __zet('B/Twee/eigen map/notitie.txt', 'van mij');
      await __zet('B/Twee/~$slot.docx', 'x'); await __zet('C/Twee/ander.txt', 'niet aankomen'); }""")
    voor = [x for x in tree() if x.startswith('B/')]
    verander('C'); toast('staat nu in C › Twee 2')
    t = tree()
    check('alles mee', '~$' not in ''.join(x for x in t if x.startswith('C/')) and all(x.replace('B/Twee', 'C/Twee 2') in t for x in voor if x != 'B/' and '~$' not in x))
    check('Word-versie en eigen bestand gelijk', pg.evaluate("Promise.all([__lees('C/Twee 2/03 Probleem en doel/Probleem en doel.docx'), __lees('C/Twee 2/eigen map/notitie.txt')])") == ['aangepast in Word', 'van mij'])
    check('bestaande map in C onaangeroerd', [x for x in t if x.startswith('C/Twee/')] == ['C/Twee/', 'C/Twee/ander.txt'])
    check('oude map staat er nog', [x for x in t if x.startswith('B/')] == voor)
    check('overzicht toont nieuwe plek', 'C › Twee 2' in pg.inner_text('.mapregel') and 'B › Twee' in pg.inner_text('#main .toolhead'))
    pg.wait_for_timeout(100); pg.screenshot(path=str(hier / 'uitvoer/map-verhuisd.png'))
    check('vaste map blijft B', pg.evaluate('MAP.name') == 'B')
    pg.wait_for_timeout(400); pg.reload(); pg.wait_for_selector('.mapregel:has-text("C › Twee 2")')
    pg.evaluate("go('#probleem')"); pg.click('#main [data-act="docx"]'); pg.wait_for_selector('.bewaard li.good')
    check('opslaan gaat na herladen naar C, Word-versie blijft', 'C/Twee 2/03 Probleem en doel/Probleem en doel 2.docx' in tree() and pg.evaluate("__lees('C/Twee 2/03 Probleem en doel/Probleem en doel.docx')") == 'aangepast in Word' and [x for x in tree() if x.startswith('B/')] == voor)

    # onzinnige keuzes
    n = len(tree()); verander('C'); toast('staat al in de map C'); verander('C/Twee 2/eigen map'); toast('map van dit dossier zelf'); verander('C/Twee 2'); pg.wait_for_timeout(300)
    check('zelfde map of map in het dossier: niets gekopieerd', len(tree()) == n)
    kies('afbreken'); pg.click('#main [data-act="kiesDossierMap"]'); pg.wait_for_timeout(200); check('annuleren laat dossier staan', 'C › Twee 2' in pg.inner_text('.mapregel'))

    # mislukt halverwege: dossier blijft op de oude plek
    pg.evaluate("window.__echt = schrijfBestand; let k = 0; schrijfBestand = async (...a) => { if (++k > 2) throw new DOMException('vol', 'QuotaExceededError'); return __echt(...a); }; 0")
    verander('D'); toast('niet gelukt'); pg.evaluate('schrijfBestand = __echt; 0')
    check('na mislukken nog in C', pg.evaluate("[S.plek, S.map, DOSSIERMAPPEN[S.id].name].join()") == 'C,Twee 2,Twee 2' and not pg.evaluate('schrijft'))

    # de oude kopie openen verdringt het nieuwe dossier niet
    ident = pg.evaluate('S.id'); kies('B'); pg.evaluate("go('#openen')"); pg.wait_for_selector('#uit-map:has-text("oude kopie, verplaatst naar C")'); pg.screenshot(path=str(hier / 'uitvoer/map-openen.png'))
    pg.locator('[data-act="openUitMap"]').first.click(); pg.wait_for_selector('#dossiertitel:not([hidden])')
    check('oude kopie is een eigen dossier', pg.evaluate('S.id') != ident and pg.evaluate(f"loadArch().some(a => a.id === '{ident}' && a.plek === 'C')") and pg.evaluate(f"DOSSIERMAPPEN['{ident}'].name") == 'Twee 2')

    # dossier van vóór deze versie: alleen via de vaste map bekend
    nieuw('Oud'); toast('mappen aangemaakt')
    pg.evaluate("vergeetDossierMap(S.id)"); pg.wait_for_timeout(200); kies('E'); pg.evaluate("go('#start')"); pg.click('[data-act="kiesVasteMap"]'); toast('in de map E')
    pg.wait_for_timeout(400); pg.reload(); pg.wait_for_timeout(500)
    pg.evaluate("go('#probleem')"); pg.fill('[data-k="d.probleem"]', 'x'); pg.click('#main [data-act="docx"]'); pg.wait_for_selector('.bewaard li.good')
    check('bestaand dossier blijft in B na wisselen vaste map', 'B/Oud/03 Probleem en doel/Probleem en doel.docx' in tree() and [x for x in tree() if x.startswith('E/')] == ['E/'])

    # vaste map weggegooid
    pg.evaluate("(async () => (await navigator.storage.getDirectory()).removeEntry('E', {recursive:true}))()"); pg.wait_for_timeout(200)
    nieuw('Drie'); toast('niet te vinden'); check('map weg: naam blijft, niets aangemaakt', pg.input_value('#new-naam') == 'Drie' and pg.evaluate('MAP') is None)
    # voorbeeld zonder map
    pg.evaluate('ACTIONS.example()'); pg.wait_for_timeout(200); check('zonder map: alleen in deze browser', 'alleen in deze browser' in pg.inner_text('.mapregel'))
    verander('F'); toast('Mappen aangemaakt'); check('map kiezen voor dossier zonder map', any(x.startswith('F/') and x.endswith('werkbestand.json') for x in tree()))
    pg.evaluate("go('#opslaan')"); check('ook op de opslagpagina', pg.locator('.mapregel [data-act="kiesDossierMap"]').count() == 1); ctx.close()

    # Firefox, Safari: geen knoppen die niet werken
    ctx = b.new_context(); ctx.add_init_script('window.showDirectoryPicker = undefined'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(url)
    k = pg.locator('[data-act="kiesVasteMap"]').count(); pg.click('[data-act="example"]'); check('zonder verkenner geen mapknoppen', k + pg.locator('[data-act="kiesDossierMap"]').count() == 0); ctx.close()
    b.close()
print('FOUTEN:', (fout + errs) or 'geen'); srv.shutdown()
raise SystemExit(1 if fout or errs else 0)
