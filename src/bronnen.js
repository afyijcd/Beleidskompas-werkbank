/* ---------- documenten inlezen (alles lokaal, niets wordt verstuurd) ---------- */
/* ruw: bytes in plaats van tekst, voor een hele dossierzip */
async function uitpakken(bytes, wil, ruw = false){
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), td = new TextDecoder();
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50){ end = i; break; }
  if (end < 0) throw new Error('geen zip');
  const out = {}; let p = dv.getUint32(end + 16, true), totaal = 0;
  for (let k = 0, n = dv.getUint16(end + 10, true); k < n && dv.getUint32(p, true) === 0x02014b50; k++){
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), usize = dv.getUint32(p + 24, true), nlen = dv.getUint16(p + 28, true), off = dv.getUint32(p + 42, true);
    const name = td.decode(bytes.subarray(p + 46, p + 46 + nlen));
    if (wil(name)){
      totaal += usize; if (totaal > (ruw ? 400e6 : 80e6)) throw new Error('te groot');
      const start = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
      let data = bytes.subarray(start, start + csize);
      if (method === 8) data = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      out[name] = ruw ? data : td.decode(data);
    }
    p += 46 + nlen + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true);
  }
  return out;
}
const xmlDoc = s => new DOMParser().parseFromString(s, 'application/xml');
const tags = (node, name) => Array.from(node.getElementsByTagName(name));
const volgnr = n => +(n.match(/(\d+)\.xml$/) || [0, 0])[1];

async function pdfTekst(bytes){
  const task = pdfjsLib.getDocument({data:bytes.slice(), isEvalSupported:false, disableFontFace:true, useWasm:false, verbosity:0});
  try {
    const doc = await task.promise, pages = [];
    for (let n = 1; n <= doc.numPages; n++){
      const page = await doc.getPage(n), content = await page.getTextContent();
      const t = content.items.map(i => i.str === undefined ? '' : i.str + (i.hasEOL ? '\n' : '')).join('');
      pages.push(t.replace(/(\p{L})-\n(?=\p{Ll})/gu, '$1').trim());
      page.cleanup();
    }
    const chars = pages.join('').length;
    return {tekst:chars ? pages.map((t, i) => `[p. ${i + 1}]\n${t}`).join('\n\n') : '', paginas:pages.length, scan:chars < pages.length * 40};
  } finally { await task.destroy(); }
}
async function docxTekst(bytes){
  const files = await uitpakken(bytes, n => /^word\/(document|footnotes)\.xml$/.test(n));
  if (!files['word/document.xml']) throw new Error('geen Word');
  const para = p => tags(p, '*').map(e => e.tagName === 'w:t' ? e.textContent : e.tagName === 'w:tab' && e.parentNode.tagName === 'w:r' ? '\t' : e.tagName === 'w:br' ? '\n' : '').join('');
  const read = x => x ? tags(xmlDoc(x), 'w:p').map(para).filter(t => t.trim()).join('\n') : '';
  const notes = read(files['word/footnotes.xml']);
  return {tekst:read(files['word/document.xml']) + (notes ? '\n\n[voetnoten]\n' + notes : '')};
}
async function pptxTekst(bytes){
  const files = await uitpakken(bytes, n => /^ppt\/slides\/slide\d+\.xml$/.test(n));
  const names = Object.keys(files).sort((a, b) => volgnr(a) - volgnr(b));
  const slides = names.map(n => tags(xmlDoc(files[n]), 'a:p').map(p => tags(p, 'a:t').map(t => t.textContent).join('')).filter(t => t.trim()).join('\n'));
  return {tekst:slides.join('') ? slides.map((t, i) => `[dia ${i + 1}]\n${t}`).join('\n\n') : '', paginas:slides.length, eenheid:'dia’s'};
}
async function xlsxTekst(bytes){
  const files = await uitpakken(bytes, n => /^xl\/(sharedStrings\.xml|worksheets\/sheet\d+\.xml)$/.test(n));
  const shared = files['xl/sharedStrings.xml'] ? tags(xmlDoc(files['xl/sharedStrings.xml']), 'si').map(si => tags(si, 't').map(t => t.textContent).join('')) : [];
  const names = Object.keys(files).filter(n => n.includes('worksheets')).sort((a, b) => volgnr(a) - volgnr(b));
  const sheets = names.map(n => tags(xmlDoc(files[n]), 'row').slice(0, 5000).map(row => tags(row, 'c').map(c => {
    if (c.getAttribute('t') === 'inlineStr') return tags(c, 't').map(t => t.textContent).join('');
    const v = tags(c, 'v')[0]; if (!v) return '';
    return c.getAttribute('t') === 's' ? shared[+v.textContent] || '' : v.textContent;
  }).join('\t')).filter(r => r.trim()).join('\n'));
  return {tekst:sheets.join('') ? sheets.map((t, i) => `[blad ${i + 1}]\n${t}`).join('\n\n') : '', paginas:sheets.length, eenheid:'bladen'};
}
async function odfTekst(bytes){
  const files = await uitpakken(bytes, n => n === 'content.xml');
  if (!files['content.xml']) throw new Error('geen OpenDocument');
  return {tekst:tags(xmlDoc(files['content.xml']), '*').filter(e => e.tagName === 'text:p' || e.tagName === 'text:h').map(e => e.textContent).filter(t => t.trim()).join('\n')};
}
function platteTekst(bytes){
  try { return new TextDecoder('utf-8', {fatal:true}).decode(bytes); } catch(e) { return new TextDecoder('windows-1252').decode(bytes); }
}
function htmlTekst(bytes){
  const doc = new DOMParser().parseFromString(platteTekst(bytes), 'text/html');
  doc.querySelectorAll('script,style,noscript').forEach(e => e.remove());
  doc.querySelectorAll('p,div,li,h1,h2,h3,h4,tr,br').forEach(e => e.append('\n'));
  return (doc.body ? doc.body.textContent : '').replace(/\n\s*\n+/g, '\n\n').trim();
}
const LEZERS = {pdf:pdfTekst, docx:docxTekst, docm:docxTekst, dotx:docxTekst, pptx:pptxTekst, xlsx:xlsxTekst, xlsm:xlsxTekst, odt:odfTekst, odp:odfTekst, ods:odfTekst,
  txt:b => ({tekst:platteTekst(b)}), md:b => ({tekst:platteTekst(b)}), csv:b => ({tekst:platteTekst(b)}), html:b => ({tekst:htmlTekst(b)}), htm:b => ({tekst:htmlTekst(b)})};
