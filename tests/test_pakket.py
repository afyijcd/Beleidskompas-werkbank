"""Test van de uploadpakketten: uitgepakt, los van de repository, met Node en met alleen Python."""
import json, pathlib, subprocess, tempfile, zipfile
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
subprocess.run(['python3', str(root / 'agent/maak_pakket.py')], check=True)
def run(*a): return subprocess.run([str(x) for x in a], capture_output=True, text=True)
for naam, sub in (('beleidskompas-agent.zip', ''), ('beleidskompas-agent-map.zip', 'beleidskompas-agent')):
    tmp = pathlib.Path(tempfile.mkdtemp()); zipfile.ZipFile(root / 'dist/skill' / naam).extractall(tmp); m = tmp / sub
    assert (m / 'SKILL.md').exists(); inv = m / 'references/voorbeeld-invulling.json'
    r = run('node', m / 'scripts/maak_dossier.js', inv, tmp / 'uit'); assert r.returncode == 0, r.stdout + r.stderr
    assert next((tmp / 'uit').glob('*.zip')); print(naam, 'Node: in orde')
    r = run('python3', m / 'scripts/maak_werkbestand.py', inv, tmp / 'wb.json'); assert r.returncode == 0, r.stdout + r.stderr
    een, twee = json.loads((tmp / 'wb.json').read_text()), json.loads(next((tmp / 'uit').glob('*/werkbestand.json')).read_text())
    assert een['t'] == twee['t'], [k for k in twee['t'] if een['t'].get(k) != twee['t'][k]]; print(naam, 'Python: zelfde hulpmiddelen als Node')
    slecht = json.loads(inv.read_text()); slecht['d']['probleem'] = 'Zonder herkomst.'; slecht['bronnen'][2]['doi'] = '10.1101/1'; slecht['t'].pop('gedrag'); (tmp / 's.json').write_text(json.dumps(slecht))
    r = run('python3', m / 'scripts/maak_werkbestand.py', tmp / 's.json', tmp / 's2.json'); assert r.returncode and 'geen herkomst' in r.stdout and 'preprint' in r.stdout and 'Nr. 11 Gedragsvoorzet' in r.stdout
fouten = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.on('pageerror', lambda e: fouten.append(str(e))); pg.goto((root / 'dist/beleidskompas-werkbank.html').as_uri())
    pg.set_input_files('#file-open', str(tmp / 'wb.json')); pg.wait_for_selector('#dossiertitel:not([hidden])')
    n = pg.evaluate("folderFiles().length"); assert n >= 19 and not fouten, (n, fouten); print('werkbestand uit Python opent;', n, 'bestanden bij Opslaan als Word'); b.close()
