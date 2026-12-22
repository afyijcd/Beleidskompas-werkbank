/* ---------- meerdere dossiers in deze browser ---------- */
const ARCH = 'bkwerkbank.archief';
const loadArch = () => { try { const a = JSON.parse(localStorage.getItem(ARCH) || '[]'); return Array.isArray(a) ? a.filter(x => x && x.v === 1 && x.d && x.t) : []; } catch(e) { return []; } };
const saveArch = a => { try { localStorage.setItem(ARCH, JSON.stringify(a)); return true; } catch(e) { return false; } };
const newId = () => 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const untouched = () => !S.gemaakt || (S.voorbeeld && !S.edited);

/* Wissel van dossier zonder werk te verliezen: het huidige gaat eerst de lijst in. */
function switchTo(next, fromArchive, done){
  stopAuto();
  if (!untouched() && S.id && S.id !== next.id && S.mapAchter && DOSSIERMAPPEN[S.id]) autoBewaar(false, S); /* laatste wijzigingen nog naar zijn eigen map */
  if (!untouched() && S.id && S.id === next.id) S.id = newId();
  let kept = true;
  if (!untouched()){ S.id = S.id || newId(); kept = saveArch([S, ...loadArch().filter(x => x.id !== S.id)]); }
  const swap = () => {
    if (fromArchive) saveArch(loadArch().filter(x => x.id !== next.id));
    else if (loadArch().some(x => x.id === next.id)) next.id = newId();
    next.id = next.id || newId(); next.gemaakt = true;
    S = next; lastSaved = ''; const achter = next.mapAchter; persist(true); S.dirty = !!next.dirty; done(); if (achter || S.wordAchter) planAuto();
  };
  if (!kept && S.dirty) armed('switch', swap); else swap();
}

/* ---------- startscherm: maak een dossier ---------- */
function renderNieuw(){
  const hint = canPickFolder() ? MAP ? `Het dossier krijgt een eigen map in <strong>${esc(MAP.name)}</strong>. Liever ergens anders? <button class="linkknop" data-act="kiesVasteMap">Kies een andere map</button>` : 'Na “Maak dossier” opent de verkenner. Kies waar het dossier komt; de mappen worden daar meteen aangemaakt.'
    : 'Hier kan de verkenner niet open; dat kan met het losse HTML-bestand in Edge of Chrome. Het dossier blijft nu in deze browser en de mappen krijg je via “Opslaan als Word”.';
  return `<div class="toolhead"><h1>Begin een nieuw dossier</h1><p>Geef het dossier een naam. De inhoud komt bij de startscan.</p></div>
  <div class="cols"><section class="panel">
    ${!untouched() ? flags([['good', `Je huidige dossier “${esc(S.d.naam || 'zonder naam')}” blijft bewaard.`]]) : ''}
    <div class="field"><label for="new-naam">Naam van het dossier</label><input id="new-naam" maxlength="80" placeholder="Bijvoorbeeld: Branden door batterijen in afval"></div>
    <div class="btns"><button class="btn primary" data-act="create">Maak dossier</button><a class="btn" href="#start">Annuleren</a></div>
    <span class="help">${hint}</span>
  </section>
  <div class="stack">${canPickFolder() && MAP ? '' : mapPaneel()}${privePaneel()}</div></div>`;
}