const extVan = naam => (naam.match(/\.([a-z0-9]{1,6})$/i) || [0, ''])[1].toLowerCase();
async function leesDocument(naam, bytes){
  const soort = extVan(naam), lezer = LEZERS[soort];
  if (!lezer) return {tekst:'', soort, status:'geen'};
  try {
    const r = await lezer(bytes), tekst = String(r.tekst || '').replace(/\x00/g, '').trim();
    return {...r, tekst, soort, status:r.scan || !tekst ? 'scan' : 'ok'};
  } catch(e) { return {tekst:'', soort, status:e && e.name === 'PasswordException' ? 'wachtwoord' : 'fout'}; }
}

/* ---------- de bestanden zelf: in IndexedDB, want ze zijn te groot voor het werkbestand ---------- */
const FILES = Object.create(null), GEZOCHT = new Set();
let opslagMis = false;
function dbDo(mode, fn){
  return new Promise((res, rej) => {
    const open = indexedDB.open('bkwerkbank', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('bestanden');
    open.onerror = () => rej(open.error);
    open.onsuccess = () => {
      const db = open.result, tx = db.transaction('bestanden', mode), req = fn(tx.objectStore('bestanden'));
      tx.oncomplete = () => { db.close(); res(req && req.result); };
      tx.onerror = tx.onabort = () => { db.close(); rej(tx.error); };
    };
  });
}
async function bewaarBestand(id, v){ FILES[id] = v; try { await dbDo('readwrite', s => s.put(v, id)); } catch(e) { opslagMis = true; } }
async function laadBestanden(){
  const ids = reports().map(r => r.bestand).filter(id => id && !FILES[id] && !GEZOCHT.has(id));
  if (!ids.length) return false;
  ids.forEach(id => GEZOCHT.add(id));
  for (const id of ids){ try { const v = await dbDo('readonly', s => s.get(id)); if (v) FILES[id] = v; } catch(e) { opslagMis = true; } }
  return true;
}
/* Verwijder een bestand pas als geen enkel dossier er nog naar verwijst. */
function ruimOp(ids){
  const inGebruik = new Set([S, ...loadArch()].flatMap(d => ((d.t.rapporten || {}).list || []).map(r => r.bestand)));
  ids.filter(id => id && !inGebruik.has(id)).forEach(id => { delete FILES[id]; dbDo('readwrite', s => s.delete(id)).catch(() => {}); });
}
const tekstVan = r => r.bestand ? (FILES[r.bestand] ? FILES[r.bestand].tekst : '') : (r.tekst || '');

/* zinnen met hun pagina, dia of blad; onthouden zodat zoeken vlot blijft */
const ZINNEN = new Map();
function zinnenVan(r){
  const tekst = tekstVan(r), key = r.bestand || tekst;
  const had = ZINNEN.get(key);
  if (had && had.lengte === tekst.length) return had.zinnen;
  const delen = tekst.split(/^\[((?:p\.|dia|blad) \d+|voetnoten)\]$/m), zinnen = [];
  for (let i = 0; i < delen.length; i += 2) sentences(delen[i]).forEach(z => zinnen.push({z, p:i ? delen[i - 1] : ''}));
  if (ZINNEN.size > 300) ZINNEN.clear();
  ZINNEN.set(key, {lengte:tekst.length, zinnen});
  return zinnen;
}
function passages(vraag, r, n = 2){
  const q = new Set(words(vraag).map(stem));
  const uniek = new Map();
  zinnenVan(r).forEach(x => { if (!uniek.has(x.z)) uniek.set(x.z, x); });
  return [...uniek.values()].map(x => [new Set(words(x.z).map(stem).filter(w => q.has(w))).size, x]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]);
}
const kort = z => z.length > 320 ? z.slice(0, 320) + '…' : z;

