"""Test van de hulpmiddelen voor de nummers 2, 4, 5, 7, 10, 11, 13, 14, 18, 22, 23, 24, 26 en 27 (src/tools4.js)."""
import copy, json, pathlib, subprocess, tempfile
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
uit = root / 'tests/uitvoer'; uit.mkdir(exist_ok=True)
fouten = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 900})
    pg.on('pageerror', lambda e: fouten.append(str(e))); pg.goto((root / 'dist/beleidskompas-werkbank.html').as_uri())
    leeg = pg.evaluate("JSON.stringify(S)")

    def open_dossier(t, d={}):
        pg.evaluate("([s, t, d]) => { S = JSON.parse(s); Object.assign(S.d, {naam:'Test'}, d); S.t = t; S.gemaakt = true; location.hash = '#kompas'; render(); }", [leeg, t, d]); pg.wait_for_timeout(50)
    def naar(id): pg.evaluate(f"go('#{id}')"); pg.wait_for_timeout(80); assert id == 'kompas' or pg.evaluate("i => document.querySelector('main h1').textContent.includes(TOOLS[i].titel)", id), id + ' opent niet'
    def klik(act): pg.click(f'[data-act="{act}"]'); pg.wait_for_timeout(80)
    def rijen(id): return pg.evaluate(f"rijen('{id}')")

    # nummering en tegels
    assert pg.evaluate("ORDER.map(i => TOOLS[i].nr)") == list(range(1, 28)); print('nummers 1 t/m 27 aanwezig')
    assert pg.evaluate("ORDER.every(i => (['bron', 'coach'].includes(i) || MAPPEN.some(m => m[1].some(d => d[1] === i))) && MENU.some(m => m.t.includes(i)))"), 'niet elk hulpmiddel staat in menu en map'
    open_dossier({})
    for id in pg.evaluate('ORDER'): assert pg.locator(f'main a[href="#{id}"]').count(), id + ' ontbreekt op het overzicht'

    # elk hulpmiddel opent, leeg en in het voorbeeld, met verslag, Word en prompt
    for vul in ('leeg', 'voorbeeld'):
        if vul == 'voorbeeld': pg.evaluate("S = exampleState(); S.gemaakt = true; S.id = 'dtest'; render()")
        for id in pg.evaluate('ORDER'):
            naar(id); assert not fouten, (vul, id, fouten)
            assert pg.evaluate(f"docxBytes(TOOLS['{id}'].report(), '').length") > 1000
            pr = pg.evaluate(f"TOOLS['{id}'].prompt ? TOOLS['{id}'].prompt() : ''"); assert 'undefined' not in pr and '[object' not in pr, (id, pr)
            assert 'undefined' not in pg.inner_text('main'), id
            pg.evaluate(f"TOOLS['{id}'].csv && TOOLS['{id}'].csv()")
    print('alle 27 openen leeg en met het voorbeeld')

    # een dossier uit een oudere versie, zonder de nieuwe velden
    open_dossier({'startscan': {'q': {'regel': 'ja'}}}); n = pg.evaluate('folderFiles().length')
    for id in pg.evaluate('ORDER'): naar(id)
    assert pg.evaluate('folderFiles().length') == n, 'alleen openen mag geen nieuwe documenten opleveren'; print('ouder dossier: openen verandert niets aan de documenten')

    # 2 Actorenkaart
    open_dossier({}); naar('actoren'); assert len(rijen('actoren')) == 17
    pg.evaluate("Object.assign(rijen('actoren')[0], {rol:'direct', wie:'huurders'})"); klik('toDossier'); assert pg.evaluate('S.d.belanghebbenden') == 'Direct: Burgers (huurders).'
    pg.evaluate("S.d.belanghebbenden = 'Eigen tekst'"); klik('toDossier'); assert pg.evaluate('S.d.belanghebbenden') == 'Eigen tekst', 'overschreven zonder te vragen'
    klik('toDossier'); assert pg.evaluate('S.d.belanghebbenden').startswith('Direct'); print('actorenkaart: overschrijft pas na tweede klik')

    open_dossier({'actoren': {'list': [{'groep': 'Bedrijven', 'rol': 'direct'}]}}); naar('actoren'); assert [r['groep'] for r in rijen('actoren')][:3] == ['Burgers', 'Maatschappelijk middenveld', 'Bedrijven'] and rijen('actoren')[2]['rol'] == 'direct'

    # 4 Sessieverslag naar 16
    open_dossier({}); naar('verslag'); pg.fill('[data-k="t.verslag.plak"]', '- Minder ruimte\n2) Meer werk\n\n'); klik('knip')
    assert [r['wat'] for r in rijen('verslag')] == ['Minder ruimte', 'Meer werk']
    pg.select_option('[data-k="t.verslag.list.0.soort"]', 'gevolg'); pg.select_option('[data-k="t.verslag.list.0.th"]', '9'); klik('naar16'); klik('naar16')
    assert pg.evaluate("get('t.bundelen.list')[0].items.map(x => x.t)") == ['Minder ruimte']; naar('bundelen'); print('sessieverslag: gevolg staat één keer bij nr. 16')

    # 5 Oefengesprek
    assert pg.evaluate("vraagHints('Vindt u ook niet dat het beter moet?')"); assert pg.evaluate("vraagHints('Hoe merkt u dit thuis?')") == []

    # 10 naar 23
    open_dossier({}, {'doelSpecifiek': 'Minder branden\nMeer inleveren'}); naar('doelen'); klik('uitDossier'); assert len(rijen('doelen')) == 2
    naar('monitor'); klik('uitDoelen'); klik('uitDoelen'); assert [r['doel'] for r in rijen('monitor')] == ['Minder branden', 'Meer inleveren']; print('doelen gaan door naar het monitorplan')

    # 18 Regeldruk: 1000 x 2 x (30 min x 60 euro + 5) = 70.000
    r = {'plicht': 'x', 'aantal': '1000', 'keer': '2', 'minuten': '30', 'tarief': '60', 'extra': '5', 'wijziging': 'nieuw', 'duur': 'jaarlijks'}
    assert pg.evaluate('r => regelKosten(r)', r) == 70000; assert pg.evaluate('r => regelKosten(r)', {**r, 'wijziging': 'weg'}) == -70000
    assert pg.evaluate('r => regelKosten(r)', {**r, 'tarief': ''}) is None; assert pg.evaluate('r => regelKosten(r)', {**r, 'minuten': '', 'tarief': ''}) == 10000
    open_dossier({}); naar('regeldruk'); pg.fill('[data-k="t.regeldruk.tekst"]', 'De winkelier meldt elke inname. Dit artikel treedt in werking in 2030.'); klik('zoekPlicht'); assert [x['plicht'] for x in rijen('regeldruk')] == ['De winkelier meldt elke inname.']; print('regeldruk: berekening klopt')

    # 22 Taal
    open_dossier({}); naar('taal'); pg.fill('[data-k="t.taal.oud"]', 'De kosten bedragen € 40 miljoen in 2030.'); pg.fill('[data-k="t.taal.nieuw"]', 'Het kost € 45 miljoen in 2030.'); pg.wait_for_timeout(400)
    t = pg.inner_text('#out-cijfers'); assert '40' in t and '45' in t and '2030' not in t, t; assert pg.locator('#out-verschil del').count() and pg.locator('#out-verschil ins').count(); print('taal: gewijzigd bedrag gemeld')
    lang = 'woord ' * 1500; pg.evaluate("([a, b]) => woordVerschil(a, b)", [lang + 'a', 'b ' + lang])

    # 24 Consultatie
    open_dossier({}); naar('consultatie')
    a = 'Dit voorstel kost kleine winkels te veel tijd en geld en moet dus anders worden ingericht'
    pg.fill('[data-k="t.consultatie.plak"]', f'{a}\n\nIk ben juist blij met meer inleverpunten in de stad\n\n{a} graag'); klik('voegReacties'); assert [x['nr'] for x in rijen('consultatie')] == [1, 2, 3]
    pg.fill('[data-k="t.consultatie.list.0.argument"]', 'Regeldruk'); klik('neemOver'); assert rijen('consultatie')[2]['argument'] == 'Regeldruk'
    klik('naar25'); assert pg.evaluate("get('t.adviezen.list')[0].van") == 'Internetconsultatie (R1, R3)'
    pg.locator('[data-act="del"]').nth(1).click(); pg.locator('[data-act="del"]').nth(1).click(); klik('add'); assert [x['nr'] for x in rijen('consultatie')] == [1, 3, 4]; print('consultatie: kopieën herkend, nummers blijven vast')

    # 26 en 27 zoeken
    naar('coach'); pg.fill('[data-k="t.coach.zoek"]', 'privacy'); pg.wait_for_timeout(300); assert pg.locator('#out-coach a').count(), 'coach vindt niets'
    pg.fill('[data-k="t.coach.zoek"]', '')
    for s in pg.evaluate('STAPPEN.map(s => s[0])'): pg.select_option('[data-k="t.coach.stap"]', s); pg.wait_for_timeout(60); assert pg.locator('#out-coach a[href^="https"]').count(), s
    open_dossier({'opties': {'list': [{'naam': 'A', 'aanname': 'Afstand is de drempel'}]}}); naar('geheugen'); pg.fill('[data-k="t.geheugen.zoek"]', 'afstand'); pg.wait_for_timeout(300); assert 'nr. 12' in pg.inner_text('#out-zoek'); print('coach en geheugen vinden wat er staat')

    # beeld
    pg.evaluate("S = exampleState(); S.gemaakt = true; S.id = 'dtest'; render()"); naar('kompas'); pg.screenshot(path=str(uit / 'stappen-overzicht.png'), full_page=True)
    for id in ('actoren', 'regeldruk', 'coach', 'jurist'): naar(id); pg.screenshot(path=str(uit / f'stappen-{id}.png'))
    pg.set_viewport_size({'width': 390, 'height': 800})
    for id in ['kompas'] + pg.evaluate('ORDER'): naar(id); over = pg.evaluate("document.documentElement.scrollWidth - innerWidth"); assert over <= 1, (id, over)
    naar('kompas'); pg.screenshot(path=str(uit / 'stappen-mobiel.png'), full_page=True)
    assert not fouten, fouten; b.close()

