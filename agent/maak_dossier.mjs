/* Zet de invulling van de agent om in een dossier: werkbestand.json, alle Word-documenten in mappen en een zip.

     node agent/maak_dossier.mjs invulling.json uitvoermap     controleren en maken
     node agent/maak_dossier.mjs --controle invulling.json     alleen controleren
     node agent/maak_dossier.mjs --keuzes                      alle toegestane velden en keuzes

   De documenten komen uit de code van de werkbank zelf (dist/beleidskompas-werkbank.html), zodat ze gelijk zijn
   aan "Opslaan als Word". Dit script roept geen AI aan en verstuurt niets. Alleen Node nodig, geen pakketten. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const hier = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const optie = naam => { const i = args.indexOf(naam); return i < 0 ? null : args.splice(i, 2)[1]; };
const vlag = naam => { const i = args.indexOf(naam); return i >= 0 && !!args.splice(i, 1); };
/* In de repository staat de werkbank in dist/; in het uploadpakket staat alleen de code ernaast. */
const werkbankPad = optie('--werkbank') || [path.join(hier, 'werkbank.js'), path.join(hier, '../dist/beleidskompas-werkbank.html'), path.join(hier, 'beleidskompas-werkbank.html')].find(p => fs.existsSync(p));
const alleenKeuzes = vlag('--keuzes'), alleenControle = vlag('--controle');

/* ---------- de werkbank laden zonder browser ---------- */
function laadWerkbank(pad){
  if (!pad) throw new Error('De werkbank is niet gevonden. Geef het pad op met --werkbank.');
  const html = fs.readFileSync(pad, 'utf8');
  const code = pad.endsWith('.js') ? html : [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('const TOOLS = {}'));
  if (!code) throw new Error('Geen werkbank gevonden in ' + pad);
  const zonderStart = code.replace(/\nboot\(\);\s*$/, '\n');
  if (zonderStart === code) throw new Error('De startregel van de werkbank is veranderd; pas maak_dossier.mjs aan.');
  const niets = () => {};
  const document = {addEventListener:niets, querySelector:() => null, querySelectorAll:() => []};
  const window = {addEventListener:niets, matchMedia:() => ({matches:false, addEventListener:niets})};
  const localStorage = {getItem:() => null, setItem:niets, removeItem:niets};
  const ctx = vm.createContext({document, window, localStorage, TextEncoder, TextDecoder, Blob, URL, setTimeout, clearTimeout, console});
  vm.runInContext(zonderStart, ctx, {filename:'werkbank.js'});
  return {ctx, doe:(js, invoer) => { ctx.__in = invoer === undefined ? undefined : JSON.stringify(invoer); return vm.runInContext(js, ctx); }};
}
const wb = laadWerkbank(werkbankPad);
const K = JSON.parse(wb.doe(`JSON.stringify({
  velden:DLABEL, vragen:Object.fromEntries(VRAGEN), soorten:SOORTEN.map(s => s[0]), instrumenten:INSTRUMENTEN, lenzen:LENZEN.map(l => l[0]), scores:SCORES.map(s => s[0]),
  sessies:Object.keys(SESSIES), actoren:ACTOREN, themas:Object.fromEntries(THEMAS.map(t => [t[0], t[2]])), richting:RICHT.map(r => r[0]), zeker:ZEKER,
  kanaal:KANAAL, misgaat:Object.fromEntries(GEVOLG_MIS), dv:DV.map(d => d[1]), claim:CLAIM_CAT.map(c => c[0]),
  tegenspraak:Object.fromEntries(ROLLEN.flatMap(([id, naam, qs]) => qs.map((q, i) => [id + i, naam + ': ' + q]))), stand:ANTW.map(a => a[0]), hulpmiddelen:ORDER,
  lijsten:Object.fromEntries(Object.entries(RIJEN).map(([id, l]) => [id, Object.fromEntries(l.map(([k, , s, o]) => [k, s === 's' ? o.map(x => x[0]) : {n:'getal', d:'datum'}[s] || 'tekst']))])),
  stappen:Object.fromEntries(ORDER.map(id => [id, [TOOLS[id].nr, TOOLS[id].titel]])), rollen:LOS.oefengesprek.rol,
  vasteRijen:VAST, los:Object.fromEntries(Object.entries(LOS).map(([id, o]) => [id, Object.keys(o)]))})`));