/* ---------- een stapel toevoegen ---------- */
let bezig = null;
const woordTal = t => (t.match(/\S+/g) || []).length;
const kaleNaam = n => n.replace(/^\d{2,3} /, '');
const isRommel = f => /^(\.|~\$)|^(thumbs\.db|desktop\.ini)$/i.test(f.name);
function jaarUit(naam){
  const j = (naam.match(/(?<!\d)(19|20)\d{2}(?!\d)/g) || []).filter(x => +x >= 1990 && +x <= new Date().getFullYear() + 1);
  return j.length ? j[j.length - 1] : '';
}
const leegVak = (r, i) => !r.bestand && !r.titel && !r.jaar && !r.tekst && !Object.entries(get('t.rapporten.cel') || {}).some(([k, v]) => v && k.endsWith('_' + i));
function meld(){ const el = $('#voortgang'); if (el) el.textContent = bezig ? `Bezig met ${bezig.nr} van ${bezig.totaal}: ${bezig.naam}` : ''; }
async function voegToe(files){
  const stapel = Array.from(files).filter(f => !isRommel(f));
  if (!stapel.length) return;
  if (bezig) return toast('Even wachten, ik ben nog bezig met de vorige stapel.');
  ensure('t.rapporten.list', []); ensure('t.rapporten.cel', {});
  const dossier = S;
  let erbij = 0, dubbel = 0;
  bezig = {nr:0, totaal:stapel.length, naam:''};
  try {
    await laadBestanden();
    for (const file of stapel){
      bezig.nr++; bezig.naam = file.name; meld();
      await new Promise(r => setTimeout(r));
      const bestaand = reports().find(r => r.bestand && r.grootte === file.size && kaleNaam(r.naam) === kaleNaam(file.name));
      if (bestaand && FILES[bestaand.bestand]){ dubbel++; continue; }
      let bytes;
      try { bytes = new Uint8Array(await file.arrayBuffer()); } catch(e) { continue; }
      const gelezen = await leesDocument(file.name, bytes);
      if (S !== dossier) break;
      const id = newId();
      await bewaarBestand(id, {naam:file.name, bytes, tekst:gelezen.tekst});
      const info = {bestand:id, naam:file.name, grootte:bytes.length, soort:gelezen.soort, paginas:gelezen.paginas || 0, eenheid:gelezen.eenheid || 'p.', woorden:woordTal(gelezen.tekst), status:gelezen.status, gevoelig:sensitive(gelezen.tekst)};
      if (bestaand) Object.assign(bestaand, info);
      else reports().push({titel:kaleNaam(file.name).replace(/\.[^.]+$/, '').replace(/_+/g, ' ').trim(), jaar:jaarUit(file.name), tekst:'', ...info});
      erbij++; S.edited = true; persist();
    }
    if (S === dossier){
      /* het lege plakvak van het begin mag weg zodra er documenten zijn */
      const list = reports();
      if (erbij && list.length > erbij && leegVak(list[0], 0)) verwijderBron(0);
    }
  } finally { bezig = null; }
  if (S !== dossier) return;
  persist();
  if (current.id === 'rapporten') render();
  toast(`${erbij} ${erbij === 1 ? 'document' : 'documenten'} toegevoegd${dubbel ? `, ${dubbel} stond${dubbel === 1 ? '' : 'en'} er al` : ''}.`);
}
function verwijderBron(i){
  const list = reports(), weg = list.splice(i, 1)[0], cel = {};
  Object.entries(get('t.rapporten.cel') || {}).forEach(([k, v]) => { const [vraag, bron] = k.split('_').map(Number); if (bron !== i) cel[`${vraag}_${bron > i ? bron - 1 : bron}`] = v; });
  set('t.rapporten.cel', cel);
  if (weg && weg.bestand) ruimOp([weg.bestand]);
}

