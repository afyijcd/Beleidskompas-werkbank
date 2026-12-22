"""Een dossier inlezen van werkbestand.json en zip: eigen map in de vaste map, alles bij elkaar, niets overschreven.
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
window.__bestanden = []; window.__open = 0;
window.showOpenFilePicker = async () => { window.__open++; if (!window.__bestanden.length) throw new DOMException('x', 'AbortError');
  return Promise.all(window.__bestanden.map(async p => { const d = p.split('/'), n = d.pop(); return (await window.__dir(d.join('/'))).getFileHandle(n); })); };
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


    D = 'Downloads/'; ZIP = 'Proef.zip'; DOC = '03 Probleem en doel/Probleem en doel.docx'
    # een dossier in Downloads klaarzetten, zoals de agent het levert: los werkbestand en zip
    MAAK = """async naam => { const oud = S; S = emptyState(); Object.assign(S, {id:'agent' + naam, gemaakt:true}); S.d = {naam, probleem:'uit het bestand'}; ORDER.forEach(id => { S.t[id] = {}; });
      const files = folderFiles(false), zet = async (n, data) => { const w = await (await (await __dir('Downloads')).getFileHandle(n, {create:true})).createWritable(); await w.write(data); await w.close(); };
      await zet(naam + '.zip', zipBytes(files.map(([p, d]) => [naam + '/' + p, d]))); await zet(naam + '.json', files.at(-1)[1]); S = oud; return files.length; }"""
    def kiesB(*n): pg.evaluate('b => { __bestanden = b }', [x if '/' in x else D + x for x in n]); pg.evaluate("go('#openen')"); pg.click('[data-act="kiesBestanden"]')
    wb = lambda p: pg.evaluate("p => __lees(p + '/werkbestand.json').then(JSON.parse)", p)
    pg.goto(url); aantal = pg.evaluate(MAAK, 'Proef') - 1; pg.evaluate(MAAK, 'Ander')
    pg.evaluate("go('#openen')"); check('zonder map: eerst map kiezen', 'Kies eerst je map' in pg.inner_text('#main') and pg.locator('[data-act="kiesBestanden"]').count() == 0)
    kies('Data'); pg.click('#main [data-act="kiesVasteMap"]'); toast('in de map Data'); pg.screenshot(path=str(hier / 'uitvoer/inlezen-keuze.png'))
    pg.evaluate("async () => { await __zet('Data/Proef/van mij.txt', 'niet aankomen'); }")

    # werkbestand en zip samen, terwijl er al een map Proef is
    kiesB('Proef.json', ZIP); toast('ingelezen in Data › Proef 2'); t = tree()
    docs = [x for x in t if x.startswith('Data/Proef 2/') and x.endswith('.docx')]
    check('alles in de eigen map', 'Data/Proef 2/werkbestand.json' in t and 'Data/Proef 2/Proef.zip' in t and len(docs) == aantal and 'Data/Proef 2/' + DOC in t, (len(docs), aantal))
    check('bestaande map onaangeroerd', [x for x in t if x.startswith('Data/Proef/')] == ['Data/Proef/', 'Data/Proef/van mij.txt'])
    check('inhoud klopt en is gekoppeld', wb('Data/Proef 2')['d']['probleem'] == 'uit het bestand' and pg.evaluate('S.d.probleem') == 'uit het bestand' and 'Data › Proef 2' in pg.inner_text('.mapregel'))
    check('originelen staan er nog', D + 'Proef.json' in t and D + ZIP in t); pg.screenshot(path=str(hier / 'uitvoer/inlezen-klaar.png'))
    pg.click('[data-act="ruimOriginelen"]'); toast('originelen zijn verwijderd'); t = tree()
    check('na de knop weg, kopie blijft', D + 'Proef.json' not in t and D + ZIP not in t and 'Data/Proef 2/Proef.zip' in t and D + 'Ander.zip' in t)
    check('melding klopt daarna', 'zijn verwijderd' in pg.inner_text('#main .toolhead') and pg.locator('[data-act="ruimOriginelen"]').count() == 0)
    pg.evaluate("AUTO.snel = 250; AUTO.word = 900; go('#probleem')"); pg.fill('[data-k="d.probleem"]', 'verder gewerkt'); pg.wait_for_timeout(1800)
    check('automatisch opslaan werkt in de nieuwe map', wb('Data/Proef 2')['d']['probleem'] == 'verder gewerkt' and pg.locator('#stand .goed').count() == 1)

    # hetzelfde bestand nog eens: geen tweede kopie, en het verdere werk blijft
    pg.evaluate(MAAK, 'Proef'); n = len(tree());
    pg.evaluate("async () => { const o = JSON.parse(await __lees('Data/Proef 2/werkbestand.json')); window.__merk = o.ingelezen; const f = await (await (await __dir('Downloads')).getFileHandle('Proef.json')).getFile(); window.__zelfde = vingerafdruk(new Uint8Array(await f.arrayBuffer())) === o.ingelezen; }")
    check('proefopzet: zelfde bestand', pg.evaluate('__zelfde'))
    kiesB('Proef.json', ZIP); toast('had je al ingelezen'); check('geen dubbele map', len(tree()) == n and pg.evaluate('S.d.probleem') == 'verder gewerkt')

    # alleen de zip, alleen het werkbestand
    kiesB('Ander.zip'); toast('ingelezen in Data › Ander'); check('alleen zip: ook uitgepakt', 'Data/Ander/' + DOC in tree() and 'Data/Ander/werkbestand.json' in tree())
    kiesB('Ander.json'); toast('ingelezen in Data › Ander 2'); check('alleen werkbestand: eigen map en eigen dossier', 'Data/Ander 2/werkbestand.json' in tree() and wb('Data/Ander 2')['id'] != wb('Data/Ander')['id'] and 'dossiermap met Word' in pg.inner_text('#main .toolhead'))
    # origineel intussen veranderd: blijft staan
    pg.evaluate("__zet('Downloads/Ander.json', 'nieuw')"); pg.click('[data-act="ruimOriginelen"]'); toast('intussen veranderd'); check('veranderd origineel blijft', D + 'Ander.json' in tree())

    # bestand dat al in een dossiermap staat
    n = len(tree()); kiesB('Data/Ander/werkbestand.json'); toast('stond al in Data › Ander'); check('dossier in de datamap wordt gewoon geopend', len(tree()) == n and pg.evaluate('S.map') == 'Ander' and pg.locator('[data-act="ruimOriginelen"]').count() == 0)

    # verkeerde keuzes en fouten: niets aangemaakt, niets weg
    pg.evaluate(MAAK, 'Derde'); pg.evaluate(MAAK, 'Vierde'); pg.evaluate("__zet('Downloads/kapot.zip', 'geen zip')"); pg.evaluate("__zet('Downloads/fout.json', '{}')"); n = len(tree())
    for keuze, tekst in ((('Derde.json', 'Vierde.zip'), 'ander dossier'), (('kapot.zip',), 'niet te lezen'), (('fout.json',), 'geen dossierbestand'), (('Derde.json', 'Vierde.json'), 'één dossier tegelijk')):
        kiesB(*keuze); toast(tekst); check('geweigerd: ' + tekst, len(tree()) == n)
    pg.evaluate("window.__sb = schrijfBestand; let k = 0; schrijfBestand = async (...a) => { if (++k > 3) throw new DOMException('vol', 'QuotaExceededError'); return __sb(...a); }; 0")
    ident = pg.evaluate('S.id'); kiesB('Derde.json', 'Derde.zip'); toast('is niet gelukt'); pg.evaluate('schrijfBestand = __sb; 0')
    check('schijf vol: geen halve map, originelen heel, huidig dossier blijft', len(tree()) == n and pg.evaluate('S.id') == ident and not pg.evaluate('schrijft'))
    # zip met een pad naar buiten
    pg.evaluate("""async () => { const f = await (await (await __dir('Downloads')).getFileHandle('Derde.json')).getFile(), w = await (await (await __dir('Downloads')).getFileHandle('slim.zip', {create:true})).createWritable();
      await w.write(zipBytes([['D/werkbestand.json', new Uint8Array(await f.arrayBuffer())], ['D/../../weg.txt', 'x'], ['D/goed.txt', 'y']])); await w.close(); }""")
    kiesB('slim.zip'); toast('ingelezen in Data › Derde'); check('pad naar buiten overgeslagen', 'Data/Derde/goed.txt' in tree() and not [x for x in tree() if 'weg.txt' in x]); ctx.close()

    # zonder verkenner: zip openen kan wel, in de browser
    ctx = b.new_context(); ctx.add_init_script('window.showDirectoryPicker = undefined'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(url)
    z = pg.evaluate("""() => { const o = {v:1, id:'x1', d:{naam:'Los'}, t:{}}; return [...zipBytes([['Los/werkbestand.json', JSON.stringify(o)], ['Los/a.docx', 'x']])]; }""")
    pg.evaluate("go('#openen')"); pg.set_input_files('#file-open', {'name': 'Los.zip', 'mimeType': 'application/zip', 'buffer': bytes(z)}); pg.wait_for_selector('#toast:has-text("nog in de zip")'); check('zonder verkenner: zip opent in de browser', pg.inner_text('#dossiernaam') == 'Los'); ctx.close()
    b.close()
print('FOUTEN:', (fout + errs) or 'geen'); srv.shutdown()
raise SystemExit(1 if fout or errs else 0)
