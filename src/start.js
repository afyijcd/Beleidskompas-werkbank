/* ---------- de eigen map "beleidskompas" ----------
   Alleen in het losse bestand in Edge of Chrome mag de werkbank zelf in een map schrijven.
   Dan staat een Word-bestand er meteen, zonder downloadstap. */
const MAPSLEUTEL = 'map:beleidskompas';
let schrijft = false;

async function laadMap(){
  try {
    for (const k of await dbDo('readonly', s => s.getAllKeys())){
      const soort = String(k).split(':')[0];
      if (k !== MAPSLEUTEL && soort !== 'plek' && soort !== 'ouder') continue;
      const h = await dbDo('readonly', s => s.get(k));
      if (k === MAPSLEUTEL) MAP = h; else (soort === 'plek' ? DOSSIERMAPPEN : OUDERMAPPEN)[String(k).slice(soort.length + 1)] = h;
    }
  } catch(e) { /* dan kies je de map opnieuw */ }
  return !!(MAP || Object.keys(DOSSIERMAPPEN).length);
}
const onthoud = async (sleutel, h) => { try { await dbDo('readwrite', s => s.put(h, sleutel)); } catch(e) { /* geldt dan tot je de pagina sluit */ } };
function vergeetDossierMap(id){
  delete DOSSIERMAPPEN[id]; delete OUDERMAPPEN[id];
  ['plek:', 'ouder:'].forEach(k => dbDo('readwrite', s => s.delete(k + id)).catch(() => {}));
}
async function koppelDossierMap(id, dir){ DOSSIERMAPPEN[id] = dir; await onthoud('plek:' + id, dir); }
const zelfdeMap = async (a, b) => { try { return a === b || await a.isSameEntry(b); } catch(e) { return false; } };
/* De vaste map voor nieuwe dossiers. Dossiers die al in de vorige map staan, blijven daaraan gekoppeld. */
async function zetVasteMap(map){
  if (MAP && !await zelfdeMap(MAP, map))
    for (const a of [S, ...loadArch()])
      if (a.id && a.map && a.plek === MAP.name && !DOSSIERMAPPEN[a.id] && !OUDERMAPPEN[a.id]){ OUDERMAPPEN[a.id] = MAP; await onthoud('ouder:' + a.id, MAP); }
  if (!MAP || !await zelfdeMap(MAP, map)) vergeetPad(map.name);
  MAP = map; await onthoud(MAPSLEUTEL, map); await raadPad();
}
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
/* Een nieuwe map met een vrije naam: wat er al staat, blijft ongemoeid. */
async function nieuweMapIn(ouder, basis){
  const bezet = new Set(); for await (const k of ouder.keys()) bezet.add(k.toLowerCase());
  let naam = basis; for (let n = 2; bezet.has(naam.toLowerCase()); n++) naam = `${basis} ${n}`;
  return ouder.getDirectoryHandle(naam, {create:true});
}
/* Maakt de map van het huidige dossier met alle stappen erin. Kiest iemand een lege map met dezelfde naam, dan is dat de map. */
async function zetDossierOpSchijf(gekozen, altijdEronder = false){
  try {
    const basis = veilig(S.d.naam || 'Dossier');
    let dir = gekozen;
    if (altijdEronder || gekozen.name.toLowerCase() !== basis.toLowerCase() || await leesWerkbestand(gekozen)){
      dir = await nieuweMapIn(gekozen, basis);
      if (!MAP) await zetVasteMap(gekozen);
    }
    S.plek = dir === gekozen ? '' : gekozen.name; S.map = dir.name;
    for (const [map] of MAPPEN) if (map) await dir.getDirectoryHandle(map, {create:true});
    await zetWerkbestand(dir);
    await koppelDossierMap(S.id, dir);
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

/* De map van het huidige dossier: dezelfde als vorige keer, ook als iemand hem hernoemd heeft. null = er is er nog geen. */
async function zoekDossierMap(){
  const eigen = DOSSIERMAPPEN[S.id];
  if (eigen){
    try { await eigen.keys().next(); return eigen; }
    catch(e){ if (e.name !== 'NotFoundError') throw e; vergeetDossierMap(S.id); }
  }
  const ouder = OUDERMAPPEN[S.id] || MAP;
  if (!ouder) return null;
  const gevonden = async (naam, dir) => { S.map = naam; S.plek = ouder.name; await koppelDossierMap(S.id, dir); return dir; };
  const isDitDossier = wb => wb && wb.id === S.id && !wb.verplaatst;
  const probeer = async naam => { try { return await ouder.getDirectoryHandle(naam); } catch(e) { if (e.name === 'NotFoundError' || e.name === 'TypeMismatchError') return null; throw e; } };
  if (S.map){ const dir = await probeer(S.map); if (dir && isDitDossier(await leesWerkbestand(dir))) return gevonden(S.map, dir); }
  for await (const [naam, h] of ouder.entries()){
    if (h.kind !== 'directory') continue;
    if (isDitDossier(await leesWerkbestand(h))) return gevonden(naam, h);
  }
  return null;
}
async function dossierMapje(){
  const bestaand = await zoekDossierMap();
  if (bestaand) return bestaand;
  const ouder = OUDERMAPPEN[S.id] || MAP;
  if (!ouder) throw new DOMException('geen map', 'NotFoundError');
  const dir = await nieuweMapIn(ouder, veilig(S.d.naam || 'Dossier'));
  S.map = dir.name; S.plek = ouder.name;
  await koppelDossierMap(S.id, dir);
  return dir;
}

/* ---------- een dossier naar een andere map ----------
   Eerst alles kopiëren, dan pas omschakelen. De oude map blijft staan; de werkbank gooit nooit iets weg. */
let verhuisd = null;
async function kopieerMap(van, naar, tel){
  for await (const [naam, h] of van.entries()){
    if (naam.startsWith('~$')) continue; /* tijdelijk bestand van Word */
    if (h.kind === 'directory') await kopieerMap(h, await naar.getDirectoryHandle(naam, {create:true}), tel);
    else { await schrijfBestand(naar, naam, await h.getFile()); toast(`Bezig met kopiëren: ${++tel.n} bestanden`, 600000); }
  }
}
async function verhuisDossier(oud, gekozen){
  /* Staat het er al, of ligt de gekozen map in de dossiermap zelf? */
  if (await oud.resolve(gekozen)) return toast('Dit is de map van dit dossier zelf. Kies de map waar het dossier in moet komen.', 8000);
  const pad = await gekozen.resolve(oud);
  if (pad && pad.length === 1) return toast(`Dit dossier staat al in de map ${gekozen.name}.`, 6000);
  const dossier = S, vorige = {map:S.map, plek:S.plek, bewaard:S.bewaard}, tel = {n:0};
  const oudPad = [S.plek, oud.name].filter(Boolean).join(' › ');
  let dir = null;
  schrijft = true;
  try {
    while (autoLoopt) await autoLoopt;
    vorige.bewaard = S.bewaard;
    dir = await nieuweMapIn(gekozen, veilig(S.d.naam || 'Dossier'));
    await kopieerMap(oud, dir, tel);
    if (S !== dossier) throw new Error('ander dossier geopend');
    S.map = dir.name; S.plek = gekozen.name;
    if (!MAP || !await zelfdeMap(MAP, gekozen)) vergeetPad(S.plek);
    vergeetPad([S.plek, S.map].join('/'));
    await zetWerkbestand(dir);
  } catch(e){
    Object.assign(dossier, vorige);
    toast(`Overzetten is niet gelukt. Je dossier staat nog op de oude plek${dir ? `; in ${gekozen.name} › ${dir.name} staat een onvolledige kopie die weg mag` : ''}. Sluit Word en probeer het opnieuw, of kies een andere map.`, 15000);
    return;
  } finally { schrijft = false; }
  await koppelDossierMap(S.id, dir);
  persist(true);
  /* Zo ziet de werkbank later dat de oude map een kopie is en schrijft ze er niet meer in. */
  try {
    const wb = await leesWerkbestand(oud);
    if (wb) await schrijfBestand(oud, 'werkbestand.json', JSON.stringify({...wb, verplaatst:`${gekozen.name} › ${dir.name}`}, null, 1));
  } catch(e) { /* dan zonder merkteken */ }
  verhuisd = {id:S.id, oud:oudPad};
  herteken(); toast(`Dit dossier staat nu in ${gekozen.name} › ${dir.name}`, 8000);
}
/* Een oude kopie wordt bij openen een eigen dossier, zodat ze de nieuwe versie niet kan verdringen. */
function losVanVerplaatst(wb){ if (wb.verplaatst){ delete wb.verplaatst; wb.id = newId(); } return wb; }

/* Waar staat dit dossier, met de knop om dat te veranderen. */
function dossierMapRegel(){
  if (!canPickFolder()) return '';
  const knop = t => `<button class="btn small" data-act="kiesDossierMap">${t}</button>`;
  const ouder = OUDERMAPPEN[S.id] || MAP;
  const staat = DOSSIERMAPPEN[S.id] || (ouder && S.map && S.plek === ouder.name);
  const regel = staat ? `<span>Map van dit dossier: <strong>${esc([S.plek, S.map].filter(Boolean).join(' › '))}</strong></span>${knop('Verander map')}`
    : ouder ? `<span>Dit dossier staat nog alleen in deze browser. Bij opslaan komt het in de map <strong>${esc(ouder.name)}</strong>.</span>${knop('Kies een andere map')}`
    : `<span>Dit dossier staat nu alleen in deze browser.</span>${knop('Kies een map')}`;
  return `<div class="mapregel">${regel}</div>` + (verhuisd && verhuisd.id === S.id ? flags([['good', `Alles is overgezet. De oude map <strong>${esc(verhuisd.oud)}</strong> staat er nog, maar wordt niet meer bijgewerkt. Kijk of de nieuwe map klopt; daarna kun je de oude zelf weggooien in de verkenner.`]]) : '');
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
/* Een eindproduct krijgt altijd een eigen bestand: wat er staat, blijft staan. */
async function zetVersie(root, pad, bytes){
  const delen = pad.split('/'), stam = delen.pop().slice(0, -5), dir = await onderMap(root, delen.join('/')), nu = vingerafdruk(bytes);
  for (let n = 1; n <= 30; n++){
    const naam = (n > 1 ? `${stam} ${n}` : stam) + '.docx', oud = await leesBestand(dir, naam);
    if (oud && vingerafdruk(oud) !== nu) continue;
    if (!oud) await schrijfBestand(dir, naam, bytes);
    const sleutel = [...delen, naam].join('/');
    S.geschreven = {...S.geschreven, [sleutel]:nu};
    return sleutel;
  }
  throw new Error('geen vrije naam');
}
/* Bewaarde versies van een document, nieuwste eerst. */
function versies(pad){
  const stam = pad.slice(0, -5), kaal = k => k.slice(stam.length, -5);
  return Object.keys(S.geschreven || {}).filter(k => k.startsWith(stam) && k.endsWith('.docx') && /^( \d{8}-\d\d-\d\d)?( \d{1,2})?$/.test(kaal(k))).sort((a, b) => kaal(b).localeCompare(kaal(a), 'nl', {numeric:true}));
}
/* Is er sinds de laatste versie niets veranderd, dan maakt "Opslaan als Word" er geen nieuwe bij. */
async function zelfdeVersie(root, pad, bytes){
  const laatste = versies(pad)[0];
  if (!laatste || S.geschreven[laatste] !== vingerafdruk(bytes)) return false;
  const delen = laatste.split('/'), naam = delen.pop();
  return !!await leesBestand(await onderMap(root, delen.join('/')), naam);
}
/* Heeft iemand anders het werkbestand in de map bijgewerkt, dan blijft die versie ernaast staan. */
async function zetWerkbestand(dir){
  const oud = await leesWerkbestand(dir);
  if (oud && oud.bewaard && oud.bewaard !== S.bewaard) await schrijfBestand(dir, `werkbestand (vorige ${oud.bewaard.slice(0, 19).replace(/[T:]/g, '-')}).json`, JSON.stringify(oud, null, 1));
  const d = S, nr = wijziging, nu = new Date().toISOString();
  await schrijfBestand(dir, 'werkbestand.json', werkbestandTekst({...d, bewaard:nu}));
  d.bewaard = nu;
  if (nr === wijziging) d.mapAchter = false;
  if (autoProbleem && autoProbleem.id === d.id) autoProbleem = null;
}

/* Waar hoort het document van dit hulpmiddel? */
function plekVan(id){
  const bron = id === 'bron' ? 'f:' + get('t.bron.format') : id === 'formulier' ? 'f:' + (get('t.formulier.variant') === 'ic' ? 'consultatie' : 'werk') : id;
  for (const [map, items] of MAPPEN) for (const [naam, src] of items) if (src === bron) return map ? `${map}/${naam}.docx` : `00 ${naam}.docx`;
  return veilig(TOOLS[id].titel) + '.docx';
}
const padTekst = pad => [S.plek, S.map, ...pad.split('/')].filter(Boolean).join(' › ');
function meldBewaard(html, cls = 'good'){ $$('#main .bewaard').forEach(el => { el.innerHTML = flags([[cls, html]]); el.dataset.voor = plekVan(current.id); }); }

/* ---------- een bewaard document openen ----------
   Een pagina mag een bestand niet zelf in Word openen en krijgt het volledige pad van een gekozen map niet te zien.
   Met dat pad (eenmalig geplakt, of afgeleid als dit bestand zelf in de vaste map staat) kan de link ms-word: het echte
   bestand openen. Microsoft beschrijft die link alleen voor webadressen; op een schijf werkt hij niet in elke versie van
   Word. Daarom staat er altijd "Open een kopie" naast. Paden blijven in deze browser en gaan niet mee in het werkbestand. */
const PADEN = 'bkwerkbank.paden';
const loadPaden = () => { try { return JSON.parse(localStorage.getItem(PADEN)) || {}; } catch(e) { return {}; } };
let paden = loadPaden();
const savePaden = () => { try { localStorage.setItem(PADEN, JSON.stringify(paden)); } catch(e) { /* geldt dan tot je de pagina sluit */ } };
const vergeetPad = naam => { delete paden[naam]; savePaden(); };
const padCode = delen => delen.map(encodeURIComponent).join('/');
/* Windows-pad, netwerkpad of file-adres -> [begin, mappen]; null als het geen volledig pad is */
function leesPad(v){
  let s = String(v || '').trim().replace(/^["'“”]+|["'“”]+$/g, '');
  if (/^file:/i.test(s)){ try { const u = new URL(s); s = (u.host ? '//' + u.host : '') + decodeURIComponent(u.pathname).replace(/^\/(?=[a-z]:)/i, ''); } catch(e) { return null; } }
  s = s.replace(/\\/g, '/').replace(/\/+$/, '');
  const m = s.match(/^([a-z]:)\/(.*)$/i) || s.match(/^\/\/([^/]+)\/(.*)$/);
  if (m) return [m[1].endsWith(':') ? `file:///${m[1]}/` : `file://${m[1]}/`, m[2].split('/').filter(Boolean)];
  return s.startsWith('/') && s.length > 1 ? ['file:///', s.split('/').filter(Boolean)] : null;
}
/* Onthoudt het pad als het bij de map van dit dossier hoort. Een pad naar een bestand in de map mag ook. */
function zetPad(v){
  const p = leesPad(v); if (!p) return false;
  const [begin, delen] = p, laag = delen.map(x => x.toLowerCase()), i = laag.lastIndexOf(String(S.map || '').toLowerCase()), plek = String(S.plek || '').toLowerCase();
  if (S.map && i >= 0){
    paden[[S.plek, S.map].filter(Boolean).join('/')] = begin + padCode(delen.slice(0, i + 1));
    if (plek && laag[i - 1] === plek) paden[S.plek] = begin + padCode(delen.slice(0, i));
  } else if (plek && laag[laag.length - 1] === plek) paden[S.plek] = begin + padCode(delen);
  else return false;
  savePaden(); return true;
}
/* Staat dit HTML-bestand in de vaste map, dan is het pad bekend. */
async function raadPad(){
  if (!MAP || paden[MAP.name] || location.protocol !== 'file:') return;
  const p = leesPad(location.href.split(/[?#]/)[0]); if (!p) return;
  const [begin, delen] = p, bestand = delen.pop();
  if (delen[delen.length - 1] !== MAP.name || !await toegang(false, MAP)) return;
  try { await MAP.getFileHandle(bestand); paden[MAP.name] = begin + padCode(delen); savePaden(); } catch(e) { /* een andere map met dezelfde naam */ }
}
function wordAdres(pad){
  const eigen = paden[[S.plek, S.map].filter(Boolean).join('/')], basis = eigen || (S.plek && S.map && paden[S.plek] ? paden[S.plek] + '/' + padCode([S.map]) : '');
  return basis ? 'ms-word:ofe|u|' + basis + '/' + padCode(pad.split('/')) : '';
}
function docLink(pad, tekst = padTekst(pad)){
  const u = wordAdres(pad);
  return u ? `<a href="${esc(u)}" data-doc="${esc(pad)}">${esc(tekst)}</a>` : `<button type="button" class="linkknop" data-act="openDoc" data-doc="${esc(pad)}">${esc(tekst)}</button>`;
}
const docRegel = pad => `<strong>${docLink(pad)}</strong><br>Klik op de naam om het bestand te openen en te bewerken in Word. Lukt dat niet: <button type="button" class="linkknop" data-act="openKopie" data-doc="${esc(pad)}">open een kopie</button> (wijzigingen in een kopie komen niet in de map).`;
/* Bij een eindproduct staan de bewaarde versies altijd onder de knop. */
function versieRegel(id, behalve){
  const lijst = isProduct(id) && inMap() ? versies(plekVan(id)).filter(k => k !== behalve) : [];
  return lijst.length ? `<div class="versies help">${behalve ? 'Eerdere versies' : 'Bewaarde versies'}: ${lijst.slice(0, 6).map(k => docLink(k, k.split('/').pop())).join(' · ')}${lijst.length > 6 ? ` · en nog ${lijst.length - 6} in de map` : ''}</div>` : '';
}
function toonVersies(){ if (isProduct(current.id)) $$('#main .bewaard').forEach(el => { if (!$('.flags', el) || el.dataset.voor !== plekVan(current.id)) el.innerHTML = versieRegel(current.id); }); }

/* Eén plek voor alles wat naar de map gaat; geeft true als het gelukt is. */
async function inDeMap(werk){
  if (schrijft) return false;
  schrijft = true;
  try {
    if (!await toegang(true)){ toast('Zonder toegang tot de map kan de werkbank er niet in schrijven.', 8000); return false; }
    while (autoLoopt) await autoLoopt;
    const dir = await dossierMapje();
    await werk(dir);
    await zetWerkbestand(dir);
    persist(!S.mapAchter);
    return true;
  } catch(e){
    if (e.name === 'NotFoundError'){ const eigenOuder = OUDERMAPPEN[S.id]; vergeetDossierMap(S.id); if (!eigenOuder) await vergeetMap(); S.map = S.plek = ''; render(); toast('De map van dit dossier is niet meer te vinden. Kies opnieuw waar het moet komen.', 8000); }
    else toast('Schrijven naar de map lukte niet. Gebruik Download.', 8000);
    return false;
  } finally { schrijft = false; toonStand(); }
}

/* ---------- Download Word ---------- */
/* Gemeten: het Word-bestand maken kost in de browser enkele milliseconden. Duurt het daarna lang, dan houdt de browser
   of de werkplek de download vast voor een controle (SmartScreen, virusscanner, downloadbeleid). Dat ligt buiten de pagina,
   dus de werkbank zegt eerlijk hoe snel zij klaar was en wijst de snelle wegen. */
const downloadNaam = (id, st = stempel()) => isProduct(id) ? `${slug()}-${metStempel(plekVan(id).split('/').pop().replace(/^00 /, ''), st)}` : `${slug()}-${id}.docx`;
async function wordKnop(){
  const begin = performance.now();
  const id = current.id, product = isProduct(id), vast = plekVan(id), st = stempel();
  const bytes = docxBytes(toolDoc(id), inMap() ? (vast.includes('/') ? '../' : '') : undefined), naam = downloadNaam(id, st);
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
    pad = product ? await zetVersie(dir, metStempel(vast, st), bytes) : await zetBestand(dir, vast, bytes);
    const sec = (performance.now() - begin) / 1000, traag = sec > 5;
    meldBewaard(`Opgeslagen (${sec < 0.1 ? 'minder dan 0,1' : sec.toLocaleString('nl-NL', {maximumFractionDigits:1})} sec): ${docRegel(pad)}${traag ? '<br>Zo lang wachten komt waarschijnlijk doordat je computer elk nieuw bestand controleert. Kopieer voor Word gaat daar niet doorheen.' : ''}`, traag ? '' : 'good');
    $$('#main .bewaard').forEach(el => el.insertAdjacentHTML('beforeend', versieRegel(id, pad)));
    toast('Opgeslagen in je map');
  });
  if (!pad) meldBewaard('Niet in de map opgeslagen. <button class="btn small" data-act="toch">Download in plaats daarvan</button>', 'bad');
}

/* ---------- startpagina ---------- */
const mapPaneel = () => canPickFolder() ? `<section class="panel" id="mappaneel"><h2>Waar je dossiers staan</h2>
  ${MAP ? `<p>Nieuwe dossiers komen in de map <strong>${esc(MAP.name)}</strong>.</p>` : '<p>Je hebt nog geen map gekozen. Tip: maak in Documenten een map <strong>beleidskompas</strong> en kies die hier.</p>'}
  <div class="btns"><button class="btn" data-act="kiesVasteMap">${MAP ? 'Kies een andere map' : 'Kies een map'}</button></div>
  <span class="help">${MAP ? 'Dossiers die al ergens staan, blijven daar. Open een dossier om de map ervan te veranderen.' : 'Kies je nu niets, dan vraagt de werkbank het bij je eerste dossier.'} Wat je typt, staat eerst in deze browser en komt daarna vanzelf in de map van het dossier.</span></section>`
  : `<section class="panel"><h2>Tip: een eigen map “beleidskompas”</h2>
  <p>Maak in je eigen omgeving, bijvoorbeeld in Documenten, een map met de naam <strong>beleidskompas</strong>. Zet daar al je dossiers in.</p>
  <span class="help">Bewaar je downloads in die map. De verkenner openen en direct opslaan kan met het losse HTML-bestand in Edge of Chrome.</span></section>`;
const privePaneel = () => `<section class="panel"><h2>Je stukken blijven in jouw omgeving</h2>
  <p>De werkbank verstuurt niets van je stukken. Wat je invult en toevoegt, staat in deze browser en in de mappen die je zelf kiest.</p>
  <p>Alleen wat je zelf in een AI-tool plakt of uploadt, verlaat je omgeving.</p>
  ${window.claude && window.claude.use ? '<span class="help">Je gebruikt nu de versie binnen Claude. Gebruik voor echte stukken het losse HTML-bestand op je eigen werkplek.</span>' : ''}</section>`;

function renderStart(){
  const verder = !untouched() ? `<p class="verder">Je was bezig met <strong>${esc(S.d.naam || 'zonder naam')}</strong>. <button class="btn" data-act="verder">Ga verder</button></p>` : '';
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
  const rij = (a, nu) => `<div class="item"><div class="itemhead"><span><strong>${esc(a.d.naam || 'zonder naam')}</strong>${a.map ? `<br><span class="help">map ${esc([a.plek, a.map].filter(Boolean).join(' › '))}</span>` : ''}</span><div class="btns">${nu ? '<button class="btn small primary" data-act="verder">Ga verder</button>' : `<button class="btn small primary" data-act="openArch" data-id="${esc(a.id)}">Open</button><button class="btn small" data-act="delArch" data-id="${esc(a.id)}">Verwijder</button>`}</div></div></div>`;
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
  vak().innerHTML = `<span class="help">Map <strong>${esc(MAP.name)}</strong></span>` + (uitMap.map((x, i) => `<div class="item"><div class="itemhead"><span><strong>${esc(x.wb.d.naam || x.map)}</strong><br><span class="help">map ${esc(x.map)}${x.wb.bewaard ? ' · ' + wanneer(x.wb.bewaard) : ''}${x.wb.verplaatst ? `<br>oude kopie, verplaatst naar ${esc(x.wb.verplaatst)}` : ''}</span></span><button class="btn small primary" data-act="openUitMap" data-i="${i}">Open</button></div></div>`).join('')
    || '<span class="help">Nog geen dossiers in deze map. Een zip die je hierheen kopieert, pak je eerst uit.</span>') + '<div class="btns"><button class="btn small" data-act="kiesBestaand">Kies een andere map</button></div>';
}
/* De versie in de map en die in de browser kunnen uiteenlopen; er gaat nooit een van beide verloren. */
function openUitMap(i){
  const gevonden = uitMap[i]; if (!gevonden) return;
  const wb = losVanVerplaatst(JSON.parse(JSON.stringify(gevonden.wb))); wb.map = gevonden.map; wb.dirty = false; wb.id = wb.id || newId();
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
  if (autoProbleem && autoProbleem.id === wb.id) autoProbleem = null;
  const eigenWerk = lokaal.dirty || lokaal.mapAchter;
  const bericht = eigenWerk ? 'De versie uit de map is geopend. Je wijzigingen in deze browser staan als kopie bij “In deze browser”.' : '';
  const kopie = eigenWerk ? {...JSON.parse(JSON.stringify(lokaal)), id:newId(), map:'', bewaard:'', d:{...lokaal.d, naam:(lokaal.d.naam || 'zonder naam') + ' (kopie)'}} : null;
  const rest = loadArch().filter(x => x.id !== wb.id);
  saveArch(kopie ? [kopie, ...rest] : rest);
  if (huidig){ S = wb; lastSaved = ''; persist(true); return klaar(bericht); }
  switchTo(wb, false, () => klaar(bericht));
}

Object.assign(ACTIONS, {
  docx(){ wordKnop(); },
  /* Eerste keer: vraag het pad van de map, daarna is elke naam een gewone link naar het echte bestand. */
  openDoc(b){
    $$('#padvraag').forEach(el => el.remove());
    const vak = document.createElement('div'); vak.id = 'padvraag'; vak.className = 'item';
    vak.innerHTML = `<label for="in-pad"><strong>Eenmalig: waar staat deze map op je computer?</strong></label>
      <span class="help">De browser vertelt de werkbank dat niet. Zoek in Verkenner de map <strong>${esc([S.plek, S.map].filter(Boolean).join(' › '))}</strong>, klik er rechts op, kies <strong>Als pad kopiëren</strong> en plak het hier. Het pad blijft in deze browser.</span>
      <input id="in-pad" placeholder="C:\\Users\\…\\${esc(S.map || 'map')}"><div class="btns"><button type="button" class="btn small primary" data-act="padKlaar" data-doc="${esc(b.dataset.doc)}">Open in Word</button><button type="button" class="btn small" data-act="openKopie" data-doc="${esc(b.dataset.doc)}">Open een kopie</button></div>`;
    (b.closest('strong') || b).insertAdjacentElement('afterend', vak); $('#in-pad').focus();
  },
  padKlaar(b){
    if (!zetPad($('#in-pad').value)) return toast(`Dit pad hoort niet bij dit dossier. Het moet de map “${S.map}” bevatten, bijvoorbeeld C:\\Users\\naam\\Documents\\${[S.plek, S.map].filter(Boolean).join('\\')}.`, 10000);
    const pad = b.dataset.doc; $('#padvraag').remove();
    $$('#main [data-act="openDoc"]').forEach(el => el.outerHTML = docLink(el.dataset.doc, el.textContent));
    const link = $$('#main a[data-doc]').find(a => a.dataset.doc === pad); if (link) link.click();
  },
  async openKopie(b){
    const delen = b.dataset.doc.split('/'), naam = delen.pop();
    let bytes = null;
    try { if (await toegang(true)){ let dir = await zoekDossierMap(); for (const x of delen) dir = dir && await dir.getDirectoryHandle(x); bytes = dir && await leesBestand(dir, naam); } } catch(e) { /* dan de melding hieronder */ }
    if (!bytes) return toast(`“${naam}” staat niet (meer) in de map van dit dossier.`, 8000);
    if (await saveFile(naam, new Blob([bytes], {type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}))) toast('De kopie staat in je downloads (Ctrl+J). Wil je wijzigingen in het dossier houden, bewaar haar dan met Opslaan als in de map.', 12000);
  },
  toch(){ saveFile(downloadNaam(current.id), makeDocx(toolDoc(current.id))); },
  async kiesVasteMap(){
    const gekozen = await kiesMap();
    if (gekozen === false) return toast('Je werkplek laat geen map kiezen. Je dossiers blijven in deze browser; bewaar ze met Download als zip.', 9000);
    if (!gekozen) return;
    if (await leesWerkbestand(gekozen)) return toast('Dit is de map van één dossier. Kies de map erboven, waar al je dossiers in komen.', 9000);
    await zetVasteMap(gekozen); herteken(); toast(`Nieuwe dossiers komen in de map ${gekozen.name}`, 6000);
  },
  async kiesDossierMap(){
    if (schrijft) return toast('Nog bezig met opslaan.');
    let oud = null;
    if (doelMap()){
      const had = await toegang(false);
      if (!had && !await toegang(true)) return toast('Zonder toegang tot de huidige map kan de werkbank je bestanden niet meenemen.', 8000);
      try { oud = await zoekDossierMap(); }
      catch(e){ if (e.name !== 'NotFoundError') return toast('De huidige map van dit dossier is niet te lezen. Probeer het opnieuw.', 8000); }
      /* De verkenner mag alleen kort na een klik open; de toestemmingsvraag kan die tijd opmaken. */
      if (!had && navigator.userActivation && !navigator.userActivation.isActive) return toast('Toegang is gegeven. Klik nog een keer om de nieuwe map te kiezen.', 8000);
    }
    const plek = await kiesMap();
    if (plek && oud) return verhuisDossier(oud, plek);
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
    await zetVasteMap(gekozen); toonMap();
  },
  naarOpenen(){ const vraag = canPickFolder() && MAP ? toegang(true, MAP) : Promise.resolve(false); go('#openen'); vraag.then(ok => ok && toonMap()); },
  async mapToegang(){ if (await toegang(true, MAP)) toonMap(); },
  openUitMap(b){ openUitMap(+b.dataset.i); }
});