/* slepen: bestanden en hele mappen */
async function uitDrop(dt){
  const los = Array.from(dt.files);
  const entries = Array.from(dt.items || []).map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);
  if (!entries.some(e => e.isDirectory)) return los;
  const out = [];
  const loop = async e => {
    if (e.isFile) out.push(await new Promise((res, rej) => e.file(res, rej)));
    else {
      const reader = e.createReader(); let batch;
      do { batch = await new Promise((res, rej) => reader.readEntries(res, rej)); for (const c of batch) await loop(c); } while (batch.length);
    }
  };
  try { for (const e of entries) await loop(e); }
  catch(err) { toast('Een map slepen lukt hier niet. Gebruik de knop Kies een map.'); return []; }
  return out;
}
const sleeptBestanden = e => !!e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files');
const sleepKleur = aan => { const z = $('#sleepvlak'); if (z) z.classList.toggle('over', aan); };
document.addEventListener('dragover', e => { if (sleeptBestanden(e)){ e.preventDefault(); sleepKleur(true); } });
document.addEventListener('dragleave', e => { if (!e.relatedTarget) sleepKleur(false); });
document.addEventListener('drop', async e => {
  if (!sleeptBestanden(e)) return;
  e.preventDefault(); sleepKleur(false);
  if (current.id !== 'rapporten') return toast('Documenten sleep je naar “Rapporten vergelijken”.');
  voegToe(await uitDrop(e.dataTransfer));
});
document.addEventListener('change', e => {
  if (e.target.id !== 'in-bestanden' && e.target.id !== 'in-map') return;
  const files = Array.from(e.target.files); e.target.value = '';
  voegToe(files);
});

