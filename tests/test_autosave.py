"""Automatisch opslaan in de map: wat, wanneer, en vooral wat er niet overschreven mag worden.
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
    def open_(): pg.goto(url); pg.evaluate("AUTO.snel = 250; AUTO.word = 900; 0")
    wb = lambda p: pg.evaluate("p => __lees(p + '/werkbestand.json').then(JSON.parse)", p)
    def typ(t, veld='probleem'): pg.fill(f'[data-k="d.{veld}"]', t)
    rust = lambda ms=700: pg.wait_for_timeout(ms)
    stand = lambda: pg.inner_text('#stand')
    WORD = '/03 Probleem en doel/Probleem en doel.docx'
    haal = lambda p: pg.evaluate("async p => { const d = p.split('/'), n = d.pop(); return vingerafdruk(new Uint8Array(await (await (await (await __dir(d.join('/'))).getFileHandle(n)).getFile()).arrayBuffer())); }", p)
    open_(); kies('A'); nieuw('Een'); toast('mappen aangemaakt')


    # het werkbestand volgt vanzelf, zichtbaar en met tijd
    pg.evaluate("go('#probleem')"); typ('eerste'); check('zegt dat het nog moet', 'worden zo opgeslagen' in stand(), stand())
    rust(); check('werkbestand vanzelf bijgewerkt', wb('A/Een')['d']['probleem'] == 'eerste' and 'mapAchter' not in wb('A/Een'))
    check('stand met plek en tijd', 'Automatisch opgeslagen in A › Een om ' in stand(), stand()); pg.screenshot(path=str(hier / 'uitvoer/auto-goed.png'))
    rust(1200); check('maakt zelf geen nieuwe Word-documenten', not [x for x in tree() if x.endswith('.docx')])

    # Word: eigen bestand volgt, aangepast of geopend bestand niet
    pg.click('#main [data-act="docx"]'); pg.wait_for_selector('.bewaard li.good'); v1 = haal('A/Een' + WORD)
    typ('tweede'); rust(1800); v2 = haal('A/Een' + WORD); check('onaangeroerd Word-document wordt bijgewerkt', v1 != v2)
    pg.evaluate("__zet('A/Een/03 Probleem en doel/~$obleem en doel.docx', 'x')"); typ('derde'); rust(1800); check('open in Word: niet aangeraakt', haal('A/Een' + WORD) == v2 and wb('A/Een')['d']['probleem'] == 'derde')
    pg.evaluate("async () => (await __dir('A/Een/03 Probleem en doel')).removeEntry('~$obleem en doel.docx')")
    pg.evaluate("p => __zet(p, 'mijn eigen tekst')", 'A/Een' + WORD); typ('vierde'); rust(1800)
    check('in Word aangepast: blijft, geen extra bestanden', pg.evaluate('p => __lees(p)', 'A/Een' + WORD) == 'mijn eigen tekst' and [x for x in tree() if x.endswith('.docx')] == ['A/Een' + WORD])
    pg.evaluate("p => __dir('A/Een/03 Probleem en doel').then(d => d.removeEntry('Probleem en doel.docx'))"); typ('vijfde'); rust(1800); check('weggegooid document komt niet terug', not [x for x in tree() if x.endswith('.docx')])
    pg.evaluate("window.__n = 0; window.__sb = schrijfBestand; schrijfBestand = (...a) => { __n++; return __sb(...a); }; 0"); rust(1500); check('zonder wijziging wordt er niets geschreven', pg.evaluate('__n') == 0); pg.evaluate('schrijfBestand = __sb; 0')

    # wisselen van dossier vlak na het typen
    typ('net voor het wisselen'); pg.evaluate("window.__kies = 'A'"); nieuw('Twee'); toast('mappen aangemaakt'); rust()
    check('laatste wijziging gaat nog naar de eigen map', wb('A/Een')['d']['probleem'] == 'net voor het wisselen' and not wb('A/Twee')['d'].get('probleem'))
    pg.evaluate("go('#openen')"); pg.click('[data-act="openArch"]'); pg.wait_for_selector('#dossiertitel:not([hidden])'); pg.evaluate("go('#probleem')"); typ('terug'); rust()
    check('na terugkeer geen vals alarm', wb('A/Een')['d']['probleem'] == 'terug' and 'Automatisch opgeslagen' in stand(), stand())

    # een ander heeft het werkbestand bijgewerkt
    pg.evaluate("async () => { const o = JSON.parse(await __lees('A/Een/werkbestand.json')); o.bewaard = '2030-01-01T10:00:00.000Z'; o.d.probleem = 'van collega'; await __zet('A/Een/werkbestand.json', JSON.stringify(o)); }")
    typ('van mij'); rust(1500); check('versie van een ander wordt niet overschreven', wb('A/Een')['d']['probleem'] == 'van collega' and 'andere versie' in stand(), stand()); pg.screenshot(path=str(hier / 'uitvoer/auto-anders.png'))
    pg.click('#stand [data-act="bewaarNu"]'); pg.wait_for_selector('#stand .goed'); check('na keuze staan beide versies er', wb('A/Een')['d']['probleem'] == 'van mij' and len([x for x in tree() if x.startswith('A/Een/werkbestand (vorige')]) == 1)
    typ('nog iets'); rust(); check('daarna weer vanzelf', wb('A/Een')['d']['probleem'] == 'nog iets')

    # schijf weigert, daarna weer goed
    pg.evaluate("schrijfBestand = async () => { throw new DOMException('vol', 'QuotaExceededError'); }; 0"); typ('mislukt'); rust(); check('mislukt: zichtbaar', 'lukte niet' in stand(), stand())
    pg.evaluate('schrijfBestand = __sb; 0'); typ('gelukt'); rust(); check('volgende wijziging herstelt', wb('A/Een')['d']['probleem'] == 'gelukt' and 'Automatisch opgeslagen' in stand())

    # toestemming na herstart van de browser
    pg.evaluate("window.__mag = false; toegang = async v => __mag || (v && (__mag = true)); 0"); typ('zonder toestemming'); rust(); check('zonder toestemming: vraagt erom', 'opnieuw om toestemming' in stand() and wb('A/Een')['d']['probleem'] == 'gelukt', stand())
    pg.click('#stand [data-act="bewaarNu"]'); pg.wait_for_selector('#stand .goed'); check('na de klik opgeslagen', wb('A/Een')['d']['probleem'] == 'zonder toestemming')

    # sluiten binnen een paar tellen: bij openen alsnog
    pg.evaluate('AUTO.snel = 60000; 0'); typ('vlak voor sluiten'); rust(400); check('nog niet in de map', wb('A/Een')['d']['probleem'] != 'vlak voor sluiten')
    pg.goto('about:blank'); pg.goto(url); pg.wait_for_timeout(4200); check('na heropenen alsnog opgeslagen', wb('A/Een')['d']['probleem'] == 'vlak voor sluiten')
    pg.evaluate("AUTO.snel = 250; AUTO.word = 900; 0")

    # overzetten, daarna opslaan in de nieuwe map; de oude blijft zoals hij was
    verander('C'); toast('staat nu in C › Een'); oud = pg.evaluate("__lees('A/Een/werkbestand.json')"); pg.evaluate("go('#probleem')"); typ('in C'); rust(1500)
    check('na overzetten alleen de nieuwe map', wb('C/Een')['d']['probleem'] == 'in C' and pg.evaluate("__lees('A/Een/werkbestand.json')") == oud)

    # map verdwenen
    pg.evaluate("(async () => { const r = await navigator.storage.getDirectory(); await r.removeEntry('C', {recursive:true}); await r.removeEntry('A', {recursive:true}); })()"); rust(200); typ('map weg'); rust(); check('map weg: zichtbaar', 'niet te vinden' in stand(), stand())
    ctx.close()

    ctx = b.new_context(); ctx.add_init_script('window.showDirectoryPicker = undefined'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(url)
    pg.click('.keuze.nieuw'); pg.fill('#new-naam', 'X'); pg.click('[data-act="create"]'); pg.evaluate("go('#probleem')"); pg.fill('[data-k="d.probleem"]', 'x'); pg.wait_for_timeout(400)
    check('zonder verkenner geen stand', pg.inner_text('#stand') == ''); ctx.close()
    b.close()
print('FOUTEN:', (fout + errs) or 'geen'); srv.shutdown()
raise SystemExit(1 if fout or errs else 0)
