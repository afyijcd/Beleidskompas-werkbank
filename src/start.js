/* ---------- de eigen map "beleidskompas" ----------
   Alleen in het losse bestand in Edge of Chrome mag de werkbank zelf in een map schrijven.
   Dan staat een Word-bestand er meteen, zonder downloadstap. */
const MAPSLEUTEL = 'map:beleidskompas';
let schrijft = false;

async function laadMap(){
  try {
    for (const k of await dbDo('readonly', s => s.getAllKeys())){
      if (k !== MAPSLEUTEL && !String(k).startsWith('plek:')) continue;
      const h = await dbDo('readonly', s => s.get(k));
      if (k === MAPSLEUTEL) MAP = h; else DOSSIERMAPPEN[String(k).slice(5)] = h;
    }
  } catch(e) { /* dan kies je de map opnieuw */ }
  return !!(MAP || Object.keys(DOSSIERMAPPEN).length);
}
const onthoud = async (sleutel, h) => { try { await dbDo('readwrite', s => s.put(h, sleutel)); } catch(e) { /* geldt dan tot je de pagina sluit */ } };
function vergeetDossierMap(id){ delete DOSSIERMAPPEN[id]; dbDo('readwrite', s => s.delete('plek:' + id)).catch(() => {}); }
/* Opnieuw tekenen zonder wat al is getypt in het formulier voor een nieuw dossier kwijt te raken. */
function herteken(){
  const getypt = $$('#main [id^="new-"]').map(el => [el.id, el.value]);
  render();
  getypt.forEach(([id, v]) => { const el = $('#' + id); if (el) el.value = v; });
}
async function vergeetMap(){ MAP = null; try { await dbDo('readwrite', s => s.delete(MAPSLEUTEL)); } catch(e) {} }

/* Opent de verkenner. null = afgebroken, false = mag niet op deze werkplek. */
async function kiesMap(){
  try { return await window.showDirectoryPicker({mode:'readwrite', id:'beleidskompas', startIn:'documents'}); }
  catch(e){ return e.name === 'AbortError' ? null : false; }
}
/* Maakt de map van het huidige dossier met alle stappen erin. Kiest iemand een lege map met dezelfde naam, dan is dat de map. */
async function zetDossierOpSchijf(gekozen){
  try {
    const basis = veilig(S.d.naam || 'Dossier');
    let dir = gekozen;
    if (gekozen.name.toLowerCase() !== basis.toLowerCase() || await leesWerkbestand(gekozen)){
      const bezet = new Set(); for await (const k of gekozen.keys()) bezet.add(k.toLowerCase());
      let naam = basis; for (let n = 2; bezet.has(naam.toLowerCase()); n++) naam = `${basis} ${n}`;
      dir = await gekozen.getDirectoryHandle(naam, {create:true});
      MAP = gekozen; await onthoud(MAPSLEUTEL, gekozen);
    }
    S.plek = dir === gekozen ? '' : gekozen.name; S.map = dir.name;
    for (const [map] of MAPPEN) if (map) await dir.getDirectoryHandle(map, {create:true});
    await zetWerkbestand(dir);
    DOSSIERMAPPEN[S.id] = dir; await onthoud('plek:' + S.id, dir);
    persist(true);
    return true;
  } catch(e){ toast('In deze map kan de werkbank niet schrijven. Kies een andere map.', 8000); return false; }
}
/* vraag = true mag alleen vanuit een klik */
async function toegang(vraag, map = doelMap()){
  if (!map) return false;
  if (!map.queryPermission) return true;
  const o = {mode:'readwrite'};
  try {
    if (await map.queryPermission(o) === 'granted') return true;
    return !!vraag && await map.requestPermission(o) === 'granted';
  } catch(e) { return false; }
}

const vingerafdruk = bytes => crc32(bytes) + ':' + bytes.length;
async function onderMap(map, pad){
  let dir = map;
  for (const deel of pad.split('/').filter(Boolean)) dir = await dir.getDirectoryHandle(deel, {create:true});
  return dir;
}
async function leesBestand(dir, naam){
  try { return new Uint8Array(await (await (await dir.getFileHandle(naam)).getFile()).arrayBuffer()); }
  catch(e){ if (e.name === 'NotFoundError') return null; throw e; }
}
async function schrijfBestand(dir, naam, data){
  const w = await (await dir.getFileHandle(naam, {create:true})).createWritable();
  await w.write(data); await w.close();
}
async function leesWerkbestand(dir){
  try {
    const bytes = await leesBestand(dir, 'werkbestand.json');
    const o = bytes && JSON.parse(new TextDecoder().decode(bytes));
    return o && o.v === 1 && o.d && o.t ? o : null;
  } catch(e) { return null; }
}