/* Stappen die leeg mogen blijven zonder eigen uitleg. Elke andere stap is ingevuld of staat met reden in "overgeslagen". */
K.magLeeg = {
  verslag:'Er is geen verslag van een gesprek aangeleverd. Een gesprek verzint de agent niet.',
  consultatie:'Er zijn geen reacties op een consultatie aangeleverd.',
  adviezen:'Er zijn geen adviezen aangeleverd.',
  coach:'Dit is een wegwijzer om zelf in te zoeken. Er valt niets in te vullen.'
};
if (alleenKeuzes){ console.log(JSON.stringify(K, null, 1)); process.exit(0); }

/* ---------- controle ---------- */
const BRONSOORT = {peerreviewed:'Peer-reviewed onderzoek', review:'Systematische review of meta-analyse', kennisinstelling:'Rapport van een kennisinstituut', statistiek:'Officiële statistiek', beleid:'Officieel beleidsstuk (geen onderzoek)'};
const GELEZEN = {volledig:'hele tekst', deels:'deel van de tekst', samenvatting:'alleen de samenvatting'};
const fouten = [], letop = [];
const invoerPad = args[0];
if (!invoerPad){ console.error('Gebruik: node maak_dossier.mjs invulling.json uitvoermap'); process.exit(2); }
const inv = JSON.parse(fs.readFileSync(invoerPad, 'utf8'));
const basis = path.dirname(path.resolve(invoerPad));
const {stukken = [], bronnen = [], afgevallen = [], aandacht = [], overgeslagen = {}, d = {}, t = {}} = inv;
const tekst = v => typeof v === 'string' ? v.trim() : '';
const nummers = new Set([...stukken, ...bronnen].map(x => x.nr)), gebruikt = new Set();
if (nummers.size !== stukken.length + bronnen.length) fouten.push('Een nummer van een stuk of bron komt dubbel voor.');

/* Labels: [S1], [S1, p. 3], [B2], [S1; B2], [aanname], [keuze]. Een gat is [ONTBREEKT: wat]. */
const LABEL = /\[((?:[SB]\d+(?:, [^\];]+)?(?:; )?)+|aanname|keuze)\]/g;
function labels(s, waar){
  const uit = [];
  for (const m of s.matchAll(LABEL)){
    if (m[1] === 'aanname' || m[1] === 'keuze'){ uit.push(m[1]); continue; }
    for (const deel of m[1].split('; ')){
      const nr = deel.match(/^[SB]\d+/)?.[0]; if (!nr) continue;
      if (!nummers.has(nr)) fouten.push(`${waar}: verwijst naar ${nr}, maar dat staat niet in stukken of bronnen.`);
      gebruikt.add(nr); uit.push(nr);
    }
  }
  return uit;
}
/* Elke regel laat zien waar hij vandaan komt. */
function herkomst(s, waar){
  tekst(s).split('\n').map(x => x.trim()).filter(Boolean).forEach(r => {
    const l = labels(r, waar);
    if (!l.length && !/\[ONTBREEKT: [^\]]+\]/.test(r)) fouten.push(`${waar}: geen herkomst bij “${r.slice(0, 70)}”.`);
    const zonder = r.replace(/\[[^\]]*\]/g, '').replace(/\b(19|20)\d\d\b/g, '');
    if (l.length && !l.some(x => /^[SB]\d/.test(x)) && /€|%|\d{2,}|procent|miljoen|miljard/.test(zonder)) letop.push(`${waar}: getal zonder stuk of bron in “${r.slice(0, 70)}”.`);
  });
}
const mag = (v, lijst, waar) => { if (v !== undefined && !lijst.includes(v)) fouten.push(`${waar}: “${v}” bestaat niet. Kies uit: ${lijst.map(x => x || '(leeg)').join(' | ')}`); };
const lijst = (v, waar) => { if (v === undefined) return []; if (Array.isArray(v)) return v; fouten.push(`${waar} moet een lijst zijn.`); return []; };
const kent = (o, sleutels, waar) => Object.keys(o || {}).forEach(k => { if (!sleutels.includes(k)) fouten.push(`${waar}.${k} bestaat niet in de werkbank.`); });

