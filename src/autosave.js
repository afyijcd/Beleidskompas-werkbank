/* ---------- automatisch opslaan in de map van het dossier ----------
   Kort na het typen gaat het werkbestand naar de map; na een langere pauze worden ook de Word-documenten bijgewerkt
   die er al staan en die niemand heeft aangepast. Een nieuw Word-document komt er alleen via een knop.
   Lukt iets niet, dan staat dat boven aan de pagina en blijft het werk in de browser staan. */
const AUTO = {snel:3000, word:20000, uiterlijk:30000};
let autoTimer = null, wordTimer = null, autoSinds = 0, autoLoopt = null, wijziging = 0;
let autoProbleem = null; /* {id, soort, tekst} */

function planAuto(){
  if (!canPickFolder() || !S.gemaakt || !doelMap()) return toonStand();
  const nu = Date.now();
  if (!autoTimer) autoSinds = nu;
  /* Wie lang doortypt zonder pauze, krijgt toch elke halve minuut een opslag. */
  clearTimeout(autoTimer); autoTimer = setTimeout(() => { autoTimer = null; autoBewaar(false); }, Math.max(0, Math.min(AUTO.snel, autoSinds + AUTO.uiterlijk - nu)));
  clearTimeout(wordTimer); wordTimer = setTimeout(() => { wordTimer = null; autoBewaar(true); }, AUTO.word);
  toonStand();
}
const stopAuto = () => { clearTimeout(autoTimer); clearTimeout(wordTimer); autoTimer = wordTimer = null; };
function meldProbleem(id, soort, tekst = ''){
  const nieuw = !autoProbleem || autoProbleem.id !== id || autoProbleem.soort !== soort;
  autoProbleem = {id, soort, tekst};
  if (nieuw && S.id === id && soort !== 'toestemming') toast('Automatisch opslaan in de map lukt nu niet. Bovenaan staat wat je kunt doen.', 8000);
}
async function autoBewaar(metWord, d = S){
  while (autoLoopt) await autoLoopt;
  if (schrijft){ if (d === S) planAuto(); return; }
  autoLoopt = autoWerk(metWord, d).catch(e => meldProbleem(d.id, e.name === 'NotFoundError' ? 'weg' : 'fout')).finally(() => { autoLoopt = null; toonStand(); });
  return autoLoopt;
}
async function autoWerk(metWord, d){
  const id = d.id;
  if (!d.mapAchter && !(metWord && d.wordAchter)) return;
  const map = DOSSIERMAPPEN[id] || (d === S ? doelMap() : null);
  if (!map) return;
  if (!await toegang(false, map)) return meldProbleem(id, 'toestemming');
  const had = !!DOSSIERMAPPEN[id];
  const dir = d === S ? await zoekDossierMap() : map;
  if (!dir){ if (had) meldProbleem(id, 'weg'); return; }
  /* Staat er iets dat deze browser niet kent, dan stopt de werkbank en kiest de gebruiker. */
  const oud = await leesWerkbestand(dir);
  if (oud && oud.verplaatst) return meldProbleem(id, 'verplaatst', oud.verplaatst);
  if (oud && ((oud.bewaard && oud.bewaard !== d.bewaard) || (oud.id && oud.id !== id))) return meldProbleem(id, 'anders', oud.bewaard || '');
  const bij = metWord && d === S ? await werkWordBij(dir, d) : 0;
  if (!d.mapAchter && !bij){ if (d === S){ d.wordAchter = false; schrijfLokaal(); } return; }
  const nr = wijziging, nu = new Date().toISOString();
  await schrijfBestand(dir, 'werkbestand.json', werkbestandTekst({...d, id, bewaard:nu}));
  if (autoProbleem && autoProbleem.id === id) autoProbleem = null;
  if (d === S && d.id === id){
    d.bewaard = nu;
    if (nr === wijziging){ d.mapAchter = d.dirty = false; if (metWord) d.wordAchter = false; }
    schrijfLokaal();
  } else {
    /* Er is intussen een ander dossier geopend: werk de kopie in deze browser bij. */
    if (S.id === id) S.bewaard = nu;
    const lijst = loadArch(), a = lijst.find(x => x.id === id);
    if (a){ a.bewaard = nu; a.geschreven = d.geschreven; if (nr === wijziging) a.mapAchter = a.dirty = false; saveArch(lijst); }
  }
}
const werkbestandTekst = d => { const {mapAchter, wordAchter, ...rest} = d; return JSON.stringify({...rest, dirty:false}, null, 1); };