/* ---------- inpakken voor de AI-tool ---------- */
const nr = i => String(i + 1).padStart(2, '0');
const bronTitel = (r, i) => `${r.titel || 'Bron ' + (i + 1)}${r.jaar && !String(r.titel).includes(r.jaar) ? ' (' + r.jaar + ')' : ''}`;
const bestandsNaam = (r, i) => { const ext = extVan(r.naam || ''), base = veilig(kaleNaam(r.naam || '').replace(/\.[^.]+$/, '') || r.titel || 'bron'); return `${nr(i)} ${base}${ext ? '.' + ext : ''}`; };
const BRONMAP = '02 Belanghebbenden en kennis/Bronnen/';
const bronLink = (r, i) => lnk(bronTitel(r, i), heeftDoel(r) && {i});
/* Een eigen stuk zonder webadres: uit de browser, of anders uit de map van het dossier. */
async function openBron(i, p){
  const r = reports()[i]; if (!r) return;
  await laadBestanden();
  let naam = r.naam, bytes = r.bestand && FILES[r.bestand] && FILES[r.bestand].bytes;
  if (!bytes && r.pad){
    naam = r.pad.split('/').pop();
    try { if (doelMap() && await toegang(true)) bytes = await leesBestand(await onderMap(await dossierMapje(), r.pad.split('/').slice(0, -1).join('/')), naam); } catch(e) { /* dan de melding hieronder */ }
  }
  if (!bytes) return toast(r.pad ? `Dit stuk staat in de map van je dossier: ${r.pad.split('/').join(' › ')}. Open het dossier via die map om het hier te openen.` : `“${r.naam}” staat niet (meer) in deze browser. Voeg het opnieuw toe bij Rapporten vergelijken.`, 9000);
  /* Alleen soorten die de browser veilig toont; de rest wordt een download. */
  const soort = {pdf:'application/pdf', txt:'text/plain;charset=utf-8', md:'text/plain;charset=utf-8'}[extVan(naam)];
  const url = soort && URL.createObjectURL(new Blob([bytes], {type:soort}));
  if (url){ setTimeout(() => URL.revokeObjectURL(url), 600000); if (window.open(url + (p ? '#page=' + p : ''), '_blank')) return; }
  saveFile(naam, new Blob([bytes]));
}
const bronnen = () => reports().map((r, i) => ({r, i, tekst:tekstVan(r), file:r.bestand ? FILES[r.bestand] : null})).filter(x => x.tekst || x.file);
function opdracht(overzicht){
  return `Vergelijk de bijgevoegde bronnen per vraag. Gebruik alleen deze documenten en voeg niets toe uit eigen kennis.
Kun je een bron niet openen of niet helemaal lezen, zeg dat dan eerst en noem welke.

Vragen:
${lines(get('t.rapporten.vragen')).map((v, i) => `${i + 1}. ${v}`).join('\n') || '[vul je vragen in]'}

Geef per vraag een tabel: bron (nummer en titel) | bevinding | letterlijk citaat van max. 15 woorden | pagina of paragraaf.
Sluit af met: (a) waar de bronnen elkaar tegenspreken, (b) wat geen enkele bron beantwoordt, (c) welke bronnen je niet of maar deels hebt gelezen.

Bronnen:
${overzicht}`;
}
function zipVoorAI(){
  const mettekst = !!get('t.rapporten.metTekst'), files = [], regels = [];
  bronnen().forEach(({r, i, tekst, file}) => {
    const paden = [];
    if (file){ const p = 'bronnen/' + bestandsNaam(r, i); files.push([p, file.bytes]); paden.push(p); }
    if (tekst && (!file || mettekst)){
      const p = `${file ? 'tekstversies' : 'bronnen'}/${nr(i)} ${veilig(r.titel || 'geplakte tekst')}.txt`;
      files.push([p, `BRON ${nr(i)}: ${bronTitel(r, i)}\n\n${tekst}`]); paden.push(p);
    }
    regels.push(`${nr(i)}. ${bronTitel(r, i)}: ${paden.join(' en ')}`);
  });
  const dubbel = files.some(f => f[0].startsWith('tekstversies/')) ? '\n\nDe map tekstversies bevat dezelfde bronnen als platte tekst. Tel ze niet dubbel.' : '';
  return zipBytes([['00 Opdracht.txt', opdracht(regels.join('\n')) + dubbel], ...files]);
}
function tekstVoorAI(){
  const all = bronnen(), met = all.filter(x => x.tekst), zonder = all.filter(x => !x.tekst);
  return opdracht(met.map(({r, i}) => `${nr(i)}. ${bronTitel(r, i)}`).join('\n'))
    + (zonder.length ? `\n\nNiet in dit bestand, omdat er geen leesbare tekst in zit:\n${zonder.map(({r, i}) => `${nr(i)}. ${bronTitel(r, i)}`).join('\n')}` : '')
    + '\n\n' + met.map(({r, i, tekst}) => `=== BRON ${nr(i)}: ${bronTitel(r, i)} ===\n${tekst}`).join('\n\n') + '\n';
}