stukken.forEach(s => {
  if (!/^S\d+$/.test(s.nr || '')) fouten.push(`Stuk “${s.titel}”: nr moet S1, S2, … zijn.`);
  if (!tekst(s.titel)) fouten.push(`${s.nr}: titel ontbreekt.`);
  if (!tekst(s.kern)) fouten.push(`${s.nr}: kern (korte samenvatting) ontbreekt.`);
  if (s.bestand && !fs.existsSync(path.resolve(basis, s.bestand))) fouten.push(`${s.nr}: bestand niet gevonden: ${s.bestand}`);
});
bronnen.forEach(b => {
  const waar = b.nr || b.titel;
  if (!/^B\d+$/.test(b.nr || '')) fouten.push(`Bron “${b.titel}”: nr moet B1, B2, … zijn.`);
  ['titel', 'auteurs', 'jaar', 'uitgave', 'kern', 'beperking'].forEach(k => { if (!String(b[k] ?? '').trim()) fouten.push(`${waar}: ${k} ontbreekt.`); });
  mag(b.soort || '', Object.keys(BRONSOORT), waar + '.soort'); mag(b.gelezen || '', Object.keys(GELEZEN), waar + '.gelezen');
  if (['peerreviewed', 'review'].includes(b.soort) && !/^10\.\d{4,9}\/\S+$/.test(b.doi || '')) fouten.push(`${waar}: wetenschappelijke bron zonder geldige DOI.`);
  if (!b.doi && !/^https:\/\//.test(b.url || '')) fouten.push(`${waar}: DOI of https-adres ontbreekt.`);
  if (/10\.(1101|64898|31234|21203|2139|48550|20944)\//.test((b.doi || '') + '/')) fouten.push(`${waar}: dit is een preprint. Zet hem bij afgevallen of zoek de gepubliceerde versie.`);
  const c = b.controle || {};
  if (!/^https:\/\//.test(c.via || '') || !/^\d{4}-\d\d-\d\d$/.test(c.datum || '')) fouten.push(`${waar}: controle ontbreekt (via: het geopende adres, datum: jjjj-mm-dd).`);
  if (!c.klopt) fouten.push(`${waar}: controle.klopt is niet waar. Een bron waarvan titel, auteurs en jaar niet zijn nagekeken, mag er niet in.`);
  if (!tekst(c.intrekking)) fouten.push(`${waar}: controle.intrekking ontbreekt (bijvoorbeeld “geen intrekking gevonden in Crossref”).`);
});

if (!tekst(d.naam)) fouten.push('d.naam (naam van het dossier) ontbreekt.');
Object.entries(d).forEach(([k, v]) => {
  if (k !== 'naam' && !K.velden[k]) return fouten.push(`d.${k} bestaat niet in de werkbank.`);
  if (typeof v !== 'string') return fouten.push(`d.${k} moet tekst zijn.`);
  if (!['naam', 'team', 'aanleidingType'].includes(k)) herkomst(v, 'd.' + k);
});
kent(t, K.hulpmiddelen.concat('formulier'), 't');
const scan = t.startscan || {};
kent(scan, ['q', 'besluit', 'soort', 'antwoord'], 't.startscan'); kent(scan.q, Object.keys(K.vragen), 't.startscan.q');
Object.entries(scan.q || {}).forEach(([k, v]) => mag(v, ['ja', 'nee', 'onbekend'], 't.startscan.q.' + k));
mag(scan.soort, K.soorten, 't.startscan.soort');
if (scan.besluit && !/^\d{4}-\d\d-\d\d$/.test(scan.besluit)) fouten.push('t.startscan.besluit moet jjjj-mm-dd zijn.');
const sessie = t.sessie || {};
kent(sessie, ['type', 'duur', 'start', 'datum', 'actoren', 'antwoord'], 't.sessie');
mag(sessie.type, K.sessies, 't.sessie.type'); mag(sessie.duur, ['60', '90', '120', '180'], 't.sessie.duur');
lijst(sessie.actoren, 't.sessie.actoren').forEach(a => mag(a, K.actoren, 't.sessie.actoren'));
const rap = t.rapporten || {};
kent(rap, ['vragen', 'cel', 'antwoord'], 't.rapporten');
const vragen = tekst(rap.vragen).split('\n').filter(x => x.trim());
Object.entries(rap.cel || {}).forEach(([k, v]) => { const m = k.match(/^(\d+)_([SB]\d+)$/); if (!m || +m[1] >= vragen.length || !nummers.has(m[2])) fouten.push(`t.rapporten.cel.${k}: gebruik vraagnummer (vanaf 0) en nummer van het stuk, zoals 0_S1.`); else gebruikt.add(m[2]); });
kent(t.probleem, ['doel', 'antwoord'], 't.probleem');
const regels = k => tekst(d[k]).split('\n').filter(x => x.trim()).length;
Object.keys((t.probleem || {}).doel || {}).forEach(k => { const m = k.match(/^([og])(\d+)$/); if (!m || +m[2] >= regels(m[1] === 'o' ? 'oorzaken' : 'gevolgenProbleem')) fouten.push(`t.probleem.doel.${k}: hoort bij geen regel van oorzaken (o0, o1 …) of gevolgenProbleem (g0, g1 …).`); });
lijst((t.claimcheck || {}).items, 't.claimcheck.items').forEach((c, i) => {
  const waar = `t.claimcheck.items.${i}`; kent(c, ['t', 'k', 'bron'], waar); mag(c.k || '', K.claim, waar + '.k');
  if (!tekst(c.t)) fouten.push(waar + ': bewering ontbreekt.');
  if (c.k === 'bron' && !labels(tekst(c.bron), waar).some(x => /^[SB]/.test(x))) fouten.push(waar + ': “onderbouwd met bron” zonder [S..] of [B..].'); else if (c.k !== 'bron') labels(tekst(c.bron), waar);
});
lijst((t.opties || {}).list, 't.opties.list').forEach((o, i) => {
  const waar = `t.opties.list.${i}`; kent(o, ['naam', 'soort', 'theorie', 'aanname', ...K.lenzen], waar); mag(o.soort || '', K.instrumenten, waar + '.soort');
  K.lenzen.forEach(l => mag(o[l], K.scores, waar + '.' + l)); if (tekst(o.theorie)) herkomst(o.theorie, waar + '.theorie');
});
lijst((t.bundelen || {}).list, 't.bundelen.list').forEach((e, i) => {
  const waar = `t.bundelen.list.${i}`; kent(e, ['code', 'uit', 'items'], waar);
  if (!['Stukken', 'Literatuur'].includes(e.code) && !stukken.some(s => s.nr === e.uit)) fouten.push(`${waar}: “${e.code}” lijkt een deskundige. Dat mag alleen met uit: het stuk (S..) waarin die inbreng staat. Gebruik anders Stukken of Literatuur.`);
  lijst(e.items, waar + '.items').forEach((x, j) => { const w = `${waar}.items.${j}`; mag(x.th, Object.keys(K.themas), w + '.th'); mag(x.r, K.richting, w + '.r'); mag(x.z, K.zeker, w + '.z'); herkomst(x.t, w); });
});
kent(t.extra, ['items', 'genoemd', 'antwoord'], 't.extra');
lijst((t.extra || {}).items, 't.extra.items').forEach((x, i) => { if (x.o) fouten.push(`t.extra.items.${i}: laat het oordeel (o) leeg; dat is aan de gebruiker.`); });
lijst((t.extra || {}).genoemd, 't.extra.genoemd').forEach(x => mag(x, Object.keys(K.themas), 't.extra.genoemd'));
kent(t.doenvermogen, ['persoon', 'list', 'dv', 'antwoord'], 't.doenvermogen');
lijst((t.doenvermogen || {}).list, 't.doenvermogen.list').forEach((s, i) => { const w = `t.doenvermogen.list.${i}`; kent(s, ['wat', 'kanaal', 'dagen', 'nodig', 'mis'], w); mag(s.kanaal, K.kanaal, w + '.kanaal'); mag(s.mis, Object.keys(K.misgaat), w + '.mis'); });
Object.entries((t.doenvermogen || {}).dv || {}).forEach(([k, v]) => { if (!K.dv[k]) fouten.push(`t.doenvermogen.dv.${k} bestaat niet.`); mag(v, ['', 'ja', 'nee'], 't.doenvermogen.dv.' + k); });
kent(t.consistentie, ['list', 'antwoord'], 't.consistentie');
lijst((t.consistentie || {}).list, 't.consistentie.list').forEach((x, i) => kent(x, ['naam', 'tekst'], `t.consistentie.list.${i}`));
Object.entries((t.tegenspraak || {}).a || {}).forEach(([k, v]) => { const w = 't.tegenspraak.a.' + k; if (!K.tegenspraak[k]) return fouten.push(w + ' bestaat niet.'); mag(v.s, K.stand, w + '.s'); if (v.s === 'ja') herkomst(v.t || '', w); else labels(tekst(v.t), w); });
lijst((t.adviezen || {}).list, 't.adviezen.list').forEach((p, i) => {
  const w = `t.adviezen.list.${i}`; kent(p, ['van', 'punt', 'b', 'reactie', 'waar', 'uit'], w);
  if (!stukken.some(s => s.nr === p.uit)) fouten.push(`${w}: uit moet het stuk (S..) zijn waarin dit advies staat. Verzin geen adviezen.`); else gebruikt.add(p.uit);
  if (p.b) fouten.push(`${w}: laat het besluit (b) leeg; dat is aan de gebruiker.`);
});
/* De overige hulpmiddelen zijn lijsten met vaste velden (RIJEN in src/tools4.js). */
const UIT_STUK = ['verslag', 'consultatie'];
Object.entries(K.lijsten).forEach(([id, velden]) => {
  if (!t[id]) return;
  kent(t[id], ['list', 'antwoord', ...(K.los[id] || [])], 't.' + id);
  lijst(t[id].list, `t.${id}.list`).forEach((r, i) => {
    const w = `t.${id}.list.${i}`, teksten = Object.keys(velden).filter(k => velden[k] === 'tekst');
    kent(r, [...Object.keys(velden), ...(UIT_STUK.includes(id) ? ['uit'] : [])], w);
    Object.entries(velden).forEach(([k, s]) => {
      const v = r[k]; if (v === undefined || v === '') return;
      if (Array.isArray(s)) mag(v, s, `${w}.${k}`);
      else if (s === 'datum' ? !/^\d{4}-\d\d-\d\d$/.test(v) : s === 'getal' && !/^-?\d+(\.\d+)?$/.test(String(v))) fouten.push(`${w}.${k} moet ${s === 'datum' ? 'jjjj-mm-dd' : 'een getal'} zijn.`);
    });
    const l = teksten.flatMap(k => labels(tekst(r[k]), `${w}.${k}`)), uitStuk = v => labels(tekst(v), w).some(x => /^[SB]/.test(x));
    if (UIT_STUK.includes(id)){ if (!stukken.some(s => s.nr === r.uit)) fouten.push(`${w}: uit moet het stuk (S..) zijn waarin dit staat. Verzin geen inbreng.`); else gebruikt.add(r.uit); }
    else if (id !== 'oefengesprek' && !l.length && !teksten.some(k => /\[ONTBREEKT: [^\]]+\]/.test(r[k] || ''))) fouten.push(`${w}: geen herkomst. Zet in minstens één veld een label.`);
    if (id === 'jurist' && tekst(r.antwoord) && !uitStuk(r.antwoord)) fouten.push(`${w}.antwoord: alleen wat een jurist echt heeft gezegd, met het stuk erbij [S..].`);
    if (id === 'regeldruk' && ['aantal', 'keer', 'minuten', 'tarief', 'extra'].some(k => String(r[k] ?? '') !== '') && !uitStuk(r.bron)) fouten.push(`${w}: getallen zonder [S..] of [B..] in bron.`);
  });
});
/* Oefengesprek: vragen klaarzetten mag, een gespeeld gesprek als uitkomst opschrijven niet. */
if (t.oefengesprek){
  mag(t.oefengesprek.rol || '', ['', ...K.rollen], 't.oefengesprek.rol');
  lijst(t.oefengesprek.list, 't.oefengesprek.list').forEach((r, i) => {
    if (tekst(r.les)) fouten.push(`t.oefengesprek.list.${i}: laat les leeg; die vult de gebruiker in na het oefenen.`);
    JSON.parse(wb.doe('JSON.stringify(vraagHints(__in))', r.beter || r.vraag || '')).forEach(h => letop.push(`t.oefengesprek.list.${i}: vraag is ${h}.`));
  });
}
/* Begrijpelijke taal: dezelfde inhoud, dus ook dezelfde getallen. */
if (t.taal && (tekst(t.taal.oud) || tekst(t.taal.nieuw))){
  const getallen = v => new Set(tekst(v).match(/\d+(?:[.,]\d+)*/g) || []), a = getallen(t.taal.oud), b = getallen(t.taal.nieuw);
  const anders = [...[...a].filter(x => !b.has(x)), ...[...b].filter(x => !a.has(x))];
  if (!tekst(t.taal.oud) || !tekst(t.taal.nieuw)) fouten.push('t.taal: vul oud en nieuw allebei in.');
  else if (anders.length) fouten.push(`t.taal: deze getallen staan maar in één van de twee teksten: ${anders.join(', ')}.`);
  if (!labels(tekst(t.taal.antwoord), 't.taal.antwoord').length) fouten.push('t.taal.antwoord: schrijf welke tekst dit is, met herkomst.');
}
kent(t.taal, ['oud', 'nieuw', 'antwoord'], 't.taal'); kent(t.coach, ['stap', 'zoek', 'antwoord'], 't.coach');
/* Elke genummerde stap is ingevuld, of er staat waarom niet. */
const inhoud = v => typeof v === 'string' ? !!v.trim() : v && typeof v === 'object' ? Object.entries(v).some(([k, x]) => k !== 'antwoord' && inhoud(x)) : v !== undefined && v !== null;
const vanzelf = ['rapporten', 'bron'], gevuldeStap = id => vanzelf.includes(id) || (K.lijsten[id] ? inhoud((t[id] || {}).list) : inhoud(t[id]));
const legeStappen = K.hulpmiddelen.filter(id => !gevuldeStap(id)).sort((a, b) => K.stappen[a][0] - K.stappen[b][0]);
Object.entries(overgeslagen).forEach(([id, reden]) => {
  mag(id, K.hulpmiddelen, 'overgeslagen'); labels(tekst(reden), 'overgeslagen.' + id);
  if (K.hulpmiddelen.includes(id) && gevuldeStap(id)) fouten.push(`overgeslagen.${id}: deze stap is wel ingevuld. Haal de reden weg.`);
});
const redenLeeg = id => tekst(overgeslagen[id]) || K.magLeeg[id] || '';
legeStappen.filter(id => !redenLeeg(id)).forEach(id => fouten.push(`Nr. ${K.stappen[id].join(' ')} (t.${id}) is leeg. Vul de stap in, of zet de reden in "overgeslagen": {"${id}": "…"}.`));
aandacht.forEach((a, i) => labels(tekst(a), 'aandacht.' + i));
[...nummers].filter(n => !gebruikt.has(n)).forEach(n => letop.push(`${n} wordt nergens gebruikt.`));
if (d.voorkeur && !/voorlopig/i.test(d.voorkeur)) letop.push('d.voorkeur: schrijf erbij dat dit een voorlopig voorstel is. De keuze is aan de gebruiker.');
const gevoelig = wb.doe('JSON.stringify(sensitive(__in))', inv.d); JSON.parse(gevoelig).forEach(g => letop.push('Mogelijk gevoelig in het dossier: ' + g + '.'));

letop.forEach(x => console.log('LET OP  ' + x));
fouten.forEach(x => console.log('FOUT    ' + x));
if (fouten.length){ console.log(`\n${fouten.length} fout(en). Er is niets gemaakt.`); process.exit(1); }
console.log('Controle in orde.');
if (alleenControle) process.exit(0);
if (!args[1]){ console.error('Geef ook een uitvoermap op.'); process.exit(2); }

/* ---------- dossier opbouwen ---------- */
const alles = [...stukken, ...bronnen], plek = Object.fromEntries(alles.map((x, i) => [x.nr, i]));
const linkVan = b => b.doi ? 'https://doi.org/' + b.doi : b.url || '';
const inMap = s => `02 Belanghebbenden en kennis/Bronnen/${s.nr} ${path.basename(s.bestand)}`;
const T = JSON.parse(JSON.stringify(t));
const cel = Object.fromEntries(Object.entries(rap.cel || {}).map(([k, v]) => { const [vr, nr] = k.split('_'); return [`${vr}_${plek[nr]}`, v]; }));
vragen.forEach((_, v) => alles.forEach((_, i) => { cel[`${v}_${i}`] ??= 'Geen bevinding genoteerd.'; }));
const plat = s => String(s ?? '').replace(/\s*\n\s*/g, ' ').replace(/\|/g, '/');
const mdTabel = rijen => rijen.map((r, i) => '| ' + r.map(plat).join(' | ') + ' |' + (i ? '' : '\n|' + r.map(() => '---').join('|') + '|')).join('\n');
const stukRijen = [['Nr', 'Stuk', 'Jaar', 'Vindplaats'], ...stukken.map(s => [s.nr, s.titel, s.jaar || '', s.bestand ? path.basename(s.bestand) : s.url || ''])];
const bronRijen = [['Nr', 'Bron', 'Soort', 'Gelezen', 'Beperking', 'Gecontroleerd'], ...bronnen.map(b => [b.nr, `${b.auteurs} (${b.jaar}). ${b.titel}. ${b.uitgave}. ${linkVan(b)}`, BRONSOORT[b.soort], GELEZEN[b.gelezen], b.beperking, `${b.controle.datum}: ${b.controle.intrekking}`])];
const afvalRijen = [['Bron', 'Waarom niet gebruikt'], ...afgevallen.map(a => [a.titel + (a.url ? ' ' + a.url : ''), a.reden])];
T.rapporten = {...rap, vragen:rap.vragen || 'Wat is het probleem en hoe groot is het?', cel,
  list:alles.map(x => ({titel:`[${x.nr}] ${x.titel}`, jaar:String(x.jaar || ''), url:linkVan(x), ...(x.bestand ? {pad:inMap(x)} : {}), tekst:x.kern + (linkVan(x) ? '\n' + linkVan(x) : '')})),
  antwoord:[rap.antwoord, '## Stukken', mdTabel(stukRijen), '## Bronnen', mdTabel(bronRijen), afgevallen.length ? '## Gevonden, maar niet gebruikt\n' + mdTabel(afvalRijen) : ''].filter(Boolean).join('\n\n')};
/* Vaste groepen en onderwerpen die niet zijn ingevuld, horen er wel bij: als "nog te beoordelen". */
Object.entries(K.vasteRijen).forEach(([id, [sleutel, namen]]) => { if (!T[id]) return; const l = T[id].list = T[id].list || [], leeg = Object.fromEntries(Object.keys(K.lijsten[id]).map(k => [k, ''])); namen.forEach(n => { if (!l.some(r => r[sleutel] === n)) l.push({...leeg, [sleutel]:n}); }); const plek = r => namen.includes(r[sleutel]) ? namen.indexOf(r[sleutel]) : namen.length; l.sort((a, b) => plek(a) - plek(b)); });
if (T.consultatie) (T.consultatie.list || []).forEach((r, i) => { r.nr = i + 1; });
const formulierNota = [aandacht.length && '## Controleer dit eerst\n' + aandacht.map(a => '- ' + a).join('\n'), legeStappen.length && '## Stappen die leeg zijn gelaten\n' + legeStappen.map(id => `- Nr. ${K.stappen[id].join(' ')}: ${redenLeeg(id)}`).join('\n')].filter(Boolean).join('\n\n');
if (formulierNota) T.formulier = {...T.formulier, antwoord:formulierNota};
if (T.bundelen) T.extra = {...T.extra, genoemd:(T.extra || {}).genoemd || [...new Set(T.bundelen.list.flatMap(e => e.items.map(i => i.th)))]};
const S = {v:1, voorbeeld:false, gemaakt:true, edited:true, dirty:false, id:'d' + Date.now().toString(36) + 'agent', d:{...d}, t:T};

const uit = wb.doe(`(() => {
  S = JSON.parse(__in);
  /* wat de hulpmiddelen al weten, zoals de knop "Vul lege vakken uit de hulpmiddelen" */
  Object.keys(SUGGEST).forEach(k => { if (!String(S.d[k] || '').trim()){ const v = SUGGEST[k](); if (v) S.d[k] = k === 'eisen' ? v + '\\nAfgeleid uit de startscan; welke vraag een eis aanzet, is een eigen vertaling [aanname]' : v; } });
  S.bewaard = new Date().toISOString();
  return {docs:dossierDocs(), files:folderFiles(), naam:veilig(S.d.naam)};
})()`, S);

/* Herkomst per vak: zo is in één oogopslag te zien waar het dossier op rust. */
const Sd = JSON.parse(wb.doe('JSON.stringify(S.d)'));
const perVak = Object.entries(K.velden).filter(([k]) => tekst(Sd[k]) && !['team', 'aanleidingType'].includes(k)).map(([k, l]) => { const x = new Set(labels(Sd[k], k)); return [l, [...x].filter(n => n[0] === 'S').join(', '), [...x].filter(n => n[0] === 'B').join(', '), x.has('aanname') ? 'ja' : '', x.has('keuze') ? 'ja' : '']; });
const leeg = Object.entries(K.velden).filter(([k]) => !tekst(Sd[k])).map(([, l]) => l);
const punten = id => { const l = ((t[id] || {}).list || (t[id] || {}).items || []), vast = K.vasteRijen[id]; if (vast) return `Ingevuld: ${vast[1].filter(n => l.some(r => r[vast[0]] === n)).length} van ${vast[1].length} vaste onderdelen`; return 'Ingevuld' + (Array.isArray(l) && l.length ? `: ${l.length} ${l.length === 1 ? 'punt' : 'punten'}` : ''); };
const stapRijen = [['Nr.', 'Stap', 'Stand'], ...[...K.hulpmiddelen].sort((a, b) => K.stappen[a][0] - K.stappen[b][0]).map(id => [String(K.stappen[id][0]), K.stappen[id][1], id === 'bron' ? 'Vult zich vanzelf uit het dossier' : gevuldeStap(id) ? punten(id) : 'Leeg. ' + redenLeeg(id)])];
const blokken = [['h1', 'Lees eerst: herkomst en bronnen'],
  ['p', 'Dit dossier is ingevuld door een AI-agent en is een concept. Controleer het voordat je het gebruikt of deelt.'],
  ['h2', 'Zo lees je de labels'], ['ul', ['[S1, p. 2]: komt uit jouw stuk 1, bladzijde 2.', '[B1]: komt uit bron 1, gevonden op internet.', '[aanname]: inschatting van de agent, zonder bron.', '[keuze]: een voorstel waarover jij of de politiek beslist.', 'Geel gemarkeerd: dit ontbreekt nog.']],
  ['note', 'In het formulier, de beslisnota, de memorie van toelichting, Beleidskeuzes uitgelegd en het consultatieformulier staan de labels niet. Je ziet ze in de werkbank, in het dossieroverzicht en in de werkdocumenten per stap.'],
  ...(aandacht.length ? [['h2', 'Controleer dit eerst'], ['ul', aandacht]] : []),
  ['h2', 'Wat is per stap ingevuld?'], ['table', stapRijen, [8, 34, 58]],
  ['h2', 'Jouw stukken'], ['table', stukRijen, [8, 47, 10, 35]],
  ['h2', 'Bronnen van internet'], ...(bronnen.length ? [['table', bronRijen, [6, 40, 13, 11, 18, 12]]] : [['p', 'Geen bronnen gebruikt.']]),
  ...(afgevallen.length ? [['h2', 'Gevonden, maar niet gebruikt'], ['table', afvalRijen, [55, 45]]] : []),
  ['h2', 'Waar elk vak op rust'], ['table', [['Vak', 'Jouw stukken', 'Bronnen', 'Aanname', 'Keuze'], ...perVak], [40, 18, 18, 12, 12]],
  ['h2', 'Nog leeg'], ['p', leeg.join('; ') || 'Alle vakken zijn gevuld.']];
const leesEerst = wb.doe("docxBytes(JSON.parse(__in), '')", blokken);

const files = [['00 Lees eerst.docx', leesEerst], ...uit.files,
  ...stukken.filter(s => s.bestand).map(s => [inMap(s), fs.readFileSync(path.resolve(basis, s.bestand))])];
const doel = path.resolve(args[1], uit.naam);
if (fs.existsSync(doel)){ console.error(`De map bestaat al: ${doel}\nKies een andere uitvoermap; er wordt niets overschreven.`); process.exit(2); }
for (const [p, data] of files){ const f = path.join(doel, p); fs.mkdirSync(path.dirname(f), {recursive:true}); fs.writeFileSync(f, data); }
wb.ctx.__files = files.map(([p, data]) => [`${uit.naam}/${p}`, new Uint8Array(data)]);
fs.writeFileSync(doel + '.zip', vm.runInContext('zipBytes(__files)', wb.ctx));

console.log(`\n${files.length} bestanden in ${doel}\nZip: ${doel}.zip\n`);
for (const x of uit.docs) console.log(`${x.filled ? 'gevuld' : 'LEEG  '}  ${String(x.gaten).padStart(2)} gaten  ${x.map ? x.map + '/' : ''}${x.naam}`);
console.log('\nLege stappen:' + (legeStappen.map(id => `\n- Nr. ${K.stappen[id].join(' ')}: ${redenLeeg(id)}`).join('') || ' geen'));
console.log('\nLege vakken: ' + (leeg.join('; ') || 'geen'));