/* De map van het huidige dossier: dezelfde als vorige keer, ook als iemand hem hernoemd heeft. */
async function dossierMapje(){
  const eigen = DOSSIERMAPPEN[S.id];
  if (eigen){
    try { await eigen.keys().next(); return eigen; }
    catch(e){ if (e.name !== 'NotFoundError') throw e; vergeetDossierMap(S.id); }
  }
  if (!MAP) throw new DOMException('geen map', 'NotFoundError');
  S.plek = MAP.name;
  const probeer = async naam => { try { return await MAP.getDirectoryHandle(naam); } catch(e) { if (e.name === 'NotFoundError' || e.name === 'TypeMismatchError') return null; throw e; } };
  if (S.map){ const dir = await probeer(S.map), wb = dir && await leesWerkbestand(dir); if (wb && wb.id === S.id) return dir; }
  for await (const [naam, h] of MAP.entries()){
    if (h.kind !== 'directory') continue;
    const wb = await leesWerkbestand(h);
    if (wb && wb.id === S.id){ S.map = naam; return h; }
  }
  const basis = veilig(S.d.naam || 'Dossier'), bezet = new Set();
  for await (const k of MAP.keys()) bezet.add(k.toLowerCase());
  let naam = basis; for (let n = 2; bezet.has(naam.toLowerCase()); n++) naam = `${basis} ${n}`;
  S.map = naam;
  return MAP.getDirectoryHandle(naam, {create:true});
}

/* Overschrijf alleen wat de werkbank zelf zo heeft neergezet. Is het in Word aangepast, dan komt de nieuwe versie ernaast. */
async function zetBestand(root, pad, bytes){
  const delen = pad.split('/'), vol = delen.pop(), punt = vol.lastIndexOf('.');
  const stam = punt > 0 ? vol.slice(0, punt) : vol, ext = punt > 0 ? vol.slice(punt) : '';
  const dir = await onderMap(root, delen.join('/'));
  S.geschreven = S.geschreven || {};
  for (let n = 1; n <= 30; n++){
    const naam = (n > 1 ? `${stam} ${n}` : stam) + ext, sleutel = [...delen, naam].join('/');
    const oud = await leesBestand(dir, naam), nu = vingerafdruk(bytes);
    if (oud && vingerafdruk(oud) !== nu && vingerafdruk(oud) !== S.geschreven[sleutel]) continue;
    try { await schrijfBestand(dir, naam, bytes); }
    catch(e){ if (e.name === 'NoModificationAllowedError') continue; throw e; } /* open in Word */
    S.geschreven[sleutel] = nu;
    return sleutel;
  }
  throw new Error('geen vrije naam');
}
/* Heeft iemand anders het werkbestand in de map bijgewerkt, dan blijft die versie ernaast staan. */
async function zetWerkbestand(dir){
  const oud = await leesWerkbestand(dir);
  if (oud && oud.bewaard && oud.bewaard !== S.bewaard) await schrijfBestand(dir, `werkbestand (vorige ${oud.bewaard.slice(0, 19).replace(/[T:]/g, '-')}).json`, JSON.stringify(oud, null, 1));
  S.bewaard = new Date().toISOString();
  await schrijfBestand(dir, 'werkbestand.json', JSON.stringify({...S, dirty:false}, null, 1));
}

/* Waar hoort het document van dit hulpmiddel? */
function plekVan(id){
  const bron = id === 'bron' ? 'f:' + get('t.bron.format') : id === 'formulier' ? 'f:' + (get('t.formulier.variant') === 'ic' ? 'consultatie' : 'werk') : id;
  for (const [map, items] of MAPPEN) for (const [naam, src] of items) if (src === bron) return map ? `${map}/${naam}.docx` : `00 ${naam}.docx`;
  return veilig(TOOLS[id].titel) + '.docx';
}
const padTekst = pad => [S.plek, S.map, ...pad.split('/')].filter(Boolean).join(' › ');
function meldBewaard(html, cls = 'good'){ $$('#main .bewaard').forEach(el => el.innerHTML = flags([[cls, html]])); }