/* Alleen documenten die er al staan, die de werkbank zelf zo heeft neergezet en die niet open zijn in Word. */
async function werkWordBij(dir, d){
  const eigen = d.geschreven || {};
  if (!Object.keys(eigen).some(k => k.endsWith('.docx') && !k.startsWith(BRONMAP))) return 0;
  await laadBestanden();
  if (S !== d) return 0;
  let aantal = 0;
  for (const [pad, bytes] of folderFiles()){
    if (!pad.endsWith('.docx') || pad.startsWith(BRONMAP) || PRODUCTPADEN.includes(pad)) continue; /* een versie van een eindproduct blijft zoals ze is */
    const nu = vingerafdruk(bytes), delen = pad.split('/'), vol = delen.pop(), stam = vol.slice(0, -5);
    for (let n = 1; n <= 30; n++){
      const naam = (n > 1 ? `${stam} ${n}` : stam) + '.docx', sleutel = [...delen, naam].join('/');
      if (!eigen[sleutel]) continue;
      if (eigen[sleutel] === nu) break;
      try {
        const m = delen.length ? await dir.getDirectoryHandle(delen.join('/')) : dir;
        const oud = await leesBestand(m, naam);
        if (!oud || vingerafdruk(oud) !== eigen[sleutel]) continue;
        if (await openInWord(m, naam)) break;
        await schrijfBestand(m, naam, bytes); eigen[sleutel] = nu; aantal++;
      } catch(e){ if (e.name !== 'NotFoundError' && e.name !== 'NoModificationAllowedError') throw e; }
      break;
    }
  }
  return aantal;
}
/* Word zet naast een geopend bestand een verborgen bestand: ~$ en de naam, bij lange namen zonder de eerste twee tekens. */
async function openInWord(map, naam){
  for await (const k of map.keys()) if (k.startsWith('~$') && naam.endsWith(k.slice(2)) && naam.length - k.length <= 0) return true;
  return false;
}

/* ---------- zichtbaar: is het opgeslagen, en wanneer ---------- */
const tijdTekst = s => { const t = new Date(s), nu = new Date(); return (t.toDateString() === nu.toDateString() ? '' : t.toLocaleDateString('nl-NL', {day:'numeric', month:'long'}) + ' ') + 'om ' + t.toLocaleTimeString('nl-NL', {hour:'2-digit', minute:'2-digit'}); };
function standHTML(){
  if (!canPickFolder() || !S.gemaakt || PORTAAL.includes(current.id)) return '';
  const knop = (act, t) => `<button class="btn small" data-act="${act}">${t}</button>`;
  const plek = `<strong>${esc([S.plek, S.map].filter(Boolean).join(' › '))}</strong>`;
  const p = autoProbleem && autoProbleem.id === S.id ? autoProbleem : null;
  const mis = (tekst, knoppen) => `<div class="stand mis"><span>${tekst}</span>${knoppen}</div>`;
  if (p && p.soort === 'toestemming') return mis('Je laatste wijzigingen staan nog niet in de map. De browser vraagt na een herstart opnieuw om toestemming.', knop('bewaarNu', 'Geef toegang en sla op'));
  if (p && p.soort === 'anders') return mis(`In de map staat een andere versie van dit dossier${p.tekst ? ', bewaard ' + tijdTekst(p.tekst) : ''}. Automatisch opslaan wacht tot je kiest.`, knop('bewaarNu', 'Bewaar mijn versie, de andere blijft ernaast staan') + '<a href="#openen">Bekijk de versie in de map</a>');
  if (p && p.soort === 'verplaatst') return mis(`Dit dossier is verplaatst naar <strong>${esc(p.tekst)}</strong>. In de oude map wordt niets meer opgeslagen.`, '<a href="#openen">Open het vanuit de nieuwe map</a>');
  if (p && p.soort === 'weg') return mis('De map van dit dossier is niet te vinden. Je wijzigingen worden nu niet in een map opgeslagen.', knop('kiesDossierMap', 'Kies een map'));
  if (p) return mis('Opslaan in de map lukte niet. Bij je volgende wijziging probeert de werkbank het opnieuw.', knop('bewaarNu', 'Probeer opnieuw'));
  const inMapje = DOSSIERMAPPEN[S.id] || (doelMap() && S.map && S.plek === doelMap().name);
  if (!inMapje) return S.voorbeeld || current.id === 'kompas' ? '' : `<div class="stand"><span>Dit dossier staat nog niet in een map.</span>${doelMap() ? knop('bewaarNu', `Sla op in ${esc(doelMap().name)}`) : knop('kiesDossierMap', 'Kies een map')}</div>`;
  if (S.mapAchter) return `<div class="stand"><span>Wijzigingen worden zo opgeslagen in ${plek}…</span></div>`;
  return S.bewaard ? `<div class="stand goed"><span>✓ Automatisch opgeslagen in ${docLink('', [S.plek, S.map].filter(Boolean).join(' › '))} ${tijdTekst(S.bewaard)}</span></div>` : '';
}
let standNu = null;
function toonStand(){
  const el = $('#stand'), html = standHTML();
  if (el && html !== standNu){ el.innerHTML = html; standNu = html; }
}

Object.assign(ACTIONS, {
  async bewaarNu(){ if (schrijft) return toast('Nog bezig met opslaan.'); if (await inDeMap(async () => {})){ planAuto(); toonStand(); if (current.id === 'kompas') herteken(); } },
  /* Vanuit deze klik mag de werkbank om toestemming vragen; daarna gaat opslaan vanzelf. */
  async verder(){ await toegang(true); go('#kompas'); if (S.mapAchter) planAuto(); }
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && S.mapAchter && doelMap()) autoBewaar(true); });
