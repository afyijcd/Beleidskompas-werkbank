/* ---------- feedback ----------
   Duimpjes per pagina, een cijfer voor de hele werkbank en anonieme tellers van wat je gebruikt.
   Alles blijft in deze browser (los van je dossiers) tot je zelf op Verstuur klikt.
   Er gaat nooit inhoud van stukken mee: alleen namen van pagina's en knoppen, tellers en wat je zelf typt. */
const FB_REPO = 'afyijcd/Beleidskompas-feedback';
/* Adres van de doorgeefdienst die zonder GitHub-account een issue maakt. Leeg = die knop staat uit. */
const FB_RELAY = '';
/* Mailadres voor wie geen GitHub-account wil. Leeg = de tekst zegt ‘stuur het naar de beheerder’. */
const FB_MAIL = 'grieter62@gmail.com';
const FB_KEY = 'bkwerkbank.feedback';
const FB_VERSIE = '__VERSIE__';
const FB_NIET = ['feedback'];   // geen duimpjes op deze pagina's

const fbLeeg = () => ({sinds: new Date().toISOString().slice(0, 10), sessies: 0, pag: {}, act: {}, duim: {}, opm: {}, cijfer: 0, algemeen: '', gevraagd: '', verstuurd: ''});
let FB = fbLeeg();
function fbLaad(){ try { const o = JSON.parse(localStorage.getItem(FB_KEY)); if (o && o.pag) FB = Object.assign(fbLeeg(), o); } catch(e) {} }
function fbBewaar(){ try { localStorage.setItem(FB_KEY, JSON.stringify(FB)); } catch(e) { /* geldt dan tot je de pagina sluit */ } }
const fbTel = (bak, naam) => { if (!naam) return; FB[bak][naam] = (FB[bak][naam] || 0) + 1; fbBewaar(); };
const fbTotaal = () => Object.values(FB.pag).reduce((a, b) => a + b, 0);
function fbNaam(id){
  if (TOOLS[id]) return (TOOLS[id].nr ? TOOLS[id].nr + '. ' : '') + TOOLS[id].titel;
  return ({start:'Startscherm', nieuw:'Nieuw dossier', openen:'Open dossier', kompas:'Overzicht (plaat)', dossier:'Dossier', opslaan:'Opslaan als Word-mappen', formulier:'Beleidskompasformulier', feedback:'Feedback'})[id] || id;
}

/* Klein balkje onder elke pagina */
function fbStrook(id){
  if (FB_NIET.includes(id)) return '';
  const d = FB.duim[id], o = FB.opm[id] || '';
  return `<aside class="fbstrook" aria-label="Feedback op deze pagina">
  <span>Was deze pagina nuttig?</span>
  <button class="fbduim" data-act="fbDuim" data-v="1" aria-pressed="${d === 1}" title="Ja, nuttig">👍</button>
  <button class="fbduim" data-act="fbDuim" data-v="-1" aria-pressed="${d === -1}" title="Niet echt">👎</button>
  <button class="linkknop" data-act="fbOpmOpen">${o ? 'Je opmerking aanpassen' : 'Opmerking'}</button>
  <a href="#feedback" class="fbrechts">Stuur feedback</a>
  <div class="fbopm" hidden><label class="lbl" for="fb-opm">Wat vond je prettig, wat kan beter?</label>
  <textarea id="fb-opm" rows="2" maxlength="600" placeholder="Bijvoorbeeld: deze knop zocht ik lang.">${esc(o)}</textarea>
  <span class="help">Openbaar zodra je het verstuurt. Zet hier geen inhoud van stukken, namen of andere gevoelige informatie in.</span>
  <div class="btns"><button class="btn small" data-act="fbOpmBewaar">Bewaar</button></div></div>
  ${d && fbMoetVragen() ? `<p class="fbvraag">Je hebt al wat reacties verzameld. <a href="#feedback">Bekijk en verstuur ze</a> · <button class="linkknop" data-act="fbLater">Later</button></p>` : ''}
</aside>`;
}
/* Na elke 15 paginabezoeken en hooguit eens per twee weken een kort zinnetje, nooit een pop-up. */
function fbMoetVragen(){
  if (fbTotaal() < 15) return false;
  const laatst = FB.gevraagd || FB.verstuurd;
  return !laatst || (Date.now() - new Date(laatst)) > 14 * 864e5;
}

function fbBrowser(){
  const u = navigator.userAgent;
  const merk = /Edg\//.test(u) ? 'Edge' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'anders';
  const sys = /Windows/.test(u) ? 'Windows' : /Mac OS/.test(u) ? 'macOS' : /Linux/.test(u) ? 'Linux' : 'anders';
  const waar = location.protocol === 'file:' ? 'los bestand' : 'online';
  return `${merk}, ${sys}, ${waar}${canPickFolder() ? ', verkenner werkt' : ', zonder verkenner'}`;
}
const fbSter = n => n ? '★'.repeat(n) + '☆'.repeat(5 - n) + ` (${n} van 5)` : 'niet gegeven';
const fbRegels = (obj, fmt) => Object.entries(obj).sort((a, b) => b[1] - a[1]).map(fmt);

