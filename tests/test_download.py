"""Meet Download Word in het losse bestand (file://), zonder gekozen map.
Het Word-bestand maken moet ruim binnen een seconde klaar zijn; wat daarna nog duurt, is de browser of de werkplek."""
import pathlib, time
from playwright.sync_api import sync_playwright
hier = pathlib.Path(__file__).resolve().parent
url = (hier.parent / 'dist/beleidskompas-werkbank.html').as_uri()
fout = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_context(accept_downloads=True).new_page()
    pg.on('pageerror', lambda e: fout.append(str(e)))
    pg.goto(url); pg.click('[data-act="example"]'); pg.wait_for_timeout(300)
    for tool in ['startscan', 'probleem', 'formulier']:
        pg.evaluate(f"go('#{tool}')"); pg.wait_for_timeout(200)
        t = time.time()
        with pg.expect_download() as d: pg.click('#main [data-act="docx"]')
        d.value.path(); sec = time.time() - t
        melding = pg.inner_text('#main .bewaard')
        ok = sec < 1 and 'klaargezet in' in melding and d.value.suggested_filename.endswith('.docx')
        print('ok  ' if ok else 'FOUT', tool, f'{sec:.2f} s', '|', melding.splitlines()[0])
        if not ok: fout.append(tool)
    b.close()
print('FOUTEN:', fout or 'geen')
raise SystemExit(1 if fout else 0)
