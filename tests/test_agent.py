"""Test van agent/maak_dossier.mjs: controle, documenten en openen in de echte werkbank."""
import json, pathlib, subprocess, tempfile, zipfile, copy
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
script, html = root / 'agent/maak_dossier.mjs', root / 'dist/beleidskompas-werkbank.html'
goed = json.loads((root / 'agent/voorbeeld/invulling.json').read_text(encoding='utf-8'))
tmp = pathlib.Path(tempfile.mkdtemp())
def draai(inv, *extra):
    p = tmp / 'invulling.json'; p.write_text(json.dumps(inv), encoding='utf-8')
    return subprocess.run(['node', str(script), *extra, str(p)] + ([] if extra else [str(tmp / 'uit')]), capture_output=True, text=True)

# elke fout moet worden tegengehouden
def fout(naam, tekst, wijzig):
    inv = copy.deepcopy(goed); wijzig(inv); r = draai(inv, '--controle')
    assert r.returncode == 1 and tekst in r.stdout, f'{naam}: niet tegengehouden\n{r.stdout}{r.stderr}'
    print('tegengehouden:', naam)
fout('regel zonder herkomst', 'geen herkomst', lambda i: i['d'].update(probleem='Er is iets mis.'))
fout('onbekende bron', 'verwijst naar B99', lambda i: i['d'].update(probleem='Er is iets mis [B99]'))
fout('onbekend veld', 'bestaat niet', lambda i: i['d'].update(verzonnen='x [aanname]'))
fout('preprint', 'preprint', lambda i: i['bronnen'][2].update(doi='10.1101/2024.01.01.123'))
fout('bron niet gecontroleerd', 'controle.klopt', lambda i: i['bronnen'][2]['controle'].update(klopt=False))
fout('verzonnen deskundige', 'lijkt een deskundige', lambda i: i['t']['bundelen']['list'][0].update(code='D1'))
fout('verzonnen advies', 'Verzin geen adviezen', lambda i: i['t'].update(adviezen={'list': [{'van': 'ATR', 'punt': 'x'}]}))
fout('verkeerde keuze', 'bestaat niet. Kies uit', lambda i: i['t']['opties']['list'][0].update(soort='Iets anders'))
fout('stap leeg zonder uitleg', 'Nr. 10 Doelen aanscherpen', lambda i: i['t'].pop('doelen'))
fout('reden bij een gevulde stap', 'wel ingevuld', lambda i: i.update(overgeslagen={'doelen': 'Geen doelen bekend.'}))
fout('gespeeld gesprek als uitkomst', 'laat les leeg', lambda i: i['t']['oefengesprek']['list'][0].update(les='De burger was boos.'))
fout('ander getal in eenvoudige tekst', 'maar in één van de twee', lambda i: i['t']['taal'].update(nieuw=i['t']['taal']['nieuw'].replace('5,3', '6')))

# een lege stap met reden mag, en de reden staat in het dossier
inv = copy.deepcopy(goed); inv['t'].pop('gedrag'); inv['overgeslagen'] = {'gedrag': 'Reden van de test.'}
r = draai(inv, '--controle'); assert r.returncode == 0, r.stdout
gevuld = [k for k in goed['t'] if goed['t'][k]]; assert set(gevuld) >= {'actoren', 'oefengesprek', 'kennisscan', 'doelen', 'gedrag', 'jurist', 'uitvoeringslessen', 'regeldruk', 'taal', 'monitor', 'geheugen'}

# een eigen stuk gaat mee in de map
(tmp / 'motie.txt').write_text('Een motie.', encoding='utf-8'); inv = copy.deepcopy(goed); inv['stukken'][0]['bestand'] = 'motie.txt'
r = draai(inv); assert r.returncode == 0, r.stdout + r.stderr
z = next((tmp / 'uit').glob('*.zip')); namen = zipfile.ZipFile(z).namelist(); assert zipfile.ZipFile(z).testzip() is None
assert any(n.endswith('Bronnen/S1 motie.txt') for n in namen) and any(n.endswith('00 Lees eerst.docx') for n in namen); print(len(namen), 'bestanden in de zip')
assert draai(inv).returncode == 2; print('bestaande map wordt niet overschreven')

wb = next((tmp / 'uit').glob('*/werkbestand.json')); fouten = []
nota = json.loads(wb.read_text(encoding='utf-8'))['t']['formulier']['antwoord']; assert all(x in nota for x in ('Nr. 4 ', 'Nr. 24 ', 'Nr. 25 ', 'Nr. 26 ')), nota
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 900})
    pg.on('pageerror', lambda e: fouten.append(str(e))); pg.goto(html.as_uri())
    pg.set_input_files('#file-open', str(wb)); pg.wait_for_selector('#dossiertitel:not([hidden])')
    assert pg.inner_text('#dossiernaam') == goed['d']['naam']
    (root / 'tests/uitvoer').mkdir(exist_ok=True)
    for id in pg.evaluate('[...ORDER, "formulier", "dossier", "opslaan", "kompas"]'):
        pg.evaluate(f"go('#{id}')"); pg.wait_for_timeout(60)
        if id in ('formulier', 'opties', 'rapporten', 'startscan'): pg.screenshot(path=str(root / f'tests/uitvoer/agent-{id}.png'))
    # wat de werkbank zelf zou opslaan, is gelijk aan wat het script maakte
    anders = pg.evaluate("folderFiles().filter(([n, d]) => n.endsWith('.docx') && S.geschreven[n] === undefined).map(f => f[0])"); assert not anders, anders
    b.close()
assert not fouten, fouten
print('werkbank opent het dossier zonder fouten')
