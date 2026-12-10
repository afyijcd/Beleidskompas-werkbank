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
    i = pg.evaluate(INFO); r = {x[0]:x for x in i['rows']}
    check('totaal 21 weken', i['total']==21, i['total'])
    check('begin 21 weken voor besluit', i['start']=='2027-02-05', i['start'])
    check('drie fasen starten samen', r['ic'][2]==r['uh'][2]==r['tt'][2] and all(r[k][4] for k in ('ic','uh','tt')))
    check('verwerken start na langste', r['vr'][2]==r['uh'][3])
    check('eindigt op besluitdatum', r['mr'][3]=='2027-07-02')
    pg.locator('.weken').scroll_into_view_if_needed()
    pg.locator('section.panel:has(.weken)').screenshot(path=str(hier / 'uitvoer/paneel.png'))
    pg.select_option('[data-k="t.startscan.q.uitvoering"]','nee'); i = pg.evaluate(INFO); check('zonder uitvoeringstoets 19', i['total']==19, i['total'])
    pg.select_option('[data-k="t.startscan.q.regel"]','nee'); i = pg.evaluate(INFO); check('zonder regeling en toets 12', i['total']==12 and [x[0] for x in i['rows']]==['vp','v3','v4','v5','mr'], i['total'])
    pg.select_option('[data-k="t.startscan.q.uitvoering"]','ja'); i = pg.evaluate(INFO); check('alleen uitvoeringstoets 21, niet tegelijk', i['total']==21 and not any(x[4] for x in i['rows']), i['total'])
    pg.select_option('[data-k="t.startscan.q.regel"]','ja')
    pg.fill('#wk-uh','10'); i = pg.evaluate(INFO); check('langere toets schuift op', i['total']==25, i['total'])
    pg.click('[data-act="stdWeken"]'); check('knop zet terug', pg.input_value('#wk-uh')=='6' and pg.evaluate(INFO)['total']==21)
    pg.fill('#wk-v4','2.5'); i = pg.evaluate(INFO); check('halve weken eindigen goed', i['rows'][-1][3]=='2027-07-02', i['rows'][-1][3]); pg.click('[data-act="stdWeken"]')
    d = pg.evaluate("JSON.stringify(toolDoc('startscan'))"); check('Word: tegelijk + doorlooptijd', '(tegelijk)' in d and 'Doorlooptijd: 21 weken' in d)
    # oud dossier, nooit aangepast
    OUD = "{vp:4,v3:'4',v4:6,v5:3,ic:4,vr:4,uh:8,tt:4,mr:3}"
    pg.evaluate(f"go('#kompas'); S.t.startscan.w = {OUD}; delete S.t.startscan.wv; go('#startscan')")
    check('oude standaard wordt nieuw', pg.input_value('#wk-uh')=='6' and pg.evaluate(INFO)['total']==21)
    pg.evaluate(f"go('#kompas'); S.t.startscan.w = {OUD}; S.t.startscan.w.uh = '12'; delete S.t.startscan.wv; go('#startscan')")
    check('zelf aangepast blijft', pg.input_value('#wk-uh')=='12' and pg.input_value('#wk-v4')=='6')
    pg.evaluate(f"go('#kompas'); S.t.startscan.w = {OUD}; go('#startscan')")
    check('na omzetten niet nog eens', pg.input_value('#wk-uh')=='8')
    pg.click('[data-act="stdWeken"]')
    pg.set_viewport_size({'width':390,'height':800}); pg.wait_for_timeout(300)
    check('mobiel zonder zijwaarts scrollen', pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth"))
    pg.locator('section.panel:has(.weken)').screenshot(path=str(hier / 'uitvoer/mobiel.png'))
    b.close()
print('paginafouten:', errs or 'geen'); print('FOUTEN:', fout or 'geen')
srv.shutdown()
raise SystemExit(1 if (errs or fout) else 0)