/* Precies de tekst die verstuurd wordt */
function fbTekst(){
  const duim = Object.keys(Object.assign({}, FB.duim, FB.opm)).map(id => {
    const d = FB.duim[id], o = (FB.opm[id] || '').trim();
    return `- ${fbNaam(id)}: ${d === 1 ? '👍' : d === -1 ? '👎' : '–'}${o ? ' — ' + o.replace(/\s+/g, ' ') : ''}`;
  });
  return [
    `Tevredenheid: ${fbSter(FB.cijfer)}`,
    FB.algemeen.trim() ? `\nAlgemene opmerking:\n> ${FB.algemeen.trim().replace(/\n+/g, '\n> ')}` : '',
    `\n### Per pagina\n${duim.length ? duim.join('\n') : '- (geen reacties)'}`,
    `\n### Gebruik sinds ${FB.sinds}\nSessies: ${FB.sessies}`,
    fbRegels(FB.pag, ([k, n]) => `- ${fbNaam(k)}: ${n}×`).join('\n') || '- (nog niets)',
    Object.keys(FB.act).length ? `\nKnoppen: ${fbRegels(FB.act, ([k, n]) => `${k} ${n}×`).join(', ')}` : '',
    `\n---\nVersie ${FB_VERSIE} · ${fbBrowser()}`
  ].filter(Boolean).join('\n');
}
const fbTitel = () => `Feedback ${new Date().toISOString().slice(0, 10)}: ${FB.cijfer ? FB.cijfer + '/5' : 'zonder cijfer'}, ${Object.values(FB.duim).filter(v => v === 1).length}× 👍, ${Object.values(FB.duim).filter(v => v === -1).length}× 👎`;

function renderFeedback(){
  const heeft = FB.cijfer || FB.algemeen.trim() || Object.keys(FB.duim).length || Object.keys(FB.opm).length || fbTotaal();
  return `<div class="toolhead"><h1>Feedback op de werkbank</h1><p>Wat vind je prettig en wat minder? Je reacties komen in een openbare lijst op GitHub en worden gebruikt voor de volgende versie.</p></div>
  <div class="cols">
  <div class="stack">
    <section class="panel"><h2>Hoe blij ben je met de werkbank?</h2>
      <div class="fbcijfer" role="radiogroup" aria-label="Cijfer van 1 tot 5">${[1,2,3,4,5].map(n => `<button class="fbster" role="radio" aria-checked="${FB.cijfer === n}" data-act="fbCijfer" data-v="${n}" title="${n} van 5">${n <= FB.cijfer ? '★' : '☆'}</button>`).join('')}</div>
      <label class="lbl" for="fb-alg">Wat wil je nog kwijt? (mag leeg)</label>
      <textarea id="fb-alg" rows="3" maxlength="1200">${esc(FB.algemeen)}</textarea>
    </section>
    <section class="panel"><h2>Wat er gebeurt</h2>
      <ul><li>Je ziet hiernaast precies wat er verstuurd wordt. Er gaat niets weg tot je op een knop klikt.</li>
      <li>Er gaat <strong>geen inhoud van je dossiers of stukken</strong> mee: alleen paginanamen, tellers, je duimpjes en wat je zelf typt.</li>
      <li>De lijst op GitHub is <strong>openbaar</strong>. Zet er geen namen, vertrouwelijke of privacygevoelige informatie in.</li>
      <li>Na het versturen beginnen de tellers opnieuw.</li></ul>
    </section>
    <section class="panel"><h2>Geen GitHub-account? Zo gaat het</h2>
      <ol><li>Controleer hiernaast dat er geen inhoud van stukken in staat.</li>
      <li>Klik op <strong>Verstuur via GitHub</strong>. Er opent een pagina van GitHub.</li>
      <li>Klik daar op <strong>Sign up</strong> en maak een gratis account met je e-mailadres, een wachtwoord en een gebruikersnaam. Vul de code in die je per mail krijgt. Dat duurt ongeveer twee minuten.</li>
      <li>Je komt terug bij het ingevulde formulier. Klik op <strong>Create</strong> (of <strong>Submit new issue</strong>). Klaar.</li></ol>
      <span class="help">Liever geen account? Klik op <strong>Kopieer</strong> en ${FB_MAIL ? `mail de tekst naar <a href="mailto:${esc(FB_MAIL)}?subject=${encodeURIComponent('Feedback Beleidskompas-werkbank')}">${esc(FB_MAIL)}</a>` : 'stuur de tekst naar de beheerder van de werkbank'}.</span>
    </section>
  </div>
  <section class="panel"><h2>Dit wordt verstuurd</h2>
    <pre class="fbvoorbeeld" id="fb-voorbeeld">${esc(fbTekst())}</pre>
    ${heeft ? `<div class="btns">
      ${FB_RELAY ? '<button class="btn primary" data-act="fbRelay">Verstuur (geen account nodig)</button>' : ''}
      <button class="btn${FB_RELAY ? '' : ' primary'}" data-act="fbIssue">Verstuur via GitHub</button>
      <button class="btn" data-act="fbKopieer">Kopieer</button></div>
      <span class="help">${FB_RELAY ? 'Lukt versturen niet, bijvoorbeeld door de beveiliging van je werkplek? Gebruik ‘Kopieer’.' : 'Je hebt een gratis GitHub-account nodig; zie de stappen hiernaast. Of gebruik ‘Kopieer’.'}</span>
      <button class="linkknop" style="align-self:flex-start" data-act="fbWis">Alles wissen zonder te versturen</button>` : '<p class="empty">Nog niets om te versturen.</p>'}
    <div class="bewaard" id="fb-klaar"></div>
  </section></div>`;
}
function fbVoorbeeld(){ const v = $('#fb-voorbeeld'); if (v) v.textContent = fbTekst(); }
function fbKlaar(html){
  FB = Object.assign(fbLeeg(), {verstuurd: new Date().toISOString().slice(0, 10)}); fbBewaar();
  render(); $('#fb-klaar').innerHTML = flags([['good', html]]);
}