/* ---------- Word-documenten in mappen ---------- */
const MAPPEN = [
  ['', [['Beleidskompasformulier','f:werk']]],
  ['01 Starten', [['Startnotitie','startscan']]],
  ['02 Belanghebbenden en kennis', [['Actorenkaart','actoren'], ['Sessievoorbereiding','sessie'], ['Sessieverslag','verslag'], ['Gespreksvragen','oefengesprek'], ['Rapportenvergelijking','rapporten'], ['Kennisscan','kennisscan']]],
  ['03 Probleem en doel', [['Probleem en doel','probleem'], ['Claimcheck','claimcheck'], ['Doelen','doelen'], ['Gedrag','gedrag']]],
  ['04 Opties', [['Opties','opties'], ['Vragen voor de jurist','jurist'], ['Uitvoeringslessen','uitvoeringslessen']]],
  ['05 Gevolgen', [['Expertinbreng','bundelen'], ['Aanvullende gevolgen','extra'], ['Doenvermogen','doenvermogen'], ['Regeldruk','regeldruk']]],
  ['06 Voorkeursoptie', [['Beslisnota','f:nota'], ['Beleidskeuzes uitgelegd','f:keuzes'], ['Memorie van toelichting','f:mvt'], ['Consistentiecheck','consistentie'], ['Tegenspraak','tegenspraak'], ['Begrijpelijke taal','taal'], ['Monitorplan','monitor']]],
  ['07 Consultatie en toetsen', [['Formulier internetconsultatie','f:consultatie'], ['Consultatie-analyse','consultatie'], ['Verwerking adviezen','adviezen']]],
  ['08 Dossiergeheugen', [['Besluiten, aannames en bronnen','geheugen']]]
];
const list = path => get(path) || [];
const FILLED = {
  startscan: () => !!(S.d.aanleiding || S.d.weten || get('t.startscan.besluit') || Object.values(get('t.startscan.q') || {}).some(v => v !== 'onbekend')),
  sessie: () => !!(list('t.sessie.actoren').length || get('t.sessie.datum')),
  rapporten: () => list('t.rapporten.list').some(r => r.titel || r.tekst),
  probleem: () => !!(S.d.probleem || S.d.oorzaken || S.d.gevolgenProbleem || S.d.doelStrategisch || S.d.doelSpecifiek),
  claimcheck: () => list('t.claimcheck.items').length > 0,
  opties: () => list('t.opties.list').some(o => o.theorie || o.aanname || (o.naam && o.naam !== 'Niets doen')),
  bundelen: () => list('t.bundelen.list').some(e => (e.items || []).some(i => i.t)),
  extra: () => list('t.extra.items').length > 0,
  doenvermogen: () => list('t.doenvermogen.list').some(s => s.wat),
  consistentie: () => list('t.consistentie.list').some(d => d.tekst),
  tegenspraak: () => Object.values(get('t.tegenspraak.a') || {}).some(a => a && (a.s || a.t)),
  adviezen: () => list('t.adviezen.list').some(p => p.punt),
  taal: () => !!(get('t.taal.oud') || get('t.taal.nieuw')),
  ...Object.fromEntries(Object.keys(RIJEN).map(id => [id, () => gevuldeRijen(id).length > 0]))
};
function mdToBlocks(src){
  const L = String(src || '').split('\n'), out = [], clean = s => s.replace(/\*\*/g, '').trim(); let i = 0;
  while (i < L.length){
    const l = L[i];
    if (/^\s*\|.*\|\s*$/.test(l)){
      const rows = [];
      while (i < L.length && /^\s*\|.*\|\s*$/.test(L[i])){ if (!/^\s*\|[\s:|-]+\|\s*$/.test(L[i])) rows.push(L[i].trim().slice(1, -1).split('|').map(clean)); i++; }
      if (rows.length){ const n = Math.max(...rows.map(r => r.length)); out.push(['table', rows.map(r => r.concat(Array(n - r.length).fill('')))]); }
      continue;
    }
    if (/^#{1,6}\s/.test(l)) out.push(['h2', clean(l.replace(/^#+\s/, ''))]);
    else if (/^\s*[-*•]\s/.test(l)){ const item = clean(l.replace(/^\s*[-*•]\s/, '')), last = out[out.length - 1]; if (last && last[0] === 'ul') last[1].push(item); else out.push(['ul', [item]]); }
    else if (l.trim()) out.push(['p', clean(l)]);
    i++;
  }
  return out;
}
const kop = () => ['p', `Dossier: ${S.d.naam || 'zonder naam'}${S.d.team ? ' · ' + S.d.team : ''} · Stand: ${today().toLocaleDateString('nl-NL', {day:'numeric', month:'long', year:'numeric'})} · Concept${S.voorbeeld ? ' · VERZONNEN VOORBEELD' : ''}`];
function answerBlocks(id){ const a = String(get(`t.${id}.antwoord`) || '').trim(); return a ? [['h2','Antwoord van de AI-tool (nog te controleren)'], ...mdToBlocks(a)] : []; }
/* Formulieren zijn eindproducten: daar komt geen AI-antwoord in, en de consultatieversie krijgt geen werkregel. */
const isForm = key => key === 'werk' || key === 'consultatie';
function toolDoc(id){
  const [title, ...rest] = TOOLS[id].report();
  const publiek = (id === 'formulier' && get('t.formulier.variant') === 'ic') || (id === 'bron' && get('t.bron.format') === 'consultatie');
  const form = id === 'formulier' || (id === 'bron' && isForm(get('t.bron.format')));
  const line = publiek ? (S.voorbeeld ? [['p', 'VERZONNEN VOORBEELD']] : []) : [kop()];
  return [title, ...line, ...rest, ...(form ? [] : answerBlocks(id))];
}

/* Reken op een kopie, zodat opslaan niets aan het dossier verandert. */
function onCopy(fn){
  const keep = S; S = JSON.parse(JSON.stringify(S));
  try { ORDER.forEach(id => { if (!get('t.' + id)) set('t.' + id, {}); TOOLS[id].init && TOOLS[id].init(); }); return fn(); }
  finally { S = keep; }
}
function dossierDocs(){
  return onCopy(() => { const docs = MAPPEN.flatMap(([map, items]) => items.map(([naam, src]) => {
    let blocks, filled;
    if (src.startsWith('f:')){
      const key = src.slice(2), format = FORMATS[key];
      filled = format.velden.some(v => S.d[v]);
      blocks = format.blocks();
      if (key !== 'consultatie') blocks.splice(1, 0, kop()); else if (S.voorbeeld) blocks.splice(1, 0, ['p', 'VERZONNEN VOORBEELD']);
      if (!isForm(key) && get('t.bron.format') === key) blocks.push(...answerBlocks('bron'));
    } else {
      filled = FILLED[src]() || answerBlocks(src).length > 0;
      blocks = filled ? toolDoc(src) : [['h1', naam], kop(), ['p', `[ONTBREEKT: nog niet ingevuld. Vul hulpmiddel ${TOOLS[src].nr} in de werkbank in en sla opnieuw op]`]];
    }
    return {map, naam, blocks, filled, gaten:(blocksToText(blocks).match(/\[ONTBREEKT/g) || []).length};
  }));
    const notes = answerBlocks('formulier');
    if (notes.length) docs.push({map:'06 Voorkeursoptie', naam:'AI-opmerkingen bij het formulier', blocks:[['h1','AI-opmerkingen bij het formulier'], kop(), ...notes], filled:true, gaten:0});
    return docs;
  });
}
const docStatus = d => !d.filled ? 'nog leeg' : d.gaten ? `ingevuld, ${d.gaten} ${d.gaten === 1 ? 'gat' : 'gaten'}` : 'ingevuld';
function overviewDoc(docs){
  return [['h1', 'Dossieroverzicht: ' + (S.d.naam || 'zonder naam')], kop(),
    ['p', 'Verder werken? Open werkbestand.json uit deze map in de Beleidskompas-werkbank. Wijzigingen die je in Word maakt, komen niet terug in de werkbank.'],
    ['h2','Documenten'], ['table', [['Map','Document','Stand'], ...docs.map(d => [d.map || '(hoofdmap)', d.naam, docStatus(d)])], [35, 40, 25]],
    ['link', 'Het Beleidskompas op kcbr.nl', KC],
    ...DOSSIER.flatMap(([g, fields]) => [['h2', g], ['table', [['Onderdeel','Inhoud'], ...fields.map(([k, l]) => [l, S.d[k] || `[ONTBREEKT: ${l.toLowerCase()}]`])], [28, 72]]])];
}

let skipEmpty = false, lastSaved = '';
/* Windows-veilige naam: geen verboden tekens, geen punt of spatie aan het eind, geen gereserveerde namen (CON, NUL, COM1 …). */
const veilig = s => { const n = String(s).replace(/[\\/:*?"<>|#%&{}\[\]\x00-\x1f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60).replace(/[. ]+$/, '').replace(/^\.+/, '') || 'Dossier'; return /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(\..*)?$/i.test(n) ? n + ' dossier' : n; };
function folderFiles(metPad = true){
  const docs = dossierDocs().filter(d => d.filled || !skipEmpty);
  const bron = bronnen().filter(x => x.file).map(x => [BRONMAP + bestandsNaam(x.r, x.i), x.file.bytes]);
  const files = [['00 Dossieroverzicht.docx', docxBytes(overviewDoc(docs), '', metPad)], ...bron,
    ...docs.map(d => [d.map ? `${d.map}/${d.naam}.docx` : `00 ${d.naam}.docx`, docxBytes(d.blocks, d.map ? '../' : '', metPad)])];
  /* Zo herkent de werkbank na uitpakken welke bestanden niet in Word zijn aangepast. */
  const geschreven = Object.fromEntries(files.map(([pad, data]) => [pad, vingerafdruk(data)]));
  return [...files, ['werkbestand.json', new TextEncoder().encode(werkbestandTekst({...S, geschreven}))]];
}
const canPickFolder = () => typeof window.showDirectoryPicker === 'function' && !(window.claude && window.claude.use) && window.self === window.top;
async function writeFolder(){
  if (!doelMap()){
    const plek = await kiesMap();
    if (plek === false) toast('Je werkplek laat geen map kiezen. Gebruik Download als zip.', 8000);
    if (!plek || !await zetDossierOpSchijf(plek)) return;
  }
  let aantal = 0;
  const gelukt = await inDeMap(async dir => {
    await laadBestanden();
    const files = folderFiles().filter(f => f[0] !== 'werkbestand.json');
    for (const [pad, data] of files){ toast(`Bezig met opslaan: ${aantal + 1} van ${files.length}`, 600000); await zetBestand(dir, pad, data); aantal++; }
    S.wordAchter = false;
    toast('Dossier opgeslagen in je map');
  });
  if (gelukt){ lastSaved = `Opgeslagen: ${aantal + 1} bestanden in ${[S.plek, S.map].filter(Boolean).join(' › ')}.`; render(); }
}
async function zipFolder(){
  const root = veilig(S.d.naam || 'Dossier');
  await laadBestanden();
  /* Stukken die alleen in de dossiermap staan, zitten niet in deze zip; daar dan ook geen link naar. */
  const bytes = zipBytes(folderFiles(false).map(([p, data]) => [root + '/' + p, data]));
  if (await saveFile(`${slug()}-dossier.zip`, new Blob([bytes], {type:'application/zip'}))){
    lastSaved = `Zip gemaakt met de map “${root}”. Pak hem uit om de mappen te krijgen (in Windows: rechtsklik, Alles uitpakken).`;
    persist(true); render();
  }
}

function renderOpslaan(){
  const docs = dossierDocs(), shown = docs.filter(d => d.filled || !skipEmpty);
  const root = veilig(S.d.naam || 'Dossier'), pick = canPickFolder();
  const file = (name, status, cls) => `<li><span>${esc(name)}</span>${status ? ` <span class="tag ${cls}">${status}</span>` : ''}</li>`;
  const tree = `<ul class="tree"><li><strong>${esc(root)}/</strong><ul>${file('00 Dossieroverzicht.docx')}${shown.filter(x => !x.map).map(x => file('00 ' + x.naam + '.docx', docStatus(x), !x.filled ? '' : x.gaten ? 'warn' : 'good')).join('')}
    ${MAPPEN.filter(m => m[0]).map(([map]) => { const d = shown.filter(x => x.map === map); const n = map.startsWith('02') ? reports().filter(r => r.bestand).length : 0; return d.length || n ? `<li><strong>${esc(map)}/</strong><ul>${d.map(x => file(x.naam + '.docx', docStatus(x), !x.filled ? '' : x.gaten ? 'warn' : 'good')).join('')}${n ? file('Bronnen/', n === 1 ? '1 document' : n + ' documenten', '') : ''}</ul></li>` : ''; }).join('')}
    ${file('werkbestand.json', 'om later verder te werken', '')}</ul></li></ul>`;
  return `<style>.tree,.tree ul{list-style:none;margin:0;padding-left:0}.tree ul{padding-left:18px;border-left:1px solid var(--line);margin-left:4px}.tree li{padding:2px 0;overflow-wrap:anywhere}</style>
  <div class="toolhead"><h1>Sla je dossier op als Word</h1><p>Elke stap van het Beleidskompas wordt een map met Word-documenten. Wat nog ontbreekt, is in Word geel gemarkeerd.</p></div>
  <div class="cols"><section class="panel"><h2>Opslaan</h2>
    ${pick ? `<div class="btns"><button class="btn primary" data-act="writeFolder">${doelMap() ? 'Bewaar in de map van dit dossier' : 'Kies een plek en bewaar'}</button></div><span class="help">Het dossier heeft daar een eigen map. Heb je een bestand in Word aangepast, dan blijft het staan en komt de nieuwe versie ernaast.</span>${dossierMapRegel()}` : ''}
    <div class="btns"><button class="btn${pick ? '' : ' primary'}" data-act="zipFolder">Download als zip</button></div>
    <span class="help">${pick ? 'Lukt een map kiezen niet op je werkplek, gebruik dan de zip.' : 'De zip bevat de mappenstructuur. Pak hem uit in je map beleidskompas. Rechtstreeks in die map opslaan kan met het losse HTML-bestand in Edge of Chrome.'}</span>
    <label style="display:flex;gap:8px"><input type="checkbox" data-act="toggleSkip"${skipEmpty ? ' checked' : ''}> <span>Lege documenten overslaan</span></label>
    ${lastSaved ? flags([['good', esc(lastSaved)]]) : ''}
    <span class="help">${pick ? 'Daarna houdt de werkbank deze documenten vanzelf bij, behalve wat je in Word hebt aangepast. ' : ''}Wijzigingen die je in Word maakt, komen niet terug in de werkbank.</span></section>
  <section class="panel"><h2>Dit komt erin</h2>${tree}</section></div>`;
}

Object.assign(ACTIONS, {
  async create(){
    const naam = $('#new-naam').value.trim();
    if (!naam){ $('#new-naam').focus(); return toast('Geef het dossier eerst een naam.'); }
    /* De verkenner (of de toestemmingsvraag) moet direct uit de klik komen, dus vóór al het andere. */
    const vast = canPickFolder() ? MAP : null;
    if (vast){
      if (!await toegang(true, vast)) return toast('Zonder toegang tot de map kan het dossier er niet in. Probeer het opnieuw of kies een andere map.', 8000);
      try { await vast.keys().next(); }
      catch(e){
        if (e.name === 'NotFoundError'){ await vergeetMap(); herteken(); }
        return toast(`De map ${vast.name} is niet te vinden of te lezen. Kies een andere map; je dossier is nog niet aangemaakt.`, 9000);
      }
    }
    const plek = vast || (canPickFolder() ? await kiesMap() : false);
    if (plek === null) return toast('Geen map gekozen: het dossier is nog niet aangemaakt.', 6000);
    const next = emptyState();
    next.d.naam = naam; next.dirty = true;
    switchTo(next, false, async () => {
      go('#kompas');
      if (plek){ if (await zetDossierOpSchijf(plek, !!vast)){ render(); toast('Dossier en mappen aangemaakt', 6000); } }
      else toast(canPickFolder() ? 'Je werkplek laat geen map kiezen. Het dossier staat alleen in deze browser.' : 'Dossier gemaakt', 7000);
    });
  },
  example(){ switchTo(exampleState(), false, () => go('#kompas')); },
  openArch(b){ const a = loadArch().find(x => x.id === b.dataset.id); if (a) switchTo(a, true, () => { go('#kompas'); toast('Dossier geopend'); }); },
  delArch(b){ armed('arch' + b.dataset.id, () => { const weg = loadArch().find(x => x.id === b.dataset.id); saveArch(loadArch().filter(x => x.id !== b.dataset.id)); vergeetDossierMap(b.dataset.id); if (weg) ruimOp(((weg.t.rapporten || {}).list || []).map(r => r.bestand)); render(); }); },
  writeFolder, zipFolder,
  toggleSkip(b){ skipEmpty = b.checked; lastSaved = ''; render(); }
});