# de agent houdt verzinsels in de nieuwe lijsten tegen, met Node en met Python
goed = json.loads((root / 'agent/voorbeeld/invulling.json').read_text(encoding='utf-8')); tmp = pathlib.Path(tempfile.mkdtemp())
(tmp / 'keuzes.json').write_text(subprocess.run(['node', str(root / 'agent/maak_dossier.mjs'), '--keuzes'], capture_output=True, text=True, check=True).stdout); (tmp / 'm.py').write_text((root / 'agent/maak_werkbestand.py').read_text())
for naam, tekst, t in (
    ('verzonnen consultatie', 'Verzin geen inbreng', {'consultatie': {'list': [{'tekst': 'Ik ben tegen'}]}}),
    ('verzonnen oordeel jurist', 'echt heeft gezegd', {'jurist': {'list': [{'onderwerp': 'Algemene rechtsbeginselen', 'antwoord': 'Mag [aanname]'}]}}),
    ('getallen zonder bron', 'getallen zonder', {'regeldruk': {'list': [{'plicht': 'Melden [aanname]', 'aantal': '100'}]}}),
    ('rij zonder herkomst', 'geen herkomst', {'doelen': {'list': [{'doel': 'Minder branden'}]}}),
    ('verkeerde keuze', 'bestaat niet. Kies uit', {'doelen': {'list': [{'doel': 'x [keuze]', 'niveau': 'hoog'}]}}),
    ('onbekend veld', 'bestaat niet in de werkbank', {'monitor': {'list': [{'doel': 'x [keuze]', 'kpi': 'y'}]}})):
    inv = copy.deepcopy(goed); inv['t'].update(t); f = tmp / 'i.json'; f.write_text(json.dumps(inv), encoding='utf-8')
    for cmd in (['node', str(root / 'agent/maak_dossier.mjs'), '--controle', str(f)], ['python3', str(tmp / 'm.py'), str(f), str(tmp / 'x.json')]):
        r = subprocess.run(cmd, capture_output=True, text=True); assert r.returncode == 1 and tekst in r.stdout, (naam, cmd[0], r.stdout, r.stderr)
    print('tegengehouden:', naam)