/* ---------- hulpmiddel 6 ---------- */
const STATUS = {
  scan:'Weinig of geen leesbare tekst, waarschijnlijk een scan. Zoeken lukt niet; het origineel gaat wel mee in de zip.',
  geen:'Dit bestandstype kan ik niet uitlezen. Het gaat wel mee in de zip.',
  wachtwoord:'Beveiligd met een wachtwoord, dus niet uit te lezen.',
  fout:'Dit bestand kon ik niet uitlezen. Het gaat wel mee in de zip.'
};
const getal = n => Number(n).toLocaleString('nl-NL');
const omvang = b => b > 1e6 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' kB';
function bronKaart(r, i){
  const weg = `<button class="btn small" data-act="del" data-i="${i}">Verwijder</button>`;
  const velden = `<div class="row" style="grid-template-columns:minmax(0,1fr) 90px">${fld('Titel', 't.rapporten.list.' + i + '.titel')}${fld('Jaar', 't.rapporten.list.' + i + '.jaar')}</div>${fld('Webadres of DOI', 't.rapporten.list.' + i + '.url', {ph:'https://… of 10.…'})}<span class="help">Verwijs in je tekst met <strong>[${bronNr(r) || 'bron ' + (i + 1)}]</strong> of <strong>[${bronNr(r) || 'bron ' + (i + 1)}, p. 2]</strong>. Dat wordt een link.</span>`;
  if (!r.bestand) return `<div class="item"><div class="itemhead"><strong>${nr(i)} Geplakte tekst</strong>${weg}</div>${velden}${fld('Tekst (samenvatting, conclusies of het hele rapport)', 't.rapporten.list.' + i + '.tekst', {type:'textarea', rows:5})}</div>`;
  const file = FILES[r.bestand];
  const meta = [(r.soort || '?').toUpperCase(), r.paginas ? `${r.paginas} ${r.paginas === 1 ? ({'dia’s':'dia', bladen:'blad'}[r.eenheid] || r.eenheid) : r.eenheid}` : '', r.woorden ? getal(r.woorden) + ' woorden' : '', omvang(r.grootte)].filter(Boolean).join(' · ');
  const warn = !file ? `Het bestand “${esc(r.naam)}” staat niet (meer) in deze browser. Sleep het opnieuw; titel en bevindingen blijven staan.` : r.status !== 'ok' ? STATUS[r.status] : '';
  return `<div class="item"><div class="itemhead"><strong>${nr(i)}</strong><span class="help" style="flex:1">${esc(meta)}</span>${weg}</div>${velden}
    ${warn ? flags([['', warn]]) : ''}
    ${file && file.tekst ? `<details data-tekst="${i}"><summary class="help">Bekijk de uitgelezen tekst</summary><pre class="uitgelezen">${esc(file.tekst.slice(0, 2500))}${file.tekst.length > 2500 ? '\n…' : ''}</pre></details>` : ''}</div>`;
}

