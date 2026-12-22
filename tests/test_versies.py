"""Eindproducten: zonder herkomstlabels in Word, elke versie apart met datum en tijd, en een link naar het bestand.
De verkenner is nagebootst met de testopslag van de browser; of Word echt opent, is alleen op een werkplek te zien."""
import pathlib, functools, http.server, socketserver, threading, re, base64, io, zipfile
from playwright.sync_api import sync_playwright
hier = pathlib.Path(__file__).resolve().parent
(hier / 'uitvoer').mkdir(exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(hier.parent / 'dist')))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_address[1]}/beleidskompas-werkbank.html'
PICK = """window.__dir = async p => { let d = await navigator.storage.getDirectory(); for (const n of p.split('/')) d = await d.getDirectoryHandle(n, {create:true}); return d; };
window.showDirectoryPicker = async () => window.__dir('A');
window.__bytes = async p => { const d = p.split('/'), n = d.pop(); const b = new Uint8Array(await (await (await (await window.__dir(d.join('/'))).getFileHandle(n)).getFile()).arrayBuffer()); let s = ''; b.forEach(x => s += String.fromCharCode(x)); return btoa(s); };
window.__zet = async (p, t) => { const d = p.split('/'), n = d.pop(); const w = await (await (await window.__dir(d.join('/'))).getFileHandle(n, {create:true})).createWritable(); await w.write(t); await w.close(); };"""
TREE = """async () => { const out=[]; const walk = async (d,p) => { for await (const [k,h] of d.entries()){ if (h.kind==='directory') await walk(h,p+k+'/'); else out.push(p+k); } }; await walk(await navigator.storage.getDirectory(),''); return out.sort(); }"""
fout, errs = [], []
def check(naam, ok, extra=''):
    print('ok  ' if ok else 'FOUT', naam, extra if not ok else '')
    if not ok: fout.append(naam)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True); ctx.add_init_script(PICK)
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(url); pg.evaluate("AUTO.snel = 200; AUTO.word = 500; 0")
    tree = lambda: pg.evaluate(TREE)
    def tekst(pad): return re.sub(r'<[^>]+>', '', zipfile.ZipFile(io.BytesIO(base64.b64decode(pg.evaluate('p => __bytes(p)', pad)))).read('word/document.xml').decode())
    klok = lambda st: pg.evaluate("s => { window.__st = window.__st || stempel; stempel = () => s; }", st)

    # schone tekst
    S = lambda s: pg.evaluate('s => schoneTekst(s)', s)
    for voor, na in [('Afval brandt [S1, p. 2; B3].', 'Afval brandt.'), ('Batterijen [S2] en verkoop [aanname]', 'Batterijen en verkoop'), ('A (zie [B2])', 'A'), ('A [bron 2, p. 5] b', 'A b'),
                     ('[S1] De Kamer', 'De Kamer'), ('Van 6% [B2, p. 14] naar [ONTBREEKT: jaar]', 'Van 6% naar [ONTBREEKT: jaar]'), ('A [B8; B9]\n[S1]\nB [keuze]', 'A\nB'), ('A\n\nB', 'A\n\nB'),
                     ('A (https://a.nl/x(1).pdf)', 'A'), ('A (bron: CBS, 2025)', 'A'), ('A\nBron: CBS', 'A'), ('[S1 en B2] A [aanname: eigen schatting]', 'A'),
                     ('Regels [B2B-markt] en [artikel 3] en (a) blijven', 'Regels [B2B-markt] en [artikel 3] en (a) blijven'), ('Kamerstuk 32 011, nr. 138', 'Kamerstuk 32 011, nr. 138')]:
        check('schoon: ' + voor.replace('\n', ' / '), S(voor) == na, repr(S(voor)))

    pg.evaluate("go('#nieuw')"); pg.fill('#new-naam', 'Één'); pg.click('[data-act="create"]'); pg.wait_for_selector('#toast:has-text("mappen aangemaakt")')
    pg.evaluate("S.d.aanleiding = 'Een motie [S1].'; S.d.probleem = 'Vapes branden [S1, p. 2; B3]\\nInzamelen is duur [aanname]'; S.d.voorkeur = 'Innameplicht [keuze]'; set('t.bron.format', 'nota'); set('t.bron.antwoord', 'Let op [B3]'); persist(); go('#bron')")
    concept = pg.inner_text('#out-doc'); check('labels blijven in de werkbank', all(x in concept for x in ('[S1, p. 2; B3]', '[aanname]', '[keuze]')), concept[:300])

    # elke versie apart, met datum en tijd
    MAP = 'A/Één/06 Voorkeursoptie/'; bewaar = lambda: (pg.evaluate("$$('#main .bewaard').forEach(e => e.innerHTML = '')"), pg.click('#main [data-act="docx"]'), pg.wait_for_selector('.bewaard li.good'))
    bewaar(); een = [x for x in tree() if x.endswith('.docx')]
    check('naam met JJJJMMDD-HH-MM', len(een) == 1 and re.fullmatch(re.escape(MAP) + r'Beslisnota \d{8}-\d\d-\d\d\.docx', een[0]), een)
    t = tekst(een[0]); check('geen labels in Word, inhoud en gaten wel', not re.search(r'\[(S|B)\d|aanname|keuze\]', t) and 'Vapes branden' in t and 'Inzamelen is duur' in t and '[ONTBREEKT' in t, t[:400])
    klok('20300101-09-05'); bewaar(); check('zelfde inhoud via de knop: toch een eigen versie', MAP + 'Beslisnota 20300101-09-05.docx' in tree())
    v1 = pg.evaluate('p => __bytes(p)', MAP + 'Beslisnota 20300101-09-05.docx')
    pg.fill('[data-k="d.gevolgen"]', 'Nieuw gevolg'); bewaar(); check('zelfde minuut, andere inhoud: ernaast', MAP + 'Beslisnota 20300101-09-05 2.docx' in tree() and pg.evaluate('p => __bytes(p)', MAP + 'Beslisnota 20300101-09-05.docx') == v1)
    n = len(tree()); pg.fill('[data-k="d.risicos"]', 'Een risico'); pg.wait_for_timeout(1500)
    check('automatisch opslaan raakt versies niet aan', len(tree()) == n and pg.evaluate('p => __bytes(p)', MAP + 'Beslisnota 20300101-09-05.docx') == v1)
    regel = pg.inner_text('.bewaard'); check('eerdere versies in beeld', 'Eerdere versies' in regel and '20300101-09-05.docx' in regel, regel)

    # link: eerst eenmalig het pad, daarna een gewone link
    pg.locator('.bewaard strong [data-act="openDoc"]').first.click(); pg.wait_for_selector('#in-pad'); pg.screenshot(path=str(hier / 'uitvoer/versies-pad.png'))
    pg.fill('#in-pad', 'D:\\ergens\\anders'); pg.click('[data-act="padKlaar"]'); check('verkeerd pad geweigerd', 'hoort niet bij dit dossier' in pg.inner_text('#toast') and pg.evaluate('Object.keys(paden).length') == 0)
    pg.fill('#in-pad', '"C:\\Users\\Jan Jansen\\Documents\\A\\Één"'); pg.click('[data-act="padKlaar"]'); href = pg.locator('.bewaard strong a').first.get_attribute('href')
    check('link naar het echte bestand', href == 'ms-word:ofe|u|file:///C:/Users/Jan%20Jansen/Documents/A/%C3%89%C3%A9n/06%20Voorkeursoptie/Beslisnota%2020300101-09-05%202.docx', href)
    check('ook eerdere versies zijn links', pg.locator('.versies a').count() == 2 and pg.locator('[data-act="openDoc"]').count() == 0); pg.screenshot(path=str(hier / 'uitvoer/versies-link.png'))
    check('pad niet in het werkbestand', 'Jansen' not in pg.evaluate('werkbestandTekst(S)'))
    A = lambda pad: pg.evaluate("p => { paden = {}; const ok = zetPad(p); return ok && wordAdres('x.docx'); }", pad)
    check('netwerkpad', A('\\\\srv\\team\\A\\Één') == 'ms-word:ofe|u|file://srv/team/A/%C3%89%C3%A9n/x.docx', A('\\\\srv\\team\\A\\Één'))
    check('pad van de map erboven', A('C:\\x\\A') == 'ms-word:ofe|u|file:///C:/x/A/%C3%89%C3%A9n/x.docx')
    check('pad van een bestand in de map', A('"C:\\x\\A\\Één\\06 Voorkeursoptie\\Beslisnota.docx"') == 'ms-word:ofe|u|file:///C:/x/A/%C3%89%C3%A9n/x.docx')
    with pg.expect_download() as d: pg.locator('.bewaard li [data-act="openKopie"]').first.click()
    check('open een kopie', d.value.suggested_filename == 'Beslisnota 20300101-09-05 2.docx', d.value.suggested_filename)

    # wisselen van product en alles opslaan
    pg.select_option('[data-k="t.bron.format"]', 'mvt'); check('melding hoort bij het gekozen product', pg.inner_text('.bewaard') == '')
    klok('20300102-10-00'); pg.evaluate("go('#opslaan')"); pg.click('[data-act="writeFolder"]'); pg.wait_for_selector('#toast:has-text("Dossier opgeslagen")'); t1 = tree()
    check('alles opslaan: producten gedateerd, werkdocumenten niet', MAP + 'Memorie van toelichting 20300102-10-00.docx' in t1 and 'A/Één/00 Beleidskompasformulier 20300102-10-00.docx' in t1 and 'A/Één/03 Probleem en doel/Probleem en doel.docx' in t1 and MAP + 'Beslisnota.docx' not in t1, t1)
    check('werkdocument houdt de labels', '[S1, p. 2; B3]' in tekst('A/Één/03 Probleem en doel/Probleem en doel.docx') and '[aanname]' in tekst('A/Één/00 Dossieroverzicht.docx'))
    check('formulier zonder labels', not re.search(r'\[(S|B)\d|\[aanname|\[keuze', tekst('A/Één/00 Beleidskompasformulier 20300102-10-00.docx')))
    klok('20300103-10-00'); pg.click('[data-act="writeFolder"]'); pg.wait_for_timeout(1200); check('niets veranderd: geen nieuwe versies', tree() == t1, [x for x in tree() if x not in t1])
    check('documenten zijn aanklikbaar in de boom', pg.locator('.tree a').count() > 15, pg.locator('.tree a').count()); pg.screenshot(path=str(hier / 'uitvoer/versies-boom.png'))
    with pg.expect_download() as d: pg.click('[data-act="zipFolder"]')
    check('zip gedateerd', d.value.suggested_filename.endswith('-dossier-20300103-10-00.zip') and any('Beslisnota 20300103-10-00.docx' in x for x in zipfile.ZipFile(d.value.path()).namelist()), d.value.suggested_filename)
    # een in Word bewerkte versie
    pg.evaluate("p => __zet(p, 'mijn tekst')", MAP + 'Beslisnota 20300102-10-00.docx'); pg.evaluate("S.d.probleem = 'Anders'; persist(); 0"); klok('20300102-10-00'); pg.click('[data-act="writeFolder"]'); pg.wait_for_timeout(1200)
    check('bewerkte versie nooit overschreven', base64.b64decode(pg.evaluate('p => __bytes(p)', MAP + 'Beslisnota 20300102-10-00.docx')) == b'mijn tekst' and MAP + 'Beslisnota 20300102-10-00 2.docx' in tree())
    ctx.close()

    # zonder map: gedateerde download
    ctx = b.new_context(accept_downloads=True); ctx.add_init_script('window.showDirectoryPicker = undefined'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(url)
    pg.click('[data-act="example"]'); pg.evaluate("go('#bron')")
    with pg.expect_download() as d: pg.click('#main [data-act="docx"]')
    check('download gedateerd', re.search(r'-Beleidskompasformulier \d{8}-\d\d-\d\d\.docx$', d.value.suggested_filename), d.value.suggested_filename); ctx.close()
    b.close()
print('FOUTEN:', (fout + errs) or 'geen'); srv.shutdown()
raise SystemExit(1 if fout or errs else 0)
