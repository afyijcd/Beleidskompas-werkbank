"""Feedback: duimpjes, cijfer, tellers en wat er verstuurd wordt. Verstuurt zelf niets."""
import pathlib, json
from playwright.sync_api import sync_playwright
url = (pathlib.Path(__file__).resolve().parent.parent / 'dist/beleidskompas-werkbank.html').as_uri()
fout = []
def check(naam, ok, extra=''):
    print(('ok  ' if ok else 'FOUT'), naam, extra)
    if not ok: fout.append(naam)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    verzoeken = []
    pg.on('request', lambda r: verzoeken.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
    pg.goto(url); pg.wait_for_timeout(300)
    check('strook op startscherm', pg.locator('.fbstrook').count() == 1)
    pg.click('[data-act="example"]'); pg.evaluate("go('#probleem')"); pg.wait_for_timeout(200)
    geheim = pg.evaluate("JSON.stringify(S.d)")
    pg.click('.fbduim[data-v="-1"]'); pg.wait_for_timeout(100)
    check('duim omlaag opent opmerking', pg.is_visible('#fb-opm'))
    pg.fill('#fb-opm', 'Knop zocht ik lang'); pg.click('[data-act="fbOpmBewaar"]')
    pg.click('#main [data-act="copyWord"]')
    pg.evaluate("go('#feedback')"); pg.wait_for_timeout(200)
    check('geen strook op feedbackpagina', pg.locator('.fbstrook').count() == 0)
    pg.click('.fbster[data-v="4"]'); pg.fill('#fb-alg', 'Fijn hulpmiddel')
    tekst = pg.inner_text('#fb-voorbeeld')
    check('voorbeeld: cijfer', '4 van 5' in tekst, tekst[:80])
    check('voorbeeld: duim en opmerking', '👎 — Knop zocht ik lang' in tekst)
    check('voorbeeld: algemene opmerking', 'Fijn hulpmiddel' in tekst)
    check('voorbeeld: tellers', 'copyWord 1×' in tekst and 'Sessies: 1' in tekst)
    check('voorbeeld: versie ingevuld', '__VERSIE__' not in tekst)
    inhoud = [v for v in json.loads(geheim).values() if isinstance(v, str) and len(v) > 20]
    check('geen dossierinhoud in feedback', inhoud and not any(v[:30] in tekst for v in inhoud))
    check('feedback los van dossier', 'duim' not in pg.evaluate("JSON.stringify(S)"))
    geopend = []
    ctx.route('https://github.com/**', lambda r: (geopend.append(r.request.url), r.fulfill(body='nep')))
    with ctx.expect_page() as nieuw: pg.click('[data-act="fbIssue"]')
    nieuw.value.wait_for_load_state(); u = geopend[0] if geopend else ''
    check('GitHub-issue met ingevulde tekst', 'Beleidskompas-feedback/issues/new' in u and 'Fijn' in u, u[:100])
    check('tellers na versturen leeg', 'Nog niets' in pg.inner_text('#main') and 'Create' in pg.inner_text('#fb-klaar'))
    check('zonder doorgeefdienst geen knop', pg.locator('[data-act="fbRelay"]').count() == 0)
    check('pagina zelf stuurde niets', not verzoeken, verzoeken[:3])
    check('geen paginafouten', not errs, errs)
    b.close()
print('ALLES GOED' if not fout else f'{len(fout)} FOUT: {fout}')
raise SystemExit(1 if fout else 0)
