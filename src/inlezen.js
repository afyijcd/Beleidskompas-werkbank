/* ---------- een dossier inlezen van werkbestand.json en/of zip ----------
   Is er een vaste map, dan krijgt het dossier daar een eigen map met alles erin: het werkbestand, de zip en de
   documenten uit de zip. De browser kan niet echt verplaatsen. Daarom: eerst kopiëren, dan nalezen, en pas daarna met
   een knop de originelen verwijderen. Bestaande mappen worden nooit gebruikt of overschreven. */
let ingelezen = null; /* {id, plek, aantal, zip, originelen:[{naam, handle, grootte, tijd, kopie}], losJson} */
const isWerkbestand = o => !!(o && o.v === 1 && o.d && o.t);
const zipDelen = pad => { const d = pad.split('/'); return d.every(x => x && !/^\.+$|[\\:*?"<>|\x00-\x1f]|[. ]$/.test(x)) ? d : null; };
class InleesFout extends Error {}

/* Haalt het werkbestand en de losse documenten uit de keuze; zegt het als bestanden niet bij elkaar horen. */
async function leesKeuze(items){
  const uit = {json:null, zip:null, wb:null, documenten:[]};
  for (const it of items){
    if (/\.zip$/i.test(it.file.name)){ if (uit.zip) throw new InleesFout('Kies één dossier tegelijk: één werkbestand en één zip.'); uit.zip = it; }
    else { if (uit.json) throw new InleesFout('Kies één dossier tegelijk: één werkbestand en één zip.'); uit.json = it; }
    it.bytes = new Uint8Array(await it.file.arrayBuffer());
  }
  if (uit.json){
    try { uit.wb = JSON.parse(new TextDecoder().decode(uit.json.bytes)); } catch(e) {}
    if (!isWerkbestand(uit.wb)) throw new InleesFout('Dit is geen dossierbestand van de werkbank.');
  }
  if (uit.zip){
    let inhoud;
    try { inhoud = await uitpakken(uit.zip.bytes, () => true, true); } catch(e) { throw new InleesFout('De zip is niet te lezen. Is hij helemaal gedownload?'); }
    const plek = Object.keys(inhoud).filter(n => /(^|\/)werkbestand\.json$/.test(n)).sort((a, b) => a.split('/').length - b.split('/').length)[0];
    let wb = null;
    if (plek){ try { wb = JSON.parse(new TextDecoder().decode(inhoud[plek])); } catch(e) {} }
    if (!isWerkbestand(wb)){ if (!uit.wb) throw new InleesFout('In deze zip zit geen dossier van de werkbank.'); }
    else {
      const zelfde = !uit.wb || (uit.wb.id && wb.id ? uit.wb.id === wb.id : (uit.wb.d.naam || '') === (wb.d.naam || ''));
      if (!zelfde) throw new InleesFout(`Deze zip hoort bij een ander dossier (“${wb.d.naam || 'zonder naam'}”). Kies het werkbestand en de zip van hetzelfde dossier.`);
      const begin = plek.slice(0, -'werkbestand.json'.length);
      uit.documenten = Object.keys(inhoud).filter(n => n.startsWith(begin) && n !== plek && !n.endsWith('/')).map(n => [zipDelen(n.slice(begin.length)), inhoud[n]]).filter(x => x[0]);
      if (uit.wb) uit.wb.geschreven = {...wb.geschreven, ...uit.wb.geschreven}; else uit.wb = wb;
    }
  }
  if (!uit.wb) throw new InleesFout('Kies werkbestand.json of de zip van een dossier.');
  return uit;
}

async function leesIn(items){
  if (schrijft) return toast('Nog bezig met opslaan.');
  let k;
  try { k = await leesKeuze(items); }
  catch(e){ return toast(e instanceof InleesFout ? e.message : 'Het bestand is niet te lezen.', 9000); }
  const merk = vingerafdruk((k.json || k.zip).bytes), o = losVanVerplaatst(k.wb);
  if (!canPickFolder() || !MAP || !await toegang(false, MAP)){
    return switchTo(o, false, () => { go('#kompas'); toast(k.zip && k.documenten.length ? 'Dossier geopend in deze browser. De Word-documenten staan nog in de zip.' : 'Dossier geopend', k.zip ? 8000 : undefined); });
  }
  const vast = MAP;
  let dir = null;
  schrijft = true;
  try {
    while (autoLoopt) await autoLoopt;
    /* Staat het gekozen werkbestand al in een map binnen de vaste map, dan hoeft er niets te verhuizen. */
    const pad = k.json && k.json.handle ? await vast.resolve(k.json.handle) : null;
    if (pad && pad.length > 1){
      let h = vast; for (const d of pad.slice(0, -1)) h = await h.getDirectoryHandle(d);
      const wb = pad[pad.length - 1] === 'werkbestand.json' && await leesWerkbestand(h);
      if (wb){
        schrijft = false; uitMap = [{map:h.name, wb, h, plek:[vast.name, ...pad.slice(0, -2)].join(' › ')}]; openUitMap(0);
        return toast(`Dit dossier stond al in ${[vast.name, ...pad.slice(0, -1)].join(' › ')} en is daar geopend.${k.zip ? ' De zip is niet verplaatst.' : ''}`, 9000);
      }
    }
    const bezet = new Set([S.id, ...loadArch().map(x => x.id)]);
    for await (const [naam, h] of vast.entries()){
      if (h.kind !== 'directory') continue;
      const wb = await leesWerkbestand(h); if (!wb) continue;
      if (wb.ingelezen === merk && !wb.verplaatst){
        schrijft = false; uitMap = [{map:naam, wb, h}]; openUitMap(0);
        return toast(`Dit bestand had je al ingelezen. Het dossier in ${vast.name} › ${naam} is geopend; er is niets dubbel neergezet.`, 9000);
      }
      bezet.add(wb.id);
    }
    if (!o.id || bezet.has(o.id)) o.id = newId();

    dir = await nieuweMapIn(vast, veilig(o.d.naam || 'Dossier'));
    toast('Bezig met inlezen…', 600000);
    for (const [map] of MAPPEN) if (map) await dir.getDirectoryHandle(map, {create:true});
    for (const [delen, bytes] of k.documenten){
      const naam = delen[delen.length - 1];
      await zetEnControleer(await onderMap(dir, delen.slice(0, -1).join('/')), naam, bytes);
    }
    let zipNaam = '';
    if (k.zip){
      zipNaam = k.zip.file.name;
      for (let n = 2; await leesBestand(dir, zipNaam); n++) zipNaam = k.zip.file.name.replace(/\.zip$/i, ` ${n}.zip`);
      await zetEnControleer(dir, zipNaam, k.zip.bytes);
    }
    Object.assign(o, {map:dir.name, plek:vast.name, ingelezen:merk, bewaard:new Date().toISOString(), dirty:false, mapAchter:false, wordAchter:false});
    await zetEnControleer(dir, 'werkbestand.json', new TextEncoder().encode(werkbestandTekst(o)));
    await koppelDossierMap(o.id, dir);
    const origineel = (it, kopie) => ({naam:it.file.name, handle:it.handle, grootte:it.file.size, tijd:it.file.lastModified, kopie});
    ingelezen = {id:o.id, plek:`${vast.name} › ${dir.name}`, aantal:k.documenten.length, zip:zipNaam, losJson:!k.zip,
      originelen:[k.json && origineel(k.json, 'werkbestand.json'), k.zip && origineel(k.zip, zipNaam)].filter(Boolean)};
  } catch(e){
    /* Deze map is zojuist door de werkbank zelf gemaakt en bevat alleen kopieën. */
    if (dir) try { await vast.removeEntry(dir.name, {recursive:true}); } catch(e2) {}
    return toast(`Inlezen in de map ${vast.name} is niet gelukt. Je originele bestanden zijn niet veranderd. Bestaat de map nog en is er ruimte? Kies anders een andere map.`, 12000);
  } finally { schrijft = false; }
  switchTo(o, false, () => { go('#kompas'); toast(`Dossier ingelezen in ${ingelezen.plek}`, 8000); });
}
async function zetEnControleer(dir, naam, bytes){
  await schrijfBestand(dir, naam, bytes);
  const terug = await leesBestand(dir, naam);
  if (!terug || vingerafdruk(terug) !== vingerafdruk(bytes)) throw new Error('kopie klopt niet');
}

/* ---------- melding met de knop om de originelen op te ruimen ---------- */
function inleesRegel(){
  const n = ingelezen; if (!n || n.id !== S.id) return '';
  const wat = ['het werkbestand', n.zip && 'de zip', n.aantal && `${n.aantal} ${n.aantal === 1 ? 'document' : 'documenten'} uit de zip`].filter(Boolean);
  const lijst = wat.length > 1 ? wat.slice(0, -1).join(', ') + ' en ' + wat[wat.length - 1] : wat[0];
  let tekst = `Alles staat bij elkaar in <strong>${esc(n.plek)}</strong>: ${lijst}. `;
  if (!n.originelen.length) return flags([['good', tekst + 'De originelen zijn verwijderd van hun oude plek.']]);
  const namen = n.originelen.map(x => `<strong>${esc(x.naam)}</strong>`).join(' en '), een = n.originelen.length === 1;
  const kan = n.originelen.every(x => x.handle && x.handle.remove);
  tekst += kan ? `Op de oude plek ${een ? 'staat' : 'staan'} nog ${namen}. De browser vraagt om toestemming voor het verwijderen; ${een ? 'het gaat' : 'ze gaan'} niet naar de prullenbak.${n.losJson ? ' Stond het werkbestand in een dossiermap met Word-documenten? Laat het dan staan.' : ''} <button class="btn small" data-act="ruimOriginelen">Verwijder ${een ? 'het origineel' : 'de originelen'}</button>`
    : `De browser mag ${namen} op de oude plek niet verwijderen. Dat kun je zelf doen in de verkenner.`;
  return flags([['good', tekst]]);
}
async function ruimOriginelen(){
  const n = ingelezen, dir = n && DOSSIERMAPPEN[n.id]; if (!dir || n.bezig) return;
  n.bezig = true;
  let reden = '';
  try {
    for (const x of [...n.originelen]){
      try {
        if (await x.handle.requestPermission({mode:'readwrite'}) !== 'granted'){ reden = 'Zonder toestemming blijft het origineel staan.'; break; }
        const nu = await x.handle.getFile();
        if (nu.size !== x.grootte || nu.lastModified !== x.tijd){ reden = `${x.naam} is intussen veranderd en blijft daarom staan.`; continue; }
        const kopie = await leesBestand(dir, x.kopie);
        if (!kopie || (x.kopie !== 'werkbestand.json' && vingerafdruk(kopie) !== vingerafdruk(new Uint8Array(await nu.arrayBuffer())))){ reden = `De kopie van ${x.naam} is niet meer in orde. Het origineel blijft staan.`; continue; }
        await x.handle.remove();
      } catch(e){
        if (e.name === 'SecurityError'){ reden = 'Klik nog een keer om ook het volgende bestand te verwijderen.'; break; }
        if (e.name !== 'NotFoundError'){ reden = `${x.naam} kon niet worden verwijderd. Verwijder het zelf in de verkenner.`; continue; }
      }
      n.originelen.splice(n.originelen.indexOf(x), 1);
    }
  } finally { n.bezig = false; }
  if (current.id === 'kompas') herteken();
  toast(reden || 'De originelen zijn verwijderd', 8000);
}

function inleesPaneel(){
  const map = canPickFolder(), kiest = map && typeof window.showOpenFilePicker === 'function';
  const uitleg = map && MAP ? `Kies <strong>werkbestand.json</strong>, de <strong>zip</strong> van het dossier, of allebei tegelijk (met Ctrl). Het dossier krijgt een eigen map in <strong>${esc(MAP.name)}</strong>, met alles erin.`
    : 'Kies <strong>werkbestand.json</strong> of de <strong>zip</strong> van het dossier.' + (map ? ' Kies eerst je map, dan komt alles daar netjes bij elkaar te staan. Anders opent het dossier alleen in deze browser.' : '');
  const cls = map ? '' : ' primary';
  return `<section class="panel"><h2>Uit een werkbestand of zip</h2><span class="help">${uitleg}</span><div class="btns">${map && !MAP ? '<button class="btn" data-act="kiesVasteMap">Kies je map</button>' : ''}${kiest && MAP ? '<button class="btn" data-act="kiesBestanden">Kies de bestanden</button>' : `<label class="btn${cls}" for="file-open" tabindex="0" role="button" id="lbl-open">Kies de bestanden</label>`}</div></section>`;
}
Object.assign(ACTIONS, {
  ruimOriginelen,
  async kiesBestanden(){
    if (MAP){
      const had = await toegang(false, MAP);
      if (!had && !await toegang(true, MAP)) return toast('Zonder toegang tot je map kan het dossier er niet in. Probeer het opnieuw of kies een andere map.', 8000);
      if (!had && navigator.userActivation && !navigator.userActivation.isActive) return toast('Toegang is gegeven. Klik nog een keer om de bestanden te kiezen.', 8000);
    }
    let handles;
    try { handles = await window.showOpenFilePicker({multiple:true, id:'beleidskompas-in', startIn:'downloads', types:[{description:'Werkbestand of zip van een dossier', accept:{'application/json':['.json'], 'application/zip':['.zip']}}]}); }
    catch(e){ if (e.name !== 'AbortError') $('#file-open').click(); return; }
    let items;
    try { items = await Promise.all(handles.map(async handle => ({handle, file:await handle.getFile()}))); } catch(e){ return toast('Het bestand is niet te lezen.', 8000); }
    leesIn(items);
  }
});