/* Eén plek voor alles wat naar de map gaat; geeft true als het gelukt is. */
async function inDeMap(werk){
  if (schrijft) return false;
  schrijft = true;
  try {
    if (!await toegang(true)){ toast('Zonder toegang tot de map kan de werkbank er niet in schrijven.', 8000); return false; }
    const dir = await dossierMapje();
    await werk(dir);
    await zetWerkbestand(dir);
    persist(true);
    return true;
  } catch(e){
    if (e.name === 'NotFoundError'){ vergeetDossierMap(S.id); await vergeetMap(); S.map = S.plek = ''; render(); toast('De map van dit dossier is niet meer te vinden. Kies opnieuw waar het moet komen.', 8000); }
    else toast('Schrijven naar de map lukte niet. Gebruik Download.', 8000);
    return false;
  } finally { schrijft = false; }
}

/* ---------- Download Word ---------- */
/* Gemeten: het Word-bestand maken kost in de browser enkele milliseconden. Duurt het daarna lang, dan houdt de browser
   of de werkplek de download vast voor een controle (SmartScreen, virusscanner, downloadbeleid). Dat ligt buiten de pagina,
   dus de werkbank zegt eerlijk hoe snel zij klaar was en wijst de snelle wegen. */
async function wordKnop(){
  const begin = performance.now();
  const id = current.id, bytes = docxBytes(toolDoc(id), inMap() ? (plekVan(id).includes('/') ? '../' : '') : undefined), naam = `${slug()}-${id}.docx`;
  const blob = () => new Blob([bytes], {type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  if (!inMap()){
    const ok = await saveFile(naam, blob());
    if (ok && !(window.claude && window.claude.use)){
      const ms = Math.max(1, Math.round(performance.now() - begin));
      meldBewaard(`Word-bestand klaargezet in ${ms} ms: <strong>${esc(naam)}</strong><br>Staat het niet binnen een paar seconden in je downloads (Ctrl+J), dan controleert je browser of computer het bestand. Dat wachten zit buiten de werkbank. ${canPickFolder() ? '<button class="linkknop" data-act="kiesDossierMap">Kies een map voor dit dossier</button> of gebruik' : 'Gebruik dan'} Kopieer voor Word: dat gaat altijd meteen.`, 'good');
    }
    return ok;
  }
  if (schrijft) return toast('Nog bezig met het vorige bestand.');
  meldBewaard('Bezig met opslaan…', '');
  let pad;
  await inDeMap(async dir => {
    /* De klok loopt alleen tijdens het schrijven, niet tijdens de toestemmingsvraag. */
    const begin = performance.now();
    pad = await zetBestand(dir, plekVan(id), bytes);
    const sec = (performance.now() - begin) / 1000, traag = sec > 5;
    meldBewaard(`Opgeslagen (${sec < 0.1 ? 'minder dan 0,1' : sec.toLocaleString('nl-NL', {maximumFractionDigits:1})} sec): <strong>${esc(padTekst(pad))}</strong>${traag ? '<br>Zo lang wachten komt waarschijnlijk doordat je computer elk nieuw bestand controleert. Kopieer voor Word gaat daar niet doorheen.' : ''}`, traag ? '' : 'good');
    toast('Opgeslagen in je map');
  });
  if (!pad) meldBewaard('Niet in de map opgeslagen. <button class="btn small" data-act="toch">Download in plaats daarvan</button>', 'bad');
}

/* ---------- startpagina ---------- */
const mapPaneel = () => `<section class="panel"><h2>Tip: een eigen map “beleidskompas”</h2>
  <p>Maak in je eigen omgeving, bijvoorbeeld in Documenten, een map met de naam <strong>beleidskompas</strong>. Zet daar al je dossiers in.</p>
  <span class="help">${canPickFolder() ? 'Bij een nieuw dossier opent de verkenner: kies dan die map, of maak hem daar aan.' : 'Bewaar je downloads in die map. De verkenner openen en direct opslaan kan met het losse HTML-bestand in Edge of Chrome.'}</span></section>`;
const privePaneel = () => `<section class="panel"><h2>Je stukken blijven in jouw omgeving</h2>
  <p>De werkbank verstuurt niets van je stukken. Wat je invult en toevoegt, staat in deze browser en in de mappen die je zelf kiest.</p>
  <p>Alleen wat je zelf in een AI-tool plakt of uploadt, verlaat je omgeving.</p>
  ${window.claude && window.claude.use ? '<span class="help">Je gebruikt nu de versie binnen Claude. Gebruik voor echte stukken het losse HTML-bestand op je eigen werkplek.</span>' : ''}</section>`;

function renderStart(){
  const verder = !untouched() ? `<p class="verder">Je was bezig met <strong>${esc(S.d.naam || 'zonder naam')}</strong>. <a class="btn" href="#kompas">Ga verder</a></p>` : '';
  return `<div class="toolhead"><h1>Waar wil je aan werken?</h1><p>Je loopt de vragen van het Beleidskompas door en houdt per traject één dossier bij.</p></div>
  <div class="keuzes">
    <a class="keuze nieuw" href="#nieuw"><strong>Begin een nieuw dossier</strong><span>Voor een nieuw vraagstuk</span></a>
    <button class="keuze" data-act="naarOpenen"><strong>Open bestaand dossier</strong><span>Verder met eerder werk</span></button>
  </div>
  ${verder}
  <div class="cols even">${privePaneel()}${mapPaneel()}</div>
  <p><button class="linkknop" data-act="example">Eerst rondkijken in een verzonnen voorbeelddossier</button></p>`;
}

/* ---------- open bestaand dossier ---------- */
function renderOpenen(){
  const eigen = untouched() ? [] : [S], arch = loadArch();
  const rij = (a, nu) => `<div class="item"><div class="itemhead"><strong>${esc(a.d.naam || 'zonder naam')}</strong><div class="btns">${nu ? '<a class="btn small primary" href="#kompas">Ga verder</a>' : `<button class="btn small primary" data-act="openArch" data-id="${esc(a.id)}">Open</button><button class="btn small" data-act="delArch" data-id="${esc(a.id)}">Verwijder</button>`}</div></div></div>`;
  return `<div class="toolhead"><h1>Open bestaand dossier</h1><p>Je stukken blijven in je eigen omgeving; openen verstuurt niets.</p></div>
  <div class="cols even"><div class="stack">
    ${canPickFolder() ? '<section class="panel"><h2>Uit een map op je computer</h2><div id="uit-map" class="stack"></div></section>' : ''}
    <section class="panel"><h2>Uit een werkbestand</h2><span class="help">Ga naar je map beleidskompas, open de map van het dossier en kies <strong>werkbestand.json</strong>.</span><div class="btns"><label class="btn${canPickFolder() ? '' : ' primary'}" for="file-open" tabindex="0" role="button" id="lbl-open">Kies werkbestand.json</label></div></section>
  </div>
  <section class="panel"><h2>In deze browser</h2>${eigen.map(a => rij(a, true)).join('')}${arch.map(a => rij(a)).join('') || (eigen.length ? '' : '<span class="help">Hier staat nog niets.</span>')}</section></div>`;
}
let uitMap = [];
async function toonMap(){
  const vak = () => current.id === 'openen' && $('#uit-map');
  if (!vak()) return;
  if (!MAP){ vak().innerHTML = '<div class="btns"><button class="btn primary" data-act="kiesBestaand">Kies de map in de verkenner</button></div><span class="help">Kies de map van het dossier, of je map beleidskompas om alle dossiers te zien.</span>'; return; }
  if (!await toegang(false, MAP)){ if (vak()) vak().innerHTML = '<div class="btns"><button class="btn primary" data-act="mapToegang">Toon de dossiers in de map</button></div><span class="help">De browser vraagt even om toestemming.</span>'; return; }
  try {
    const lijst = [];
    for await (const [map, h] of MAP.entries()){ if (h.kind !== 'directory') continue; const wb = await leesWerkbestand(h); if (wb) lijst.push({map, wb, h}); }
    uitMap = lijst.sort((a, b) => String(b.wb.bewaard || '').localeCompare(String(a.wb.bewaard || '')));
  } catch(e){ if (vak()) vak().innerHTML = '<span class="help">De map is niet te lezen.</span><div class="btns"><button class="btn" data-act="kiesBestaand">Kies de map opnieuw</button></div>'; return; }
  if (!vak()) return;
  const wanneer = s => s ? 'bewaard ' + new Date(s).toLocaleString('nl-NL', {day:'numeric', month:'long', hour:'2-digit', minute:'2-digit'}) : '';
  vak().innerHTML = `<span class="help">Map <strong>${esc(MAP.name)}</strong></span>` + (uitMap.map((x, i) => `<div class="item"><div class="itemhead"><span><strong>${esc(x.wb.d.naam || x.map)}</strong><br><span class="help">map ${esc(x.map)}${x.wb.bewaard ? ' · ' + wanneer(x.wb.bewaard) : ''}</span></span><button class="btn small primary" data-act="openUitMap" data-i="${i}">Open</button></div></div>`).join('')
    || '<span class="help">Nog geen dossiers in deze map. Een zip die je hierheen kopieert, pak je eerst uit.</span>') + '<div class="btns"><button class="btn small" data-act="kiesBestaand">Kies een andere map</button></div>';
}
/* De versie in de map en die in de browser kunnen uiteenlopen; er gaat nooit een van beide verloren. */
function openUitMap(i){
  const gevonden = uitMap[i]; if (!gevonden) return;
  const wb = JSON.parse(JSON.stringify(gevonden.wb)); wb.map = gevonden.map; wb.dirty = false; wb.id = wb.id || newId();
  wb.plek = gevonden.plek ?? (MAP ? MAP.name : '');
  if (gevonden.h){ DOSSIERMAPPEN[wb.id] = gevonden.h; onthoud('plek:' + wb.id, gevonden.h); }
  const klaar = bericht => { S.map = gevonden.map; S.plek = wb.plek; persist(!S.dirty); go('#kompas'); toast(bericht || 'Dossier geopend', bericht ? 9000 : undefined); };
  const huidig = !untouched() && S.id === wb.id ? S : null;
  const lokaal = huidig || loadArch().find(x => x.id === wb.id);
  if (!lokaal) return switchTo(wb, false, () => klaar());
  if (lokaal.bewaard === wb.bewaard){
    if (huidig) return klaar();
    return switchTo(lokaal, true, () => klaar());
  }
  const bericht = lokaal.dirty ? 'De versie uit de map is geopend. Je wijzigingen in deze browser staan als kopie bij “In deze browser”.' : '';
  const kopie = lokaal.dirty ? {...JSON.parse(JSON.stringify(lokaal)), id:newId(), map:'', bewaard:'', d:{...lokaal.d, naam:(lokaal.d.naam || 'zonder naam') + ' (kopie)'}} : null;
  const rest = loadArch().filter(x => x.id !== wb.id);
  saveArch(kopie ? [kopie, ...rest] : rest);
  if (huidig){ S = wb; lastSaved = ''; persist(true); return klaar(bericht); }
  switchTo(wb, false, () => klaar(bericht));
}

Object.assign(ACTIONS, {
  docx(){ wordKnop(); },
  toch(){ saveFile(`${slug()}-${current.id}.docx`, makeDocx(toolDoc(current.id))); },
  async kiesDossierMap(){
    const plek = await kiesMap();
    if (plek === false) return toast('Je werkplek laat geen map kiezen. Gebruik Download.', 8000);
    if (plek && await zetDossierOpSchijf(plek)){ herteken(); toast('Mappen aangemaakt'); }
  },
  /* Kies je de map van een dossier, dan gaat die open; anders zie je de dossiers erin. */
  async kiesBestaand(){
    const gekozen = await kiesMap();
    if (gekozen === false) return toast('Je werkplek laat geen map kiezen. Kies hieronder het werkbestand.', 8000);
    if (!gekozen) return;
    const wb = await leesWerkbestand(gekozen);
    if (wb){ uitMap = [{map:gekozen.name, wb, h:gekozen, plek:''}]; return openUitMap(0); }
    MAP = gekozen; await onthoud(MAPSLEUTEL, gekozen); toonMap();
  },
  naarOpenen(){ const vraag = canPickFolder() && MAP ? toegang(true, MAP) : Promise.resolve(false); go('#openen'); vraag.then(ok => ok && toonMap()); },
  async mapToegang(){ if (await toegang(true, MAP)) toonMap(); },
  openUitMap(b){ openUitMap(+b.dataset.i); }
});