Object.assign(ACTIONS, {
  fbDuim(b){ const v = +b.dataset.v; FB.duim[current.id] = FB.duim[current.id] === v ? 0 : v; if (!FB.duim[current.id]) delete FB.duim[current.id]; fbBewaar();
    $$('.fbduim').forEach(x => x.setAttribute('aria-pressed', String(FB.duim[current.id] === +x.dataset.v)));
    if (v === -1 && FB.duim[current.id]) ACTIONS.fbOpmOpen(); else toast('Dank je. Versturen kan via ‘Stuur feedback’.'); },
  fbOpmOpen(){ const o = $('.fbopm'); o.hidden = false; $('#fb-opm').focus(); },
  fbOpmBewaar(){ const t = $('#fb-opm').value.trim(); if (t) FB.opm[current.id] = t; else delete FB.opm[current.id]; fbBewaar(); $('.fbopm').hidden = true; toast('Opmerking bewaard in deze browser'); },
  fbLater(b){ FB.gevraagd = new Date().toISOString().slice(0, 10); fbBewaar(); b.closest('.fbvraag').remove(); },
  fbCijfer(b){ FB.cijfer = +b.dataset.v; fbBewaar(); $$('.fbster').forEach(x => { const n = +x.dataset.v; x.textContent = n <= FB.cijfer ? '★' : '☆'; x.setAttribute('aria-checked', String(n === FB.cijfer)); }); fbVoorbeeld(); },
  fbKopieer(){ copyText(`${fbTitel()}\n\n${fbTekst()}`, 'Feedback gekopieerd'); },
  fbIssue(){
    let url = `https://github.com/${FB_REPO}/issues/new?labels=feedback&title=${encodeURIComponent(fbTitel())}&body=${encodeURIComponent(fbTekst())}`;
    if (url.length > 7500){ copyText(fbTekst(), 'Te lang voor een link: de tekst staat op je klembord. Plak hem in het issue.'); url = `https://github.com/${FB_REPO}/issues/new?labels=feedback&title=${encodeURIComponent(fbTitel())}`; }
    window.open(url, '_blank', 'noopener');
    fbKlaar('GitHub is geopend in een nieuw tabblad. Klik daar op <strong>Create</strong> om te versturen. Dank je!');
  },
  async fbRelay(b){
    b.disabled = true;
    try {
      const r = await fetch(FB_RELAY, {method: 'POST', headers: {'Content-Type': 'text/plain'}, body: JSON.stringify({titel: fbTitel(), tekst: fbTekst()})});
      if (!r.ok) throw new Error(r.status);
      fbKlaar('Verstuurd. Dank je!');
    } catch(e){
      b.disabled = false;
      $('#fb-klaar').innerHTML = flags([['bad', 'Versturen lukte niet, mogelijk door de beveiliging van je werkplek. Gebruik ‘Kopieer’ en stuur de tekst zelf door.']]);
    }
  },
  fbWis(){ armed('fbWis', () => { FB = fbLeeg(); fbBewaar(); render(); toast('Feedback gewist'); }); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'fb-alg'){ FB.algemeen = e.target.value; fbBewaar(); fbVoorbeeld(); }
});
fbLaad(); FB.sessies++; fbBewaar();
