"""Neemt de instructiefilm op met Playwright, van de echte werkbank in dist/.

Gebruik (na python3 build.py):
    pip install playwright && playwright install chromium
    python3 docs/film/maak_film.py

Uitvoer in docs/film/: instructiefilm.mp4, instructiefilm.gif (kort voorproefje)
en voorbeeld.png. Nodig: ffmpeg (ook voor de opname door Playwright: met libvpx-vp9).

Alles in de film is verzonnen. De verkenner van Windows is nagebootst,
omdat een browser in een testomgeving geen echte verkenner heeft.
"""
import os, functools, http.server, socketserver, threading, pathlib, shutil, subprocess, tempfile
from playwright.sync_api import sync_playwright

HIER = pathlib.Path(__file__).resolve().parent
DIST = HIER.parent.parent / 'dist'
W, H = 1280, 720
DOSSIER = 'Fietsparkeren bij stations (fictief)'

class Stil(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

# Ondertitels, tekstkaarten, een zichtbare muisaanwijzer en een nagebootste verkenner.
FILM_JS = r"""
(() => {
  const css = `
  #film-sub{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);max-width:980px;z-index:99998;
    background:rgba(50,35,78,.94);color:#fff;font:600 22px/1.35 Verdana,"Segoe UI",sans-serif;padding:12px 24px;
    border-left:8px solid #F1AD3E;text-align:center;transition:opacity .25s;pointer-events:none}
  #film-sub:empty{opacity:0}
  #film-kaart{position:fixed;inset:0;z-index:99999;background:#32234E;color:#fff;display:flex;flex-direction:column;
    justify-content:center;padding:0 120px;font-family:Verdana,"Segoe UI",sans-serif;transition:opacity .4s}
  #film-kaart.weg{opacity:0;pointer-events:none}
  #film-kaart .balk{width:90px;height:12px;background:#F1AD3E;margin-bottom:28px}
  #film-kaart h1{font-size:54px;margin:0 0 18px;line-height:1.15;color:#fff !important}
  #film-kaart p{font-size:26px;margin:0;color:#FEF0D0;line-height:1.4;max-width:900px}
  #film-kaart small{position:absolute;left:120px;bottom:48px;font-size:17px;color:#cfc6dc}
  #film-muis{position:fixed;z-index:100000;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;
    background:rgba(241,173,62,.55);border:3px solid #32234E;pointer-events:none;transition:transform .12s;left:-50px;top:-50px}
  #film-muis.klik{transform:scale(.6)}
  .film-licht{outline:4px solid #F1AD3E !important;outline-offset:4px;box-shadow:0 0 0 9999px rgba(34,26,51,.35) !important;position:relative;z-index:50}
  #toast{bottom:110px !important}
  #film-verkenner{position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center}
  #film-verkenner .raam{width:640px;background:#fff;border:1px solid #888;box-shadow:0 12px 40px rgba(0,0,0,.35);font:14px "Segoe UI",Verdana,sans-serif;color:#222}
  #film-verkenner .titel{background:#f3f3f3;padding:9px 14px;border-bottom:1px solid #ddd;font-weight:600}
  #film-verkenner .pad{padding:8px 14px;border-bottom:1px solid #eee;color:#444}
  #film-verkenner .lijst{display:flex;min-height:190px}
  #film-verkenner .links{width:170px;border-right:1px solid #eee;padding:8px 0}
  #film-verkenner .links div,#film-verkenner .rechts div{padding:6px 14px}
  #film-verkenner .rechts{flex:1;padding:8px 0}
  #film-verkenner .sel{background:#cce4f7}
  #film-verkenner .voet{display:flex;justify-content:flex-end;gap:10px;padding:12px 14px;border-top:1px solid #eee;background:#fafafa}
  #film-verkenner button{font:14px "Segoe UI",Verdana,sans-serif;padding:6px 18px;border:1px solid #999;background:#fff}
  #film-verkenner button.ok{background:#0067c0;color:#fff;border-color:#0067c0}`;
  const el = (id, tag='div') => { let e = document.getElementById(id); if (!e){ e = document.createElement(tag); e.id = id; document.documentElement.appendChild(e); } return e; };
  window.__film = {
    sub(t){ el('film-sub').textContent = t || ''; },
    kaart(titel, tekst, voet){ const k = el('film-kaart'); k.className = '';
      el('film-muis').style.visibility = 'hidden';
      k.innerHTML = `<div class="balk"></div><h1>${titel}</h1><p>${tekst || ''}</p><small>${voet || ''}</small>`; },
    kaartWeg(){ el('film-kaart').className = 'weg'; el('film-muis').style.visibility = ''; },
    licht(sel, tekst){ document.querySelectorAll('.film-licht').forEach(x => x.classList.remove('film-licht')); if (sel){ const x = [...document.querySelectorAll(sel)].find(e => !tekst || e.textContent.includes(tekst)); x && x.classList.add('film-licht'); } },
  };
  // Nagebootste verkenner: geeft een map uit de testopslag van de browser terug.
  window.showDirectoryPicker = () => new Promise((klaar, mis) => {
    const v = el('film-verkenner');
    v.innerHTML = `<div class="raam"><div class="titel">Map selecteren</div><div class="pad">Deze pc › Documenten</div>
      <div class="lijst"><div class="links"><div>Bureaublad</div><div class="sel">Documenten</div><div>Downloads</div></div>
      <div class="rechts"><div>Afbeeldingen</div><div id="film-bk">📁 beleidskompas</div><div>Teams</div></div></div>
      <div class="voet"><button id="film-ok" class="ok">Map selecteren</button><button>Annuleren</button></div></div>`;
    v.style.display = 'flex';
    document.getElementById('film-bk').onclick = e => e.currentTarget.classList.add('sel');
    document.getElementById('film-ok').onclick = async () => { v.remove();
      let d = await navigator.storage.getDirectory();
      for (const n of ['Documenten', 'beleidskompas']) d = await d.getDirectoryHandle(n, {create:true});
      klaar(d); };
  });
  addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    const m = el('film-muis');
    addEventListener('mousemove', e => { m.style.left = e.clientX + 'px'; m.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', () => m.classList.add('klik'), true);
    addEventListener('mouseup', () => m.classList.remove('klik'), true);
  });
})();
"""

def opnemen(url, map_):
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': W, 'height': H}, record_video_dir=str(map_),
                            record_video_size={'width': W, 'height': H}, locale='nl-NL')
        ctx.add_init_script(FILM_JS)
        pg = ctx.new_page()
        muis = [W // 2, H // 2]

        def wacht(s): pg.wait_for_timeout(int(s * 1000))
        def sub(t, s=0): pg.evaluate('t => __film.sub(t)', t); wacht(s)
        def kaart(titel, tekst='', voet='', s=4, weg=True):
            pg.evaluate('a => __film.kaart(...a)', [titel, tekst, voet]); wacht(s)
            if weg: pg.evaluate('__film.kaartWeg()'); wacht(.5)
        def licht(sel=None, tekst=None): pg.evaluate('a => __film.licht(...a)', [sel, tekst])
        def naar(loc):
            loc.scroll_into_view_if_needed(); bx = loc.bounding_box()
            x, y = bx['x'] + bx['width'] / 2, bx['y'] + bx['height'] / 2
            pg.mouse.move(x, y, steps=22); muis[:] = [x, y]; wacht(.25)
        def klik(sel, nth=0):
            loc = pg.locator(sel).nth(nth) if isinstance(sel, str) else sel
            naar(loc); pg.mouse.down(); wacht(.08); pg.mouse.up(); wacht(.5)
        def typ(sel, tekst):
            klik(sel); pg.locator(sel).press_sequentially(tekst, delay=45); wacht(.4)
        def kies(sel, waarde):
            naar(pg.locator(sel)); pg.select_option(sel, waarde); pg.dispatch_event(sel, 'change'); wacht(.6)
        def rol(sel, blok='start'):
            pg.evaluate('([s, b]) => document.querySelector(s).scrollIntoView({behavior:"smooth", block:b})', [sel, blok]); wacht(1.1)

        pg.goto(url); pg.mouse.move(*muis)
        kaart('Beleidskompas-werkbank', 'Korte instructie: een dossier beginnen, de startscan en planning, opslaan als Word en feedback geven.',
              'Onofficieel hulpmiddel · alle gegevens in deze film zijn verzonnen', 5)

        # 1. Openen en startscherm
        sub('Download het bestand en open het in Edge of Chrome. Er hoeft niets geïnstalleerd te worden.', 4.5)
        licht('#main .cols.even > :first-child')
        sub('Je stukken blijven in jouw omgeving: in deze browser en in de map die je zelf kiest.', 4.5)
        licht()
        sub('Tip: maak in Documenten een map “beleidskompas” voor al je dossiers.', 3.5)

        # 2. Nieuw dossier
        sub('Begin een nieuw dossier. De werkbank vraagt alleen een naam.')
        klik('.keuze.nieuw'); wacht(.8)
        typ('#new-naam', DOSSIER)
        klik('[data-act="create"]'); wacht(.6)
        sub('De verkenner opent. Kies je map “beleidskompas”.', 1.2)
        klik('#film-bk'); wacht(.6); klik('#film-ok')
        pg.wait_for_selector('#dossiertitel:not([hidden])'); wacht(.5)
        sub('De werkbank maakt de mappen en Word-documenten van het dossier meteen aan.', 4)

        # 3. Overzicht
        sub('Het overzicht volgt de plaat van het Beleidskompas. Klik op een vraag of een hulpmiddel.', 2)
        for t in ['Probleemsparring', 'Opties verbreden', 'Expertinbreng bundelen']:
            naar(pg.locator('#main a', has_text=t).first); wacht(.7)
        sub('Links staat het menu met alle hulpmiddelen, in de volgorde van het Beleidskompas.', 1)
        naar(pg.locator('#strip').locator('a', has_text='Startscan').first); wacht(1.5)

        # 4. Startscan
        sub('Begin met de startscan. Vul de aanleiding in.')
        klik(pg.locator('#strip').locator('a', has_text='Startscan').first); wacht(.8)
        typ('[data-k="d.team"]', 'Directie Voorbeeld')
        kies('[data-k="d.aanleidingType"]', 'Toezegging')
        typ('[data-k="d.aanleiding"]', 'Toezegging om fietsparkeren bij drukke stations te verbeteren.')
        sub('Vul de gewenste datum van het besluit in de ministerraad in.')
        naar(pg.locator('[data-k="t.startscan.besluit"]')); pg.fill('[data-k="t.startscan.besluit"]', '2028-03-01'); pg.dispatch_event('[data-k="t.startscan.besluit"]', 'change'); wacht(1.5)
        sub('Beantwoord de vragen met ja, nee of weet niet. Rechts zie je welke eisen en toetsen kunnen spelen.')
        for k, v in [('regel', 'ja'), ('burgers', 'ja'), ('decentraal', 'ja'), ('persoon', 'nee')]:
            kies(f'[data-k="t.startscan.q.{k}"]', v)
        rol('#out-eisen', 'center'); licht('#out-eisen'); wacht(3); licht()

        # 5. Planning
        rol('[data-k="t.startscan.w.ic"]', 'center')
        sub('De planning rekent terug vanaf het besluit. Let op het labeltje bij elke stap.', 4)
        licht('#main .tag.good', 'officieel')
        sub('“Officieel” is een vaste termijn uit een regel, zoals minimaal 4 weken internetconsultatie.', 4.5)
        licht(); sub('“Schatting” is een eigen inschatting. Pas de weken aan voor jouw traject.', 4)
        rol('#out-plan', 'center'); licht('#out-plan'); sub('Hier zie je wanneer je uiterlijk moet beginnen.', 3.5); licht()

        # 6. Opdracht voor AI-tool
        rol('#prompt-out', 'center')
        sub('Onderaan staat een opdracht voor je AI-tool. De werkbank roept zelf geen AI aan.', 4)
        klik('[data-act="copyPrompt"]')
        sub('Kopieer de opdracht, plak hem in een goedgekeurde tool en plak het antwoord hieronder terug.', 4.5)
        sub('Controleer eerst of er geen persoonsgegevens of vertrouwelijke informatie in staan.', 4)

        # 7. Opslaan als Word
        sub('Klaar met een stap? Sla op als Word-mappen.')
        klik(pg.locator('#strip').locator('a', has_text='Opslaan als Word').first); wacht(1)
        klik(pg.locator('#main button', has_text='Bewaar in de map').first); wacht(1.2)
        sub('Elke vraag krijgt een map met Word-documenten. Wat nog ontbreekt, staat geel in Word.', 4.5)
        sub('Pas je een document aan in Word? Dan blijft jouw versie staan en komt de nieuwe ernaast.', 4.5)
        sub('Lukt een map kiezen niet op je werkplek? Gebruik dan “Download als zip”.', 3.5)

        # 8. Bestaand dossier
        sub('Later verder? Kies op het startscherm “Open bestaand dossier”.')
        klik(pg.locator('#crumbs a', has_text='Start').first)
        wacht(.8); klik('[data-act="naarOpenen"]'); wacht(1.2)
        sub('Je ziet je dossiers. Je kunt ook de map in de verkenner aanwijzen.', 4)

        # 9. Feedback
        pg.evaluate("go('#kompas')"); wacht(.6)
        rol('.fbduim', 'center')
        sub('Onder elke pagina kun je laten weten of hij nuttig was.')
        klik('.fbduim[data-v="1"]'); wacht(2.5)
        sub('Klik op “Stuur feedback” om je reacties te versturen.')
        klik(pg.locator('a', has_text='Stuur feedback').first); wacht(1)
        sub('Op de pagina Feedback geef je een cijfer en zie je precies wat er verstuurd wordt.', 2)
        klik('[data-act="fbCijfer"]', 3) if pg.locator('[data-act="fbCijfer"]').count() else wacht(1)
        sub('Er gaat geen inhoud van je dossier mee. Je reactie komt in een openbare lijst op GitHub.', 4.5)
        sub('Je hebt een gratis GitHub-account nodig. Het stappenplan staat op de pagina.', 4)
        sub('', 0)

        kaart('Meer weten?', 'Lees de handleiding in de README van de Beleidskompas-werkbank op GitHub.',
              'Onofficieel hulpmiddel, niet van KCBR of de Rijksoverheid', 5, weg=False)
        video = pg.video.path()
        ctx.close(); b.close()
        return pathlib.Path(video)

def main():
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Stil, directory=str(DIST)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{srv.server_address[1]}/beleidskompas-werkbank.html'
    with tempfile.TemporaryDirectory() as tmp:
        tmp = os.environ.get("FILM_TMP", tmp)
        webm = opnemen(url, pathlib.Path(tmp))
        mp4, gif, png = HIER / 'instructiefilm.mp4', HIER / 'instructiefilm.gif', HIER / 'voorbeeld.png'
        ff = ['ffmpeg', '-y', '-loglevel', 'warning']
        # eerste halve seconde is een lege pagina: overslaan
        subprocess.run(ff + ['-ss', '0.6', '-i', str(webm), '-c:v', 'libx264', '-preset', 'slow', '-crf', '24',
                             '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', str(mp4)], check=True)
        # voorproefje: nieuw dossier aanmaken, op halve grootte
        subprocess.run(ff + ['-ss', '19', '-t', '13', '-i', str(mp4), '-vf',
                             'fps=8,scale=640:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=bayer:bayer_scale=4',
                             str(gif)], check=True)
        subprocess.run(ff + ['-ss', '1.5', '-i', str(mp4), '-frames:v', '1', '-update', '1', str(png)], check=True)
    srv.shutdown()
    for f in (mp4, gif, png): print(f.name, round(f.stat().st_size / 1e6, 2), 'MB')

if __name__ == '__main__':
    main()