TOOLS.rapporten = {
  nr:6, titel:'Rapporten vergelijken', kort:'Rapporten vergelijken', stap:'Doorlopend: hoe weet je dit?',
  uitleg:'Sleep een stapel documenten hierheen. De tool leest ze in je browser uit, zoekt passages bij je vragen en pakt alles in voor je AI-tool.',
  init(){
    ensure('t.rapporten.vragen', 'Wat werkte wel en niet?\nHoe groot is het probleem?'); ensure('t.rapporten.list', []); ensure('t.rapporten.cel', {});
    laadBestanden().then(found => { if (found && current.id === 'rapporten' && !bezig) render(); });
  },
  view(){
    const list = reports();
    return `<style>.sleep{border:3px dashed var(--orange);background:var(--cream);padding:22px 16px;display:flex;flex-direction:column;gap:10px;align-items:center;text-align:center}.sleep.over{border-color:var(--accent);background:#fff}.sleep strong{font-size:1.05rem;color:var(--accent)}.uitgelezen{white-space:pre-wrap;overflow-wrap:anywhere;max-height:220px;overflow:auto;font-size:12px;background:var(--accent-soft);padding:10px;margin:6px 0 0}</style>
    <div class="cols"><div class="stack">
      <section class="panel">${fld('Je onderzoeksvragen (één per regel)', 't.rapporten.vragen', {type:'textarea'})}</section>
      <section class="panel"><h2>Je bronnen</h2>
        <div class="sleep" id="sleepvlak"><strong>Sleep hier je documenten naartoe</strong><span class="help">Veel tegelijk mag, ook een hele map. PDF, Word, PowerPoint, Excel, OpenDocument, tekst en HTML.</span>
          <div class="btns" style="justify-content:center"><button class="btn primary" data-act="kiesBestanden">Kies bestanden</button><button class="btn" data-act="kiesMap">Kies een map</button><button class="btn" data-act="add">Plak zelf een tekst</button></div>
          <span id="voortgang" class="help" role="status"></span></div>
        <input type="file" id="in-bestanden" multiple hidden><input type="file" id="in-map" webkitdirectory multiple hidden>
        <span class="help">Alles blijft in je browser; er wordt niets verstuurd. De documenten blijven hier bewaard tot je ze verwijdert.</span>
        ${opslagMis ? flags([['', 'Deze weergave kan de bestanden niet bewaren. Download je zip voordat je de pagina sluit.']]) : ''}</section>
      <section class="panel"><h2>Naar je AI-tool</h2><div id="out-bundel" class="stack" style="gap:8px"></div>
        <label style="display:flex;gap:8px"><input type="checkbox" data-k="t.rapporten.metTekst"> <span>Voeg in de zip ook platte-tekstversies toe</span></label>
        <div class="btns"><button class="btn primary" data-act="zipAI">Download zip voor je AI-tool</button><button class="btn" data-act="tekstAI">Download als één tekstbestand</button></div>
        <span class="help">Upload het bestand in je AI-tool en vraag om de opdracht uit te voeren. In de zip staat die in “00 Opdracht.txt”. Neemt je tool geen zip aan, gebruik dan het tekstbestand. Controleer vooraf of deze documenten in die tool mogen.</span></section>
      ${list.length ? `<section class="panel"><div class="itemhead"><h2>${list.length} ${list.length === 1 ? 'bron' : 'bronnen'}</h2><button class="btn small" data-act="delAll">Verwijder alle</button></div>${list.map(bronKaart).join('')}</section>` : ''}
    </div>
    <div class="stack"><section class="panel"><h2>Zoek in alle bronnen</h2>${fld('Zoekwoord', 't.rapporten.zoek')}<div id="out-zoek"></div></section>
      <section class="panel"><h2>Vergelijking per vraag</h2><span class="help">Passages zijn gevonden op woordovereenkomst. Lees ze in het document na voor je ze overneemt.</span><div id="out-matrix" class="stack"></div>${exportButtons('<button class="btn" data-act="csv">Download CSV</button>')}</section></div></div>`;
  },
  update(){
    const list = reports(), all = bronnen();
    const woorden = all.reduce((s, x) => s + (x.r.bestand ? x.r.woorden || 0 : woordTal(x.tekst)), 0), bytes = all.reduce((s, x) => s + (x.file ? x.file.bytes.length : 0), 0);
    const gevoelig = all.map(x => [x, x.r.bestand ? x.r.gevoelig || [] : sensitive(x.tekst)]).filter(x => x[1].length);
    $('#out-bundel').innerHTML = all.length ? `<span>${all.length} ${all.length === 1 ? 'bron' : 'bronnen'} klaar · ${getal(woorden)} woorden${bytes ? ' · ' + omvang(bytes) : ''}</span>
      ${woorden > 60000 ? flags([['', 'Dit is veel tekst. Veel AI-tools lezen dan niet alles. Vraag welke bronnen zijn gelezen, of vergelijk in kleinere groepen.']]) : ''}
      ${gevoelig.length ? flags([['bad', `<strong>Controleer vóór je uploadt:</strong><br>${gevoelig.slice(0, 8).map(([x, g]) => `${esc(nr(x.i) + ' ' + (x.r.titel || 'bron'))}: ${g.map(esc).join(', ')}`).join('<br>')}${gevoelig.length > 8 ? `<br>en nog ${gevoelig.length - 8} bronnen` : ''}`]]) : ''}` : '<span class="empty">Voeg eerst bronnen toe.</span>';

    const q = (get('t.rapporten.zoek') || '').trim().toLowerCase();
    const hits = [];
    if (q.length > 2) list.forEach((r, i) => zinnenVan(r).forEach(x => { if (x.z.toLowerCase().includes(q)) hits.push([bronTitel(r, i) + (x.p ? ', ' + x.p : ''), kort(x.z)]); }));
    const hl = s => esc(s).replace(new RegExp(esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<span class="missing">${m}</span>`);
    $('#out-zoek').innerHTML = q.length > 2 ? (hits.length ? `<p class="help">${hits.length} treffers</p><ul>${hits.slice(0, 20).map(h => `<li><strong>${esc(h[0])}:</strong> ${hl(h[1])}</li>`).join('')}</ul>` : '<p class="empty">Geen treffers.</p>') : '';
    /* matrix: alleen opnieuw opbouwen als de opzet verandert, zodat typen niet wordt onderbroken */
    const vr = lines(get('t.rapporten.vragen')), box = $('#out-matrix');
    const sig = JSON.stringify([vr, list.map(r => [r.titel, r.jaar, tekstVan(r).length, r.url])]);
    if (box.dataset.sig === sig) return;
    box.dataset.sig = sig;
    box.innerHTML = !list.length ? '<p class="empty">Voeg eerst bronnen toe.</p>' : vr.map((v, vi) => `<details class="item"${vi ? '' : ' open'}><summary>${esc(v)}</summary>${list.map((r, i) => { const p = passages(v, r); return `<div class="field" style="margin-top:10px"><span class="lbl">${nr(i)} ${escL(bronLink(r, i))}</span>${p.length ? `<span class="help">${p.map(x => `“${esc(kort(x.z))}”${x.p ? ` <strong>(${x.p})</strong>` : ''}`).join('<br>')}</span>` : `<span class="help">${tekstVan(r) ? 'Geen passage met dezelfde woorden gevonden.' : 'Geen leesbare tekst.'}</span>`}<textarea data-k="t.rapporten.cel.${vi}_${i}" rows="2" placeholder="Bevinding in eigen woorden, met pagina" aria-label="Bevinding"></textarea></div>`; }).join('')}</details>`).join('') || '<p class="empty">Vul links een vraag in.</p>';
    hydrate(box);
  },
  csv(){ const vr = lines(get('t.rapporten.vragen')); return [['Vraag', ...reports().map(bronTitel)], ...vr.map((v, vi) => [v, ...reports().map((r, i) => get(`t.rapporten.cel.${vi}_${i}`) || '')])]; },
  report(){
    const vr = lines(get('t.rapporten.vragen')), list = reports(), out = [['h1', 'Wat zeggen de bronnen?']];
    if (list.some(r => r.bestand)) out.push(['h2', 'Gebruikte bronnen'], ['table', [['Nr', 'Titel', 'Jaar', 'Bestand'], ...list.map((r, i) => [nr(i), lnk(r.titel || 'zonder titel', heeftDoel(r) && {i}), r.jaar || '', r.naam || 'geplakte tekst'])], [8, 47, 10, 35]]);
    vr.forEach((v, vi) => { out.push(['h2', v]); out.push(['table', [['Bron', 'Bevinding'], ...list.map((r, i) => [bronLink(r, i), get(`t.rapporten.cel.${vi}_${i}`) || '[ONTBREEKT: bevinding]'])]]); });
    return out;
  },
  actions:{
    add(){ reports().push({titel:'', jaar:'', tekst:''}); S.edited = true; persist(); render(); },
    del(b){ const i = +b.dataset.i; armed('rep' + i, () => { verwijderBron(i); S.edited = true; persist(); render(); }); },
    delAll(){ armed('repAll', () => { const ids = reports().map(r => r.bestand); set('t.rapporten.list', []); set('t.rapporten.cel', {}); ruimOp(ids); S.edited = true; persist(); render(); }); },
    kiesBestanden(){ $('#in-bestanden').click(); },
    kiesMap(){ $('#in-map').click(); },
    async zipAI(){
      if (bezig) return toast('Even wachten, ik lees nog documenten in.');
      await laadBestanden();
      if (!bronnen().length) return toast('Voeg eerst bronnen toe.');
      await saveFile(`${slug()}-bronnen.zip`, new Blob([zipVoorAI()], {type:'application/zip'}));
    },
    async tekstAI(){
      if (bezig) return toast('Even wachten, ik lees nog documenten in.');
      await laadBestanden();
      if (!bronnen().some(x => x.tekst)) return toast('Er is nog geen leesbare tekst om te bundelen.');
      await saveFile(`${slug()}-bronnen.txt`, new Blob([tekstVoorAI()], {type:'text/plain;charset=utf-8'}));
    }
  },
  prompt(){
    const list = reports(), plak = list.map((r, i) => [r, i]).filter(([r]) => !r.bestand && r.tekst);
    const overzicht = list.map((r, i) => `${nr(i)}. ${bronTitel(r, i)}${r.bestand ? ': bijlage ' + bestandsNaam(r, i) : r.tekst ? ': tekst hieronder' : ''}`).join('\n') || '[voeg bronnen toe]';
    return opdracht(overzicht) + plak.map(([r, i]) => `\n\n=== BRON ${nr(i)}: ${bronTitel(r, i)} ===\n${r.tekst}`).join('');
  }
};
