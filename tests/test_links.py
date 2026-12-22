"""Test van de klikbare bronverwijzingen: op het scherm, in Word en naar eigen stukken in de dossiermap."""
import json, pathlib, subprocess, tempfile, zipfile, copy, re, urllib.parse, posixpath
import xml.etree.ElementTree as ET
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
html = root / 'dist/beleidskompas-werkbank.html'
tmp = pathlib.Path(tempfile.mkdtemp())
inv = json.loads((root / 'agent/voorbeeld/invulling.json').read_text(encoding='utf-8'))
(tmp / 'eigen stuk.txt').write_text('Een eigen stuk zonder webadres.', encoding='utf-8')
inv['stukken'].append({'nr': 'S9', 'titel': 'Eigen stuk', 'jaar': '2026', 'kern': 'Intern stuk.', 'bestand': 'eigen stuk.txt'})
inv['d']['probleem'] += ' [S9, p. 1]'
(tmp / 'invulling.json').write_text(json.dumps(inv), encoding='utf-8')
r = subprocess.run(['node', str(root / 'agent/maak_dossier.mjs'), str(tmp / 'invulling.json'), str(tmp / 'uit')], capture_output=True, text=True)
assert r.returncode == 0, r.stdout + r.stderr

# Word: elke link heeft een adres, en een link naar een eigen stuk wijst naar een bestand dat er staat
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'; RID = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id'
zp = zipfile.ZipFile(next((tmp / 'uit').glob('*.zip'))); namen = set(zp.namelist()); web = eigen = 0; los = []
for n in sorted(namen):
    if not n.endswith('.docx'): continue
    d = zipfile.ZipFile(zp.open(n)); doc = ET.fromstring(d.read('word/document.xml'))
    rels = {x.get('Id'): x.get('Target') for x in ET.fromstring(d.read('word/_rels/document.xml.rels'))}
    for h in doc.iter(W + 'hyperlink'):
        doel = rels[h.get(RID)]
        if doel.startswith('http'): web += 1
        else:
            pad = posixpath.normpath(posixpath.join(posixpath.dirname(n), urllib.parse.unquote(doel))); assert pad in namen, (n, doel, pad); eigen += 1
    for ouder in doc.iter(W + 'p'):
        for run in ouder.findall(W + 'r'):
            t = ''.join(x.text or '' for x in run.iter(W + 't'))
            if re.search(r'https?://|\[[SB]\d', t): los.append((n, t[:90]))
assert web > 50 and eigen > 2, (web, eigen)
assert not los, los[:10]
print('Word:', web, 'links naar internet,', eigen, 'naar eigen stukken, geen losse verwijzingen')

fouten = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 900})
    pg.on('pageerror', lambda e: fouten.append(str(e))); pg.goto(html.as_uri())
    pg.set_input_files('#file-open', str(next((tmp / 'uit').glob('*/werkbestand.json')))); pg.wait_for_selector('#dossiertitel:not([hidden])')
    # herkenning
    T = lambda s: [x for x in pg.evaluate("s => stukjes(s).filter(x => x[1]).map(([t, d]) => [t, doelURL(d)])", s)]
    assert [t for t, _ in T('Tekst [S1, p. 2; B2] en [aanname] en [B99].')] == ['S1, p. 2', 'B2']
    assert T('Zie https://a.nl/x(1).pdf, en (https://b.nl/y).') == [['https://a.nl/x(1).pdf', 'https://a.nl/x(1).pdf'], ['https://b.nl/y', 'https://b.nl/y']]
    assert T('doi 10.1111/add.70057.') == [['10.1111/add.70057', 'https://doi.org/10.1111/add.70057']]
    assert T('Kamerstuk 32 011, nr. 138') == [['32 011, nr. 138', 'https://zoek.officielebekendmakingen.nl/kst-32011-138.html']]
    assert T('€ 32 011 en 2025 en javascript:alert(1)') == []
    veilig = pg.evaluate("""() => { const d = document.createElement('div'); d.innerHTML = escL('https://x.nl/"onmouseover="a <img src=x onerror=alert(1)> [S1]'); return [d.querySelectorAll('img').length, [...d.querySelectorAll('*')].some(e => e.hasAttribute('onmouseover'))]; }"""); assert veilig == [0, False]
    # onder elk invulvak met een verwijzing staan de links
    pg.evaluate("go('#formulier')"); regel = pg.locator('#fm-probleem + .bronregel'); assert regel.locator('a').count() >= 1 and regel.locator('button').count() == 1
    pg.screenshot(path=str(root / 'tests/uitvoer/links-formulier.png'))
    pg.locator('#fm-probleem').scroll_into_view_if_needed(); pg.screenshot(path=str(root / 'tests/uitvoer/links-vak.png'))
    regel.locator('button').click(); pg.wait_for_timeout(200); assert 'map van je dossier' in pg.inner_text('#toast')
    pg.fill('#fm-probleem', 'Zonder bron'); assert regel.count() == 0
    # een zelf toegevoegd document met [bron n]
    pg.evaluate("go('#rapporten')"); n = pg.evaluate('reports().length')
    pg.set_input_files('#in-bestanden', {'name': 'nota.txt', 'mimeType': 'text/plain', 'buffer': b'Een eigen nota over afval.'}); pg.wait_for_function(f'reports().length === {n + 1}'); pg.wait_for_timeout(300)
    pg.screenshot(path=str(root / 'tests/uitvoer/links-rapporten.png'), full_page=True)
    pg.evaluate("go('#probleem')"); pg.fill('[data-k="d.probleem"]', f'Er is iets [bron {n + 1}]')
    with pg.expect_popup() as pop: pg.locator('[data-k="d.probleem"] + .bronregel button').click()
    assert pop.value.url.startswith('blob:')
    pg.evaluate("go('#rapporten')"); pg.fill(f'[data-k="t.rapporten.list.{n}.url"]', '10.1111/add.70057')
    assert pg.evaluate(f"doelURL({{i:{n}, p:0}})") == 'https://doi.org/10.1111/add.70057'
    for id in pg.evaluate('[...ORDER, "formulier", "dossier", "opslaan"]'): pg.evaluate(f"go('#{id}')"); pg.wait_for_timeout(40)
    b.close()
assert not fouten, fouten
print('scherm: verwijzingen klikbaar, geen paginafouten')
