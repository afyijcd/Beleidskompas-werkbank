import pathlib, functools, http.server, socketserver, threading
from playwright.sync_api import sync_playwright
hier = pathlib.Path(__file__).resolve().parent
root = hier.parent / 'dist'
(hier / 'uitvoer').mkdir(exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv = socketserver.TCPServer(('127.0.0.1',0), functools.partial(Q, directory=str(root))); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{port}/beleidskompas-werkbank.html'
errs, fout = [], []
def check(naam, ok, extra=''):
    print(('ok  ' if ok else 'FOUT'), naam, extra)
    if not ok: fout.append(naam)
INFO = """() => { const p = planning(); const iso = d => d && d.toLocaleDateString('sv-SE'); return {total:p.total, start:iso(p.start), rows:p.rows.map(r => [r.key, r.weken, iso(r.van), iso(r.tot), r.tegelijk])}; }"""
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width':1280,'height':900}); ctx.add_init_script("window.showDirectoryPicker = undefined"); pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.click('.keuze.nieuw'); pg.fill('#new-naam','Plantest'); pg.click('[data-act="create"]'); pg.wait_for_timeout(300)
    pg.evaluate("go('#startscan')"); pg.fill('[data-k="t.startscan.besluit"]','2027-07-02')
    # elke vraag met ja verandert het totaal, zichtbaar bij de vragen zelf
    totaal = lambda: pg.inner_text('#out-totaal')
    check('zonder antwoorden 12 weken', totaal().endswith('12 weken') and '24 vragen' not in pg.inner_text('#out-plan') and '23 vragen' in pg.inner_text('#out-plan'), totaal())
    ja = pg.evaluate("VRAGEN.map(v => v[0])"); vorige = 12
    for k in ja:
        pg.select_option(f'[data-k="t.startscan.q.{k}"]','ja'); nu = pg.evaluate(INFO)['total']
        check(f'ja op {k} telt mee', nu > vorige, (vorige, nu)); vorige = nu
    check('alles ja: gelijk aan de bovengrens, geen melding', pg.evaluate("planning(true).total")==vorige and 'weet niet' not in pg.inner_text('#out-plan'), totaal())
    for k in ja: pg.select_option(f'[data-k="t.startscan.q.{k}"]','nee')
    check('alles nee 12 weken', pg.evaluate(INFO)['total']==12)
    for k in ja: pg.select_option(f'[data-k="t.startscan.q.{k}"]','onbekend')
    check('weet niet telt niet mee, bovengrens gemeld', pg.evaluate(INFO)['total']==12 and pg.evaluate("planning(true).total")==vorige and f'{vorige:g}'.replace('.',',') + ' weken' in pg.inner_text('#out-plan'), vorige)
    pg.select_option('[data-k="t.startscan.q.mkba"]','ja'); pg.fill('#tw-mkba','4') if pg.locator('#tw-mkba').is_visible() else (pg.click('details[data-fase="tz"] summary'), pg.fill('#tw-mkba','4'))
    check('weken per toets aanpasbaar', pg.evaluate(INFO)['total']==16); pg.click('[data-act="stdWeken"]'); check('en terug te zetten', pg.evaluate(INFO)['total']==20)
    pg.select_option('[data-k="t.startscan.q.mkba"]','onbekend')
    pg.select_option('[data-k="t.startscan.q.regel"]','ja'); pg.select_option('[data-k="t.startscan.q.uitvoering"]','ja')
    i = pg.evaluate(INFO); r = {x[0]:x for x in i['rows']}
    check('regeling en uitvoering 22 weken', i['total']==22, i['total'])
    check('begin 22 weken voor besluit', i['start']=='2027-01-29', i['start'])
    check('drie fasen starten samen', r['ic'][2]==r['uh'][2]==r['tt'][2] and all(r[k][4] for k in ('ic','uh','tt')))
    check('verwerken start na langste', r['vr'][2]==r['uh'][3])
    check('eindigt op besluitdatum', r['mr'][3]=='2027-07-02')
    pg.locator('.weken').first.scroll_into_view_if_needed()
    pg.locator('section.panel:has(#wk-vp)').screenshot(path=str(hier / 'uitvoer/paneel.png'))
    pg.select_option('[data-k="t.startscan.q.uitvoering"]','nee'); i = pg.evaluate(INFO); check('zonder uitvoeringstoets 20', i['total']==20, i['total'])
    pg.select_option('[data-k="t.startscan.q.regel"]','nee'); i = pg.evaluate(INFO); check('zonder regeling en toets 12', i['total']==12 and [x[0] for x in i['rows']]==['vp','v3','v4','v5','mr'], i['total'])
    pg.select_option('[data-k="t.startscan.q.uitvoering"]','ja'); i = pg.evaluate(INFO); check('alleen uitvoeringstoets 21, niet tegelijk', i['total']==21 and not any(x[4] for x in i['rows']), i['total'])
    pg.select_option('[data-k="t.startscan.q.regel"]','ja')
    pg.fill('#wk-uh','10'); i = pg.evaluate(INFO); check('langere toets schuift op', i['total']==26, i['total'])
    pg.click('[data-act="stdWeken"]'); check('knop zet terug', pg.input_value('#wk-uh')=='6' and pg.evaluate(INFO)['total']==22)
    pg.fill('#wk-v4','2.5'); i = pg.evaluate(INFO); check('halve weken eindigen goed', i['rows'][-1][3]=='2027-07-02', i['rows'][-1][3]); pg.click('[data-act="stdWeken"]')
    d = pg.evaluate("JSON.stringify(toolDoc('startscan'))"); check('Word: tegelijk + doorlooptijd', '(tegelijk)' in d and 'Doorlooptijd: 22 weken' in d)
    e = pg.evaluate("({kcbr: EISEN.filter(e => !e[4]).length, urls: new Set(EISEN.filter(e => !e[4]).map(e => e[3])).size, extra: EISEN.filter(e => e[4]).length})")
    check('eisen: 22 uit de KCBR-lijst, 3 aanvullend', e == {'kcbr':22, 'urls':22, 'extra':3}, e)
    # na de ministerraad: Raad van State, Kamers, inwerkingtreding
    NA = """() => { const n = naPlanning(new Date(get('t.startscan.besluit') + 'T00:00:00')); const iso = d => d && d.toLocaleDateString('sv-SE'); return n && {keys:n.rows.map(r => r.key), soort:n.rows.map(r => r.soort), total:n.total, pub:iso(n.publicatie), iwt:iso(n.iwt.d), maanden:n.iwt.maanden}; }"""
    n = pg.evaluate(NA)
    check('wet: RvS, nader rapport, TK, EK, bekendmaking', n['keys']==['rvs','nr','tk','ek','pub'], n['keys'])
    check('wet: 67 weken tot bekendmaking', n['total']==67 and n['pub']=='2028-10-13', (n['total'], n['pub']))
    check('inwerkingtreding op vast verandermoment na 2 maanden', n['iwt']=='2029-01-01' and n['maanden']==2, n['iwt'])
    check('alles behalve Ar 4.17 en consultatie is schatting', set(n['soort'])=={'schatting'})
    check('zichtbaar: officieel en schatting', pg.locator('#na-panel .tag.good').count()>0 and pg.locator('#na-panel .tag.warn').count()>0 and pg.locator('#out-na').inner_text().startswith('Vroegste inwerkingtreding'))
    pg.select_option('[data-k="t.startscan.q.decentraal"]','ja'); n = pg.evaluate(NA); check('medeoverheden: 3 maanden', n['maanden']==3 and n['iwt']=='2029-07-01', n['iwt']); pg.select_option('[data-k="t.startscan.q.decentraal"]','onbekend')
    pg.select_option('[data-k="t.startscan.soort"]','amvb'); n = pg.evaluate(NA); check('amvb: voorhang, geen Kamerbehandeling', n['keys']==['vh','rvs','nr','pub'] and n['soort'][0]=='officieel' and pg.locator('#nw-tk').is_hidden(), n['keys'])
    pg.select_option('[data-k="t.startscan.soort"]','mr'); n = pg.evaluate(NA); check('ministeriele regeling: vier verandermomenten', n['keys']==['pub'] and n['iwt']=='2027-10-01', (n['keys'], n['iwt'])); pg.select_option('[data-k="t.startscan.soort"]','wet')
    pg.locator('#na-panel').screenshot(path=str(hier / 'uitvoer/na-ministerraad.png'))
    d = pg.evaluate("JSON.stringify(toolDoc('startscan'))"); check('Word: officieel/schatting en RvS', 'Officieel: minimaal 4 weken' in d and 'Advies Raad van State' in d and 'Vroegste inwerkingtreding' in d)
    pg.select_option('[data-k="t.startscan.q.regel"]','nee'); check('geen regelgeving: paneel weg', pg.locator('#na-panel').is_hidden() and pg.evaluate(NA) is None); pg.select_option('[data-k="t.startscan.q.regel"]','ja')
    # oud dossier, nooit aangepast
    OUD = "{vp:4,v3:'4',v4:6,v5:3,ic:4,vr:4,uh:8,tt:4,mr:3}"
    pg.evaluate(f"go('#kompas'); S.t.startscan.w = {OUD}; delete S.t.startscan.wv; go('#startscan')")
    check('oude standaard wordt nieuw', pg.input_value('#wk-uh')=='6' and pg.evaluate(INFO)['total']==22)
    pg.evaluate(f"go('#kompas'); S.t.startscan.w = {OUD}; S.t.startscan.w.uh = '12'; delete S.t.startscan.wv; go('#startscan')")
    check('zelf aangepast blijft', pg.input_value('#wk-uh')=='12' and pg.input_value('#wk-v4')=='6')
    pg.evaluate(f"go('#kompas'); S.t.startscan.w = {OUD}; go('#startscan')")
    check('na omzetten niet nog eens', pg.input_value('#wk-uh')=='8')
    pg.click('[data-act="stdWeken"]')
    pg.set_viewport_size({'width':390,'height':800}); pg.wait_for_timeout(300)
    check('mobiel zonder zijwaarts scrollen', pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth"))
    pg.locator('section.panel:has(#wk-vp)').screenshot(path=str(hier / 'uitvoer/mobiel.png'))
    b.close()
print('paginafouten:', errs or 'geen'); print('FOUTEN:', fout or 'geen')
srv.shutdown()
raise SystemExit(1 if (errs or fout) else 0)
