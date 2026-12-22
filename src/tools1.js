/* ---------- 1. Startscan ---------- */
const KE = 'https://www.kcbr.nl/beleid-en-regelgeving-ontwikkelen/beleidskompas/achtergrond-beleidskompas/verplichte-kwaliteitseisen/';
const VRAGEN = [
  ['regel','Is nieuwe of gewijzigde wet- of regelgeving waarschijnlijk?'],
  ['burgers','Moeten burgers zelf iets weten, doen of regelen?'],
  ['bedrijven','Raakt het bedrijven (kosten, verplichtingen, regeldruk)?'],
  ['mkb','Raakt het ook het mkb?'],
  ['decentraal','Krijgen gemeenten, provincies of waterschappen een rol of kosten?'],
  ['uitvoering','Moet een uitvoerder of toezichthouder iets gaan doen?'],
  ['persoon','Worden persoonsgegevens verwerkt?'],
  ['milieu','Zijn effecten op milieu, klimaat of natuur mogelijk?'],
  ['gender','Kan het anders uitpakken voor vrouwen en mannen?'],
  ['ontw','Zijn effecten op ontwikkelingslanden mogelijk?'],
  ['grens','Zijn effecten in grensregio\'s mogelijk?'],
  ['grondrecht','Raakt het grondrechten?'],
  ['subsidie','Overweeg je een subsidie?'],
  ['convenant','Overweeg je een convenant?'],
  ['certificering','Speelt zelfregulering, certificering of accreditatie?'],
  ['sanctie','Komt er toezicht, een boete of andere sanctie bij?'],
  ['gedogen','Speelt (tijdelijk) niet handhaven?'],
  ['kosten','Worden kosten van toelating of handhaving doorberekend?'],
  ['experiment','Wil je werken met een experiment of tijdelijke afwijking?'],
  ['markt','Gaat een rijksorganisatie activiteiten op de markt verrichten?'],
  ['priv','Overweeg je privatisering of verzelfstandiging?'],
  ['mkba','Gaat het om een grote investering waarvoor een kosten-batenanalyse past?'],
  ['groot','Is het € 20 miljoen of meer per begrotingsjaar?']
];
/* De 22 verplichte kwaliteitseisen van KCBR, met de naam en de verantwoordelijke zoals op kcbr.nl (gecontroleerd 10 december 2026).
   Welke vraag een eis aanzet, is een eigen vertaling. Regels met 'aanvullend' staan niet in die KCBR-lijst. */
const EISEN_GECONTROLEERD = '10 december 2026';
const EISEN = [
  ['Aanwijzingen voor de regelgeving','regel','Collega (wetgevings)jurist',KE+'aanwijzingen-voor-de-regelgeving-ar'],
  ['Uitvoerbaarheid en handhaafbaarheid (U&H)','uitvoering','SZW (Werk aan Uitvoering)',KE+'uitvoerbaarheid-en-handhaafbaarheid-uh'],
  ['Doenvermogentoets','burgers','JenV',KE+'doenvermogen'],
  ['Bedrijfseffectentoets (inclusief regeldrukeffecten)','bedrijven','EZ',KE+'bedrijfseffectentoets-inclusief-regeldrukeffecten'],
  ['Regeldruktoets','bedrijven burgers','EZ',KE+'regeldruk'],
  ['MKB-toets','mkb','EZ',KE+'mkb-toets'],
  ['Uitvoerbaarheidstoets decentrale overheden en Normenkader interbestuurlijke verhoudingen','decentraal','BZK',KE+'uitvoerbaarheidstoets-decentrale-overheden-en-normenkader-interbestuurlijke-verhoudingen'],
  ['Data Protection Impact Assessment','persoon','BZK',KE+'data-protection-impact-assessment'],
  ['Milieueffectentoets (MET)','milieu','IenW',KE+'milieueffectentoets-met'],
  ['Effecten op gendergelijkheid','gender','OCW (Directie Emancipatie)',KE+'effecten-op-gendergelijkheid'],
  ['Effecten op ontwikkelingslanden','ontw','BZ',KE+'effecten-op-ontwikkelingslanden'],
  ['Grenseffecten','grens','BZK',KE+'grenseffecten'],
  ['Toetsing op de Grondwet','grondrecht','BZK (Grondwet)','https://www.kcbr.nl/ontwikkelen-beleid-en-regelgeving/beleidskompas/3-wat-zijn-opties-om-het-doel-te-realiseren/32-rechtmatigheid/321-aansluiting-op-grondwet-en-hoger-recht','aanvullend'],
  ['Aanwijzingen voor subsidieverstrekking','subsidie','EZ',KE+'aanwijzingen-voor-subsidieverstrekking'],
  ['Aanwijzingen voor convenanten','convenant','EZ',KE+'aanwijzingen-voor-convenanten'],
  ['Conformiteitsbeoordeling en accreditatie in het kader van het overheidsbeleid','certificering','EZ',KE+'conformiteitsbeoordeling-en-accreditatie-bij-overheidsbeleid'],
  ['Keuze van sanctiestelsel','sanctie','JenV',KE+'keuze-van-een-sanctiestelsel'],
  ['Grenzen aan gedogen','gedogen','JenV',KE+'grenzen-aan-gedogen'],
  ['Doorberekenen toelatings- en handhavingskosten','kosten','JenV',KE+'doorberekenen-van-toelatings-en-handhavingskosten'],
  ['Experimenteerbepalingen','experiment','JenV',KE+'experimenteerbepalingen'],
  ['Aanwijzingen inzake het verrichten van marktactiviteiten','markt','EZ',KE+'aanwijzingen-inzake-het-verrichten-van-marktactiviteiten-door-organisaties-binnen-de-rijksdienst'],
  ['Besliskader Privatisering en verzelfstandiging','priv','FIN/BZK',KE+'besliskader-privatisering-en-verzelfstandiging'],
  ['Algemene Leidraad Maatschappelijke Kosten-baten Analyse (MKBA)','mkba','FIN',KE+'algemene-leidraad-maatschappelijke-kosten-baten-analyse-mkba'],
  ['"Beleidskeuzes uitgelegd" in de Kamerbrief','groot','FEZ','https://www.kcbr.nl/beleid-en-regelgeving-ontwikkelen/beleidskompas/hulppaginas/formats','aanvullend'],
  ['Beleidskompasformulier bij internetconsultatie','regel','(Wetgevings)jurist','https://www.kcbr.nl/beleid-en-regelgeving-ontwikkelen/beleidskompas/hulppaginas/formats','aanvullend']
];
/* Bronnen voor termijnen. Officieel = staat in een regel of aanwijzing. Schatting = eigen inschatting of een gemiddelde uit de praktijk. */
const BRON = {
  ic:'https://www.rijksoverheid.nl/themas/overheid-en-democratie/wetgeving/internetconsultatie-nieuwe-wet--en-regelgeving',
  ar417:'https://www.kcbr.nl/beleid-en-regelgeving-ontwikkelen/aanwijzingen-voor-de-regelgeving/hoofdstuk-4-algemene-bestanddelen-van-regelingen/ss-44-inwerkingtreding/aanwijzing-417-vaste-verandermomenten-en-minimuminvoeringstermijn',
  rvs:'https://www.raadvanstate.nl/jaarverslag2025/adviseur/productie-en-doorlooptijden/',
  ekvoor:'https://www.eerstekamer.nl/doorlooptijden_wetsvoorstellen_7',
  ek:'https://www.eerstekamer.nl/doorlooptijden_wetsvoorstellen'
};
/* Wat elke vraag met "ja" aan werk geeft bij vraag 4. [vraag, naam, weken]: allemaal eigen schattingen, geen norm.
   Uitvoering staat er niet bij: die heeft hieronder een eigen fase. */
const TOETSEN = [
  ['regel','Aanwijzingen voor de regelgeving',1], ['burgers','Doenvermogentoets en regeldruk burgers',2], ['bedrijven','Bedrijfseffectentoets en regeldruk',2], ['mkb','MKB-toets',2],
  ['decentraal','Uitvoerbaarheidstoets decentrale overheden',3], ['persoon','Data Protection Impact Assessment',3], ['milieu','Milieueffectentoets',2], ['gender','Effecten op gendergelijkheid',1],
  ['ontw','Effecten op ontwikkelingslanden',1], ['grens','Grenseffecten',1], ['grondrecht','Toetsing op de Grondwet',1], ['subsidie','Aanwijzingen voor subsidieverstrekking',1],
  ['convenant','Aanwijzingen voor convenanten',1], ['certificering','Conformiteitsbeoordeling en accreditatie',1], ['sanctie','Keuze van sanctiestelsel',1], ['gedogen','Grenzen aan gedogen',1],
  ['kosten','Doorberekenen van kosten',1], ['experiment','Experimenteerbepalingen',1], ['markt','Marktactiviteiten',1], ['priv','Besliskader privatisering',3],
  ['mkba','Maatschappelijke kosten-batenanalyse',8], ['groot','Beleidskeuzes uitgelegd',1]
];
const EXTRA_TOETS = 0.5; /* toetsen doe je grotendeels tegelijk: de langste telt helemaal, elke andere een halve week */
/* [sleutel, naam, weken, telt mee als een van deze vragen 'ja' is, loopt tegelijk, herkomst, soort, bron] */
const FASES = [
  ['vp','Vraag 1 en 2: probleem en doel',2,'',false,'eigen inschatting','schatting'],
  ['v3','Vraag 3: opties',2,'',false,'eigen inschatting','schatting'],
  ['v4','Vraag 4: gevolgen',3,'',false,'eigen inschatting','schatting'],
  ['tz','Vraag 4: verplichte toetsen uitvoeren',null,TOETSEN.map(x => x[0]).join(' '),false,'volgt uit je antwoorden: de langste toets telt helemaal, elke andere een halve week','schatting'],
  ['v5','Vraag 5: voorkeur en lijn',2,'',false,'eigen inschatting','schatting'],
  ['ic','Internetconsultatie',4,'regel',true,'minimaal 4 weken','officieel',BRON.ic],
  ['uh','Uitvoeringstoets',6,'uitvoering',true,'vraag de uitvoerder naar zijn termijn','schatting'],
  ['tt','Toetsingsinstanties',4,'regel',true,'ATR en andere toetsers: reken op ongeveer 4 weken','schatting'],
  ['vr','Reacties en toetsen verwerken',3,'regel uitvoering',false,'eigen inschatting','schatting'],
  ['mr','Ambtelijk voorportaal en ministerraad',3,'',false,'eigen inschatting','schatting']
];
/* Na de ministerraad. [sleutel, naam, weken, voor welke soort regeling, herkomst, soort, bron] */
const NAFASES = [
  ['vh','Voorhang bij de Kamers',4,'amvb','alleen als de wet het eist; de termijn staat in die wet, vaak 4 weken','officieel'],
  ['rvs','Advies Raad van State',9,'wet amvb','gemiddeld 7 weken (2025), mediaan bij wetsvoorstellen ruim 9 weken; interne streeftermijn 3 maanden, geen wettelijke termijn','schatting',BRON.rvs],
  ['nr','Nader rapport en indiening of vaststelling',9,'wet amvb','mediaan bij wetsvoorstellen ongeveer 9 weken','schatting',BRON.ekvoor],
  ['tk','Behandeling Tweede Kamer',33,'wet','mediaan 234 dagen, gemiddeld veel langer; geen termijn','schatting',BRON.ek],
  ['ek','Behandeling Eerste Kamer',14,'wet','mediaan 98 dagen; geen termijn','schatting',BRON.ek],
  ['pub','Ondertekening en bekendmaking',2,'wet amvb mr','eigen inschatting','schatting']
];
const SOORTEN = [['wet','Wet'],['amvb','Algemene maatregel van bestuur'],['mr','Ministeriële regeling']];
const OUDE_WEKEN = {vp:4, v3:4, v4:6, v5:3, ic:4, vr:4, uh:8, tt:4, mr:3};
const PLANNOOT = 'Krappe streefplanning, geen norm. Consultatie, uitvoeringstoets en toetsing lopen tegelijk. Recessen en feestdagen tellen niet mee.';
const NANOOT = 'Officieel betekent: de termijn staat in een regel of aanwijzing. Al het andere is een schatting; laat die toetsen door je wetgevingsjurist. Recessen en feestdagen tellen niet mee.';
const soortTag = (soort, bron) => soort === 'officieel' ? `<span class="tag good">officieel</span>${bron ? ` <a href="${bron}" target="_blank" rel="noopener">bron ↗</a>` : ''}` : `<span class="tag warn">schatting</span>${bron ? ` <a href="${bron}" target="_blank" rel="noopener">cijfers ↗</a>` : ''}`;
const soortTekst = (soort, herkomst) => (soort === 'officieel' ? 'Officieel' : 'Schatting') + ': ' + herkomst;

/* Vaste verandermomenten en minimale invoeringstermijn (Ar 4.17): officieel. */
function inwerking(publicatie){
  const soort = get('t.startscan.soort') || 'wet', medeoverheid = get('t.startscan.q.decentraal') === 'ja';
  const maanden = medeoverheid ? 3 : 2;
  const vroegst = new Date(publicatie); vroegst.setMonth(vroegst.getMonth() + maanden);
  const momenten = soort === 'mr' ? [0, 3, 6, 9] : [0, 6];
  let d = null;
  for (let j = vroegst.getFullYear(); !d; j++) for (const m of momenten){ const x = new Date(j, m, 1); if (x >= vroegst){ d = x; break; } }
  return {d, maanden, medeoverheid, momenten:soort === 'mr' ? '1 januari, 1 april, 1 juli of 1 oktober' : '1 januari of 1 juli'};
}
function naPlanning(start){
  if (get('t.startscan.q.regel') === 'nee') return null;
  const soort = get('t.startscan.soort') || 'wet';
  let w = 0;
  const rows = NAFASES.filter(f => f[3].split(' ').includes(soort)).map(f => {
    const weken = Math.max(0, Number(get('t.startscan.nw.' + f[0]) ?? f[2]) || 0), r = {key:f[0], naam:f[1], weken, soort:f[5], herkomst:f[4], bron:f[6], na:w};
    w += weken; return r;
  });
  const res = {rows, total:w, soort};
  if (!start) return res;
  const op = n => { const d = new Date(start); d.setDate(d.getDate() + Math.round(n * 7)); return d; };
  rows.forEach(r => { r.van = op(r.na); r.tot = op(r.na + r.weken); });
  res.publicatie = op(w); res.iwt = inwerking(res.publicatie);
  return res;
}

const eisStatus = keys => { const a = keys.split(' ').map(k => get('t.startscan.q.' + k) || 'onbekend'); return a.includes('ja') ? 'ja' : a.includes('onbekend') ? 'uitzoeken' : 'nee'; };
const antwoord = k => get('t.startscan.q.' + k) || 'onbekend';
const weekTekst = n => Number(n).toLocaleString('nl-NL', {maximumFractionDigits:1}) + (n === 1 ? ' week' : ' weken');
/* Alleen "ja" telt mee. metOnbekend rekent alsof elke "weet niet" ook speelt. */
function planning(metOnbekend){
  const telt = k => antwoord(k) === 'ja' || (!!metOnbekend && antwoord(k) === 'onbekend');
  const end = get('t.startscan.besluit');
  const toetsen = TOETSEN.filter(x => telt(x[0])).map(x => Math.max(0, Number(get('t.startscan.tw.' + x[0]) ?? x[2]) || 0)).filter(Boolean);
  const toetsWeken = toetsen.length ? Math.max(...toetsen) + EXTRA_TOETS * (toetsen.length - 1) : 0;
  const rows = FASES.filter(f => !f[3] || f[3].split(' ').some(telt))
    .map(f => ({key:f[0], naam:f[1], tegelijk:f[4], weken:f[0] === 'tz' ? toetsWeken : Math.max(0, Number(get('t.startscan.w.' + f[0]) ?? f[2]) || 0)}));
  /* Fasen die tegelijk lopen starten samen; de langste bepaalt de doorlooptijd. */
  const samen = Math.max(0, ...rows.filter(r => r.tegelijk).map(r => r.weken));
  let total = 0, blok = null;
  rows.forEach(r => {
    if (!r.tegelijk){ r.na = total; total += r.weken; return; }
    if (blok === null){ blok = total; total += samen; }
    r.na = blok;
  });
  if (rows.filter(r => r.tegelijk).length < 2) rows.forEach(r => r.tegelijk = false);
  if (!end) return {rows, total};
  const start = new Date(end + 'T00:00:00'); start.setDate(start.getDate() - Math.round(total * 7));
  const op = w => { const d = new Date(start); d.setDate(d.getDate() + Math.round(w * 7)); return d; };
  rows.forEach(r => { r.van = op(r.na); r.tot = op(r.na + r.weken); });
  return {rows, total, start};
}
/* Wat erbij komt als de vragen op "weet niet" toch spelen. */
function marge(p){
  const open = VRAGEN.filter(([k]) => antwoord(k) === 'onbekend').length, max = planning(true);
  if (!open) return '';
  return `${open} ${open === 1 ? 'vraag staat' : 'vragen staan'} nog op “weet niet” en ${open === 1 ? 'telt' : 'tellen'} niet mee. ` + (max.total > p.total ? `Is het antwoord overal ja, dan worden het ${weekTekst(max.total)}${max.start ? ` en begin je uiterlijk op ${fmtDate(max.start)}` : ''}.` : 'Dat verandert het totaal niet.');
}
function toonNa(p){
  const paneel = $('#na-panel'); if (!paneel) return;
  const n = naPlanning(p.start ? new Date(get('t.startscan.besluit') + 'T00:00:00') : null);
  paneel.hidden = !n; if (!n) return;
  $$('[data-na]', paneel).forEach(el => el.hidden = !el.dataset.na.split(' ').includes(n.soort));
  if (!n.publicatie){ $('#out-na').innerHTML = `<p class="empty">Vul een besluitdatum in. Na de ministerraad nu: ${n.total} weken tot bekendmaking, daarna de invoeringstermijn.</p>`; return; }
  const i = n.iwt;
  $('#out-na').innerHTML = flags([['good', `Vroegste inwerkingtreding: <strong>${fmtDate(i.d)}</strong>. ${soortTag('officieel', BRON.ar417)} Minimaal ${i.maanden} maanden na bekendmaking${i.medeoverheid ? ' (medeoverheden geraakt)' : ''}, op een vast verandermoment: ${i.momenten}. Voor onderwijs gelden andere data.`]]) +
    `<div class="scroll"><table><tr><th>Fase</th><th>Soort</th><th>Van</th><th>Tot</th></tr>${n.rows.map(r => `<tr><td>${esc(r.naam)}</td><td>${soortTag(r.soort)}</td><td style="white-space:nowrap">${fmtDate(r.van)}</td><td style="white-space:nowrap">${fmtDate(r.tot)}</td></tr>`).join('')}</table></div>`;
}
function naBlokken(p){
  const n = naPlanning(p.start ? new Date(get('t.startscan.besluit') + 'T00:00:00') : null);
  if (!n) return [];
  const soort = SOORTEN.find(s => s[0] === n.soort)[1];
  return [['h2','Na de ministerraad (' + soort.toLowerCase() + ')'],
    ['table', [['Fase','Weken','Officieel of schatting','Van','Tot'], ...n.rows.map(r => [r.naam, r.weken, lnk(soortTekst(r.soort, r.herkomst), r.bron), r.van ? fmtDate(r.van) : '', r.tot ? fmtDate(r.tot) : ''])]],
    ['p', n.iwt ? `Vroegste inwerkingtreding: ${fmtDate(n.iwt.d)}. Officieel (Aanwijzing 4.17 voor de regelgeving): minimaal ${n.iwt.maanden} maanden na bekendmaking, op ${n.iwt.momenten}.` : 'Vul een besluitdatum in voor de data.'],
    ['link','Aanwijzing 4.17: vaste verandermomenten en minimuminvoeringstermijn', BRON.ar417],
    ['note', NANOOT]];
}
TOOLS.startscan = {
  nr:1, titel:'Startscan', kort:'Startscan', stap:'Starten',
  uitleg:'Beantwoord ja, nee of weet niet. Je ziet direct welke eisen kunnen spelen, wie kan helpen en wanneer je uiterlijk moet beginnen.',
  init(){ ensure('t.startscan.q', {}); VRAGEN.forEach(([k]) => ensure('t.startscan.q.' + k, 'onbekend')); ensure('t.startscan.w', {});
    /* Dossiers met de eerdere, nooit aangepaste weken krijgen de nieuwe. */
    if (get('t.startscan.wv') !== 2){
      if (Object.entries(OUDE_WEKEN).every(([k, n]) => get('t.startscan.w.' + k) === undefined || Number(get('t.startscan.w.' + k)) === n)) set('t.startscan.w', {});
      set('t.startscan.wv', 2);
    }
    FASES.forEach(f => { if (f[0] !== 'tz') ensure('t.startscan.w.' + f[0], f[2]); });
    ensure('t.startscan.tw', {}); TOETSEN.forEach(x => ensure('t.startscan.tw.' + x[0], x[2]));
    ensure('t.startscan.nw', {}); NAFASES.forEach(f => ensure('t.startscan.nw.' + f[0], f[2]));
    ensure('t.startscan.soort', 'wet');
  },
  view(){
    return `<div class="cols"><div class="stack">
      <section class="panel"><h2>De aanleiding</h2>
        ${fld('Directie of team','d.team')}
        ${fld('Soort aanleiding','d.aanleidingType',{type:'select',options:[['','Kies…'],'Kamermotie','Toezegging','Incident','Coalitieakkoord','EU-richtlijn of -verordening','Kans','Anders']})}
        ${fld('Wat is er aan de hand?','d.aanleiding',{type:'textarea'})}
        ${fld('Wat weten we al?','d.weten',{type:'textarea'})}
        ${fld('Gewenste datum van besluit (ministerraad)','t.startscan.besluit',{type:'date'})}
      </section>
      <section class="panel"><h2>Kenmerken van het voorstel</h2>
        <div class="weektotaal" id="out-totaal" role="status"></div>
        <div class="scroll"><table><tr><th>Vraag</th><th>Antwoord</th></tr>${VRAGEN.map(([k,v]) => `<tr><td>${esc(v)}</td><td>${selectBare('t.startscan.q.' + k, [['onbekend','weet niet'],['ja','ja'],['nee','nee']], v)}</td></tr>`).join('')}</table></div>
      </section></div>
    <div class="stack">
      <section class="panel"><h2>Eisen die kunnen spelen</h2><div id="out-eisen"></div></section>
      <section class="panel"><h2>Terugrekenen vanaf het besluit</h2><span class="help">${PLANNOOT} Pas de weken aan als jouw traject anders loopt.</span>
        <div class="weken">${FASES.map(f => `<label${f[0] === 'tz' ? '' : ` for="wk-${f[0]}"`} data-fase="${f[0]}">${esc(f[1])}<span class="help">${soortTag(f[6], f[7])} ${esc(f[5])}</span></label><span data-fase="${f[0]}">${f[0] === 'tz' ? '<strong id="wk-tz"></strong>' : `<input id="wk-${f[0]}" data-k="t.startscan.w.${f[0]}" type="number" min="0" step="1">`} wk</span>`).join('')}</div>
        <details data-fase="tz"><summary>Weken per toets</summary><span class="help">${soortTag('schatting')} eigen inschatting. Vraag het na bij wie de toets doet.</span><div class="weken">${TOETSEN.map(x => `<label for="tw-${x[0]}" data-toets="${x[0]}">${esc(x[1])}</label><span data-toets="${x[0]}"><input id="tw-${x[0]}" data-k="t.startscan.tw.${x[0]}" type="number" min="0" step="0.5"> wk</span>`).join('')}</div></details>
        <div class="btns"><button class="btn" data-act="stdWeken">Zet standaardweken terug</button></div>
        <div id="out-plan"></div></section>
      <section class="panel" id="na-panel"><h2>Na de ministerraad: Raad van State, Kamers en inwerkingtreding</h2><span class="help">${NANOOT}</span>
        ${fld('Soort regeling', 't.startscan.soort', {type:'select', options:SOORTEN})}
        <div class="weken">${NAFASES.map(f => `<label for="nw-${f[0]}" data-na="${f[3]}">${esc(f[1])}<span class="help">${soortTag(f[5], f[6])} ${esc(f[4])}</span></label><span data-na="${f[3]}"><input id="nw-${f[0]}" data-k="t.startscan.nw.${f[0]}" type="number" min="0" step="1"> wk</span>`).join('')}</div>
        <div id="out-na"></div></section>
      <section class="panel"><h2>Startnotitie</h2>${exportButtons('<button class="btn" data-act="toDossier">Zet eisen in dossier</button>')}</section>
    </div></div>`;
  },
  update(){
    const rows = EISEN.map(e => [e, eisStatus(e[1])]);
    const show = s => rows.filter(r => r[1] === s);
    const table = list => `<div class="scroll"><table><tr><th>Eis of toets</th><th>Wie kan helpen</th></tr>${list.map(([e]) => `<tr><td><a href="${e[3]}" target="_blank" rel="noopener">${esc(e[0])}</a>${e[4] ? ' <span class="tag">aanvullend</span>' : ''}</td><td>${esc(e[2])}</td></tr>`).join('')}</table></div>`;
    $('#out-eisen').innerHTML = `<div class="btns"><span class="tag bad">${show('ja').length} waarschijnlijk</span><span class="tag warn">${show('uitzoeken').length} uitzoeken</span><span class="tag good">${show('nee').length} niet waarschijnlijk</span></div>` +
      (show('ja').length ? '<h3>Waarschijnlijk van toepassing</h3>' + table(show('ja')) : '') +
      (show('uitzoeken').length ? `<details${show('ja').length ? '' : ' open'}><summary>Nog uitzoeken (${show('uitzoeken').length})</summary>${table(show('uitzoeken'))}</details>` : '') +
      `<span class="help">De namen volgen de <a href="${KE}" target="_blank" rel="noopener">lijst verplichte kwaliteitseisen van KCBR</a> (gecontroleerd ${EISEN_GECONTROLEERD}). Welke vraag een eis aanzet, is een eigen vertaling. “Aanvullend” staat niet in die lijst, maar hoort wel bij het traject. Controleer met de <a href="https://www.kcbr.nl/beleid-en-regelgeving-ontwikkelen/beleidskompas/4-wat-zijn-de-gevolgen-van-deze-opties/41-verplichte-toetsenwijzer" target="_blank" rel="noopener">verplichte-toetsenwijzer</a>.</span>`;
    const p = planning(), extra = marge(p);
    $('#out-totaal').innerHTML = `Doorlooptijd tot het besluit: <strong>${weekTekst(p.total)}</strong>`;
    $$('[data-fase]').forEach(el => el.hidden = !p.rows.some(r => r.key === el.dataset.fase));
    $$('[data-toets]').forEach(el => el.hidden = antwoord(el.dataset.toets) !== 'ja');
    $('#wk-tz').textContent = ((p.rows.find(r => r.key === 'tz') || {}).weken || 0).toLocaleString('nl-NL');
    toonNa(p);
    if (!p.start){ $('#out-plan').innerHTML = `<p class="empty">Vul een besluitdatum in. Totale doorlooptijd nu: ${weekTekst(p.total)}.</p>${extra ? flags([['warn', extra]]) : ''}`; return; }
    const late = p.start < today(), span = Math.max(1, p.total);
    $('#out-plan').innerHTML = flags([[late ? 'bad' : 'good', late ? `Je had moeten beginnen op <strong>${fmtDate(p.start)}</strong> (${weekTekst(p.total)}). Kort fasen in, laat ze overlappen of schuif de besluitdatum.` : `Begin uiterlijk op <strong>${fmtDate(p.start)}</strong> (${weekTekst(p.total)}).`], ...(extra ? [['warn', extra]] : [])]) +
      `<div class="scroll"><table><tr><th>Fase</th><th>Van</th><th>Tot</th><th style="width:40%;min-width:90px">Verloop</th></tr>${p.rows.map(r => { const l = r.na / span * 100; return `<tr><td>${esc(r.naam)}${r.tegelijk ? ' <span class="help">(tegelijk)</span>' : ''}</td><td style="white-space:nowrap">${fmtDate(r.van)}</td><td style="white-space:nowrap">${fmtDate(r.tot)}</td><td><div style="margin-left:${l}%;width:${r.weken / span * 100}%;height:12px;border-radius:6px;background:var(--accent)"></div></td></tr>`; }).join('')}</table></div>`;
  },
  report(){
    const p = planning();
    return [['h1','Startnotitie: ' + (S.d.naam || 'naam dossier')],
      ['h2','Aanleiding'], ['p', [S.d.aanleidingType, S.d.aanleiding || '[ONTBREEKT: aanleiding]'].filter(Boolean).join('. ')],
      ['h2','Wat we al weten'], ['p', S.d.weten || '[ONTBREEKT: wat we weten]'],
      ['h2','Eisen en toetsen'], ['table', [['Eis of toets','Inschatting','Wie kan helpen'], ...EISEN.map(e => [lnk(e[0] + (e[4] ? ' (aanvullend, niet in KCBR-lijst)' : ''), e[3]), eisStatus(e[1]), e[2]]).filter(r => r[1] !== 'nee').map(r => [r[0], r[1] === 'ja' ? 'waarschijnlijk' : 'uitzoeken', r[2]])]],
      ['h2','Planning'], ['table', [['Fase','Weken','Officieel of schatting','Van','Tot'], ...p.rows.map(r => { const f = FASES.find(x => x[0] === r.key); return [r.naam + (r.tegelijk ? ' (tegelijk)' : ''), r.weken.toLocaleString('nl-NL'), lnk(soortTekst(f[6], f[5]), f[7]), r.van ? fmtDate(r.van) : '', r.tot ? fmtDate(r.tot) : '']; })]],
      ['p', [`Doorlooptijd: ${weekTekst(p.total)}.`, marge(p), PLANNOOT].filter(Boolean).join(' ')], ...naBlokken(p)];
  },
  actions:{ stdWeken(){ FASES.forEach(f => { if (f[0] !== 'tz') set('t.startscan.w.' + f[0], f[2]); }); TOETSEN.forEach(x => { set('t.startscan.tw.' + x[0], x[2]); }); NAFASES.forEach(f => { set('t.startscan.nw.' + f[0], f[2]); }); S.edited = true; persist(); hydrate($('#main')); update(); toast('De standaardweken staan er weer'); },
    toDossier(){ S.d.eisen = EISEN.filter(e => eisStatus(e[1]) !== 'nee').map(e => `${e[0]} (${eisStatus(e[1]) === 'ja' ? 'waarschijnlijk' : 'uitzoeken'}, ${e[2]})`).join('\n'); persist(); toast('Eisen staan in het dossier'); } },
  prompt(){
    return `Je helpt bij de start van een traject volgens het Beleidskompas.
Soort aanleiding: ${S.d.aanleidingType || '-'}
Aanleiding: ${S.d.aanleiding || '[vul in]'}
Wat we al weten: ${S.d.weten || '[vul in]'}
Gewenste datum van besluit: ${get('t.startscan.besluit') || '[onbekend]'}

Mijn eerste inschatting van eisen en toetsen:
${EISEN.map(e => [e[0], eisStatus(e[1])]).filter(r => r[1] !== 'nee').map(r => `- ${r[0]}: ${r[1] === 'ja' ? 'waarschijnlijk' : 'nog uitzoeken'}`).join('\n') || '- geen'}

Maak op maximaal 2 pagina's:
1. Het probleemvermoeden in 3 zinnen, zonder oplossing of instrument.
2. Per vraag 1 t/m 5 van het Beleidskompas: wat weten we, wat niet, wat is de eerste actie.
3. Bij elke eis hierboven: wat we moeten navragen om zeker te zijn.
4. Wie we deze maand moeten spreken, intern en extern.
5. Welke politieke keuzes we eerst moeten navragen omdat ze al vast kunnen liggen.
Zeg bij twijfel "misschien". Verzin geen regels, cijfers of bronnen.`;
  }
};

/* ---------- 3. Sessievoorbereiding ---------- */
const ACTOREN = ['Burgers','Maatschappelijke organisaties','Bedrijven en brancheverenigingen','Andere ministeries','Uitvoeringsorganisatie (beleid)','Uitvoerders met klantcontact','Decentrale overheden','Toezichthouders','Rechtspraak','ICT-dienstverleners','Caribisch Nederland','Wetgevingsjuristen','FEZ','CIO-office','Gedragsdeskundigen','Kennisdirectie','Communicatie'];
const SESSIES = {
  'Probleemverkenning': {doel:'Samen scherp krijgen wat het probleem is, voor wie, en waardoor het komt.', blokken:[
    [10,'Opening en spelregels','Plenair',['Wat doen we met wat u vandaag zegt?']],
    [20,'Voor wie is dit een probleem?','Rondje per actor',['Wat merkt u er zelf van?','Verschilt de probleemdefinitie per actor?']],
    [35,'Oorzaken en gevolgen','Probleemboom in groepen',['Waardoor ontstaat het?','Wat gebeurt er als de overheid niets doet?']],
    [20,'Wat weten we zeker?','Plenair',['Hoe weet u dit?','Welk onderzoek of welke cijfers missen we?']],
    [15,'Wie doet al iets, en afsluiting','Plenair',['Wie is hier al mee bezig?','Wie missen we aan tafel?']]]},
  'Kennistafel': {doel:'Bestaande kennis snel bundelen en kennisgaten benoemen.', blokken:[
    [10,'Vraagstelling','Plenair',['Welke beslissing moet de kennis ondersteunen?']],
    [35,'Wat is bekend?','Korte pitches per deskundige',['Wat staat vast?','Wat werkte eerder niet, en waarom?']],
    [30,'Waar zijn we onzeker over?','Gesprek in groepen',['Waar spreken bronnen elkaar tegen?','Wat kunnen we niet weten vóór invoering?']],
    [25,'Wat moet nog onderzocht?','Prioriteren',['Wat is haalbaar vóór het besluit?','Wie levert wat aan?']]]},
  'Optiesessie': {doel:'Meer en andere oplossingsrichtingen vinden dan de voor de hand liggende.', blokken:[
    [10,'Probleem en doel','Plenair',['Zijn we het eens over het doel?']],
    [30,'Opties bedenken','Eerst alleen, dan in tweetallen',['Wat kan zonder nieuwe regels?','Wat kunnen we schrappen?','Wat doen andere landen of sectoren?']],
    [35,'Werking per optie','Groepen',['Hoe leidt dit tot het doel?','Welke aanname moet waar zijn?']],
    [25,'Haalbaarheid','Plenair',['Kan de uitvoering dit aan?','Kunnen burgers en bedrijven dit aan?']]]},
  'Gevolgenscan-denksessie': {doel:'Gevolgen verdiepen nadat deskundigen de scan apart hebben ingevuld.', blokken:[
    [10,'Uitleg van het voorstel','Plenair',['Is de beleidstheorie duidelijk?']],
    [40,'Tegenstrijdigheden bespreken','Per conflict uit hulpmiddel 16',['Welke keten van oorzaak en gevolg ziet u?','Wat zou u van mening doen veranderen?']],
    [30,'Verdeling, elders en later','Groepen',['Wie merkt het meer dan anderen?','Wat gebeurt buiten Nederland?','Wat speelt over 10 jaar of langer?']],
    [20,'Wat moet getoetst?','Plenair',['Welke verplichte toets volgt hieruit?','Wie zoekt wat uit?']]]},
  'Gesprek met uitvoerders': {doel:'Vroeg horen wat in de praktijk gaat knellen.', blokken:[
    [10,'Wat we van plan zijn','Kort, zonder jargon',['Wat is nog open en wat staat vast?']],
    [35,'Een echte casus doorlopen','Aan de hand van een persoon of bedrijf',['Waar loopt iemand vast?','Welke gegevens heeft u nodig en heeft u die?']],
    [30,'Uitvoerbaarheid','Groepen',['Wat vraagt dit van systemen en mensen?','Welke uitzonderingen komen vaak voor?']],
    [25,'Voorwaarden','Plenair',['Wat moet geregeld zijn vóór de start?','Wanneer wilt u weer meekijken?']]]}
};
function agenda(){
  const s = SESSIES[get('t.sessie.type')] || SESSIES.Probleemverkenning, dur = Number(get('t.sessie.duur')) || 120;
  const tot = s.blokken.reduce((a,b) => a + b[0], 0);
  const mins = s.blokken.map(b => Math.max(5, Math.round(b[0] / tot * dur / 5) * 5));
  const diff = dur - mins.reduce((a,b) => a + b, 0), big = mins.indexOf(Math.max(...mins)); mins[big] += diff;
  const [h, m] = String(get('t.sessie.start') || '10:00').split(':').map(Number);
  let t = h * 60 + (m || 0); const clock = n => String(Math.floor(n / 60) % 24).padStart(2,'0') + ':' + String(n % 60).padStart(2,'0');
  return {doel:s.doel, rows:s.blokken.map((b,i) => { const from = t; t += mins[i]; return {tijd:`${clock(from)}–${clock(t)}`, titel:b[1], vorm:b[2], vragen:b[3]}; })};
}
TOOLS.sessie = {
  nr:3, titel:'Sessievoorbereiding', kort:'Sessievoorbereiding', stap:'Doorlopend: belanghebbenden',
  uitleg:'Kies het soort bijeenkomst en wie komt. Je krijgt een draaiboek met tijden en vragen, een uitnodiging en een seintje wie ontbreekt.',
  init(){ ensure('t.sessie.type','Probleemverkenning'); ensure('t.sessie.duur','120'); ensure('t.sessie.start','10:00'); ensure('t.sessie.actoren', []); },
  view(){
    return `<div class="cols"><section class="panel"><h2>De bijeenkomst</h2>
      ${fld('Soort','t.sessie.type',{type:'select',options:Object.keys(SESSIES)})}
      <div class="row">${fld('Duur','t.sessie.duur',{type:'select',options:[['60','1 uur'],['90','1,5 uur'],['120','2 uur'],['180','3 uur']]})}${fld('Begintijd','t.sessie.start',{type:'time'})}${fld('Datum','t.sessie.datum',{type:'date'})}</div>
      <span class="lbl">Wie nodig je uit?</span>${checks('t.sessie.actoren', ACTOREN)}
      <div id="out-gap"></div></section>
    <section class="panel"><h2>Draaiboek en uitnodiging</h2>${exportButtons()}<div class="stack" id="out-agenda"></div></section></div>`;
  },
  update(){
    const a = get('t.sessie.actoren') || [], g = [];
    if (!a.includes('Burgers') && !a.includes('Maatschappelijke organisaties')) g.push(['warn','Niemand spreekt namens burgers. Wie vertelt hoe dit in het dagelijks leven uitpakt?']);
    if (!a.includes('Uitvoerders met klantcontact')) g.push(['warn','Geen uitvoerder met klantcontact. Alleen de beleidsafdeling van een uitvoerder ziet de praktijk niet.']);
    if (a.length && a.length < 3) g.push(['warn','Weinig verschillende perspectieven. Overweeg minstens drie soorten deelnemers.']);
    $('#out-gap').innerHTML = flags(g);
    $('#out-agenda').innerHTML = blocksToHTML(this.report().slice(1));
  },
  report(){
    const g = agenda(), a = get('t.sessie.actoren') || [], datum = get('t.sessie.datum');
    return [['h1',`${get('t.sessie.type')}: ${S.d.naam || 'naam dossier'}`],
      ['p','Doel: ' + g.doel],
      ['table', [['Tijd','Onderdeel','Werkvorm','Vragen'], ...g.rows.map(r => [r.tijd, r.titel, r.vorm, r.vragen.join('\n')])]],
      ['h2','Uitnodiging'],
      ['p',`Beste deelnemer,\n\nWij verkennen het volgende vraagstuk: ${S.d.probleem || S.d.aanleiding || '[ONTBREEKT: vraagstuk]'}\n\nGraag horen we uw kennis en ervaring tijdens een bijeenkomst (${get('t.sessie.type').toLowerCase()}) op ${datum ? fmtDate(new Date(datum + 'T00:00:00')) : '[ONTBREEKT: datum]'}, vanaf ${get('t.sessie.start')}. ${g.doel}\n\nVan tevoren hoeft u niets voor te bereiden. Na afloop ontvangt u het verslag, zodat u kunt aangeven wat niet klopt.\n\nMet vriendelijke groet,\n[ONTBREEKT: naam]\n${S.d.team || '[ONTBREEKT: team]'}`],
      ['h2','Uitgenodigd'], ['ul', a.length ? a : ['[ONTBREEKT: deelnemers]']]];
  },
  prompt(){
    const g = agenda();
    return `Help mij een bijeenkomst voorbereiden: ${get('t.sessie.type')}, ${get('t.sessie.duur')} minuten.
Doel: ${g.doel}
Vraagstuk: ${S.d.probleem || S.d.aanleiding || '[vul in]'}
Deelnemers (soorten, geen namen): ${(get('t.sessie.actoren') || []).join(', ') || '[vul in]'}

Concept-draaiboek:
${g.rows.map(r => `${r.tijd} ${r.titel} (${r.vorm}): ${r.vragen.join(' / ')}`).join('\n')}

1. Welke vragen zijn te sturend of te vaag? Stel betere voor, in gewone taal.
2. Welk belang kan in deze groep ondersneeuwen, en welke werkvorm voorkomt dat?
3. Welke drie lastige momenten kan ik verwachten en hoe reageer ik?
4. Wie mis ik aan tafel?`;
  }
};

/* ---------- 6. Rapporten vergelijken ---------- */
const STOP = new Set('de het een en of in op van voor met is zijn wat welke hoe dat die dit deze er bij aan als te door om niet ook worden wordt heeft hebben kan kunnen naar over uit tot we wij je nog meer dan waar wie waarom'.split(' '));
const words = s => (String(s).toLowerCase().match(/[a-zà-ÿ0-9-]{3,}/g) || []).filter(w => !STOP.has(w));
const sentences = s => String(s || '').replace(/\s+/g,' ').split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý0-9"'(])/).map(x => x.trim()).filter(x => x.length > 15);
const stem = w => w.length > 6 ? w.slice(0, 6) : w;
const reports = () => get('t.rapporten.list') || [];
/* ---------- 8. Probleemsparring en doelenboom ---------- */
const OPLOSSING = /\b(er (is|zijn) geen|gebrek aan|ontbreekt|ontbreken van|niet verplicht|verplichting|verbod|subsidie|campagne|wetgeving|statiegeld|registratie|loket|app)\b/i;
const VAAG = /\b(steeds (meer|vaker)|veel|vaak|regelmatig|soms|groot|toenemend)\b/i;
function treeHTML(top, mid, bottom, labels){
  const row = (arr, cls) => `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">${arr.length ? arr.map(t => `<div style="flex:1 1 150px;max-width:220px;border:1.5px solid var(--${cls});border-radius:8px;padding:8px;background:var(--surface);text-align:center">${escL(t)}</div>`).join('') : '<span class="empty">nog niets ingevuld</span>'}</div>`;
  return `<div class="stack" style="gap:6px"><span class="help">${labels[0]}</span>${row(top,'line')}<div style="text-align:center;color:var(--muted)">↑</div><div style="border:2px solid var(--accent);background:var(--accent-soft);border-radius:10px;padding:12px;text-align:center;font-weight:600">${escL(mid || labels[1])}</div><div style="text-align:center;color:var(--muted)">↑</div>${row(bottom,'accent')}<span class="help">${labels[2]}</span></div>`;
}
TOOLS.probleem = {
  nr:8, titel:'Probleemsparring en doelenboom', kort:'Probleemsparring', stap:'Vraag 1 en 2',
  uitleg:'Bouw de probleemboom. De tool wijst op verkapte oplossingen en vage hoeveelheden. Daarna keer je de boom om tot een doelenboom.',
  init(){ ensure('t.probleem.doel', {}); },
  view(sub){
    const goal = sub === 'doel';
    const items = [...lines(S.d.oorzaken).map((t,i) => ['o' + i, 'Oorzaak', t]), ...lines(S.d.gevolgenProbleem).map((t,i) => ['g' + i, 'Gevolg', t])];
    const probleem = `<div class="cols"><section class="panel"><h2>Probleem</h2>
        ${fld('Centraal probleem, in één zin','d.probleem',{type:'textarea',rows:2})}
        ${fld('Oorzaken (één per regel)','d.oorzaken',{type:'textarea',rows:5})}
        ${fld('Gevolgen (één per regel)','d.gevolgenProbleem',{type:'textarea',rows:4})}
        ${fld('Omvang, met bron','d.omvang',{type:'textarea',rows:2})}
        ${fld('Huidig beleid en wat de evaluatie zegt','d.huidigBeleid',{type:'textarea',rows:2})}
        ${fld('Als de overheid niets doet','d.nuloptie',{type:'textarea',rows:2})}
        ${fld('Publiek belang: waarom de overheid?','d.publiekBelang',{type:'textarea',rows:2})}</section>
      <div class="stack"><section class="panel"><h2>Probleemboom</h2><div id="out-tree"></div></section>
      <section class="panel"><h2>Sparpunten</h2><div id="out-flags"></div>${exportButtons()}</section></div></div>`;
    const doel = `<div class="cols"><section class="panel"><h2>Keer elke uitspraak om</h2><span class="help">Het Beleidskompas raadt aan negatieve uitspraken uit de probleemboom positief te formuleren.</span>
        ${fld('Centraal doel (omkering van: ' + (S.d.probleem || 'het probleem') + ')','d.doelStrategisch',{type:'textarea',rows:2})}
        ${items.map(([k,soort,t]) => fld(`${soort}: ${t}`, 't.probleem.doel.' + k, {ph: soort === 'Oorzaak' ? 'Wat moet er veranderen?' : 'Welk positief gevolg wil je?'})).join('') || '<p class="empty">Vul eerst oorzaken en gevolgen in.</p>'}</section>
      <div class="stack"><section class="panel"><h2>Doelenboom</h2><div id="out-tree"></div></section>
      <section class="panel"><h2>Maak de doelen meetbaar</h2>
        ${fld('Specifieke doelen, met indicator en jaartal (één per regel)','d.doelSpecifiek',{type:'textarea'})}
        ${fld('Doelgedrag: wie moet wat gaan doen?','d.doelgedrag',{type:'textarea'})}
        ${fld('Randvoorwaarden en criteria','d.randvoorwaarden',{type:'textarea',rows:2})}
        <div id="out-flags"></div>${exportButtons()}</section></div></div>`;
    return `<div class="btns" style="margin-bottom:12px"><a class="btn${goal ? '' : ' primary'}" href="#probleem">Vraag 1: probleemboom</a><a class="btn${goal ? ' primary' : ''}" href="#probleem/doel">Vraag 2: doelenboom</a></div>${goal ? doel : probleem}`;
  },
  update(){
    const f = [];
    if (current.sub === 'doel'){
      const o = lines(S.d.oorzaken).map((t,i) => get('t.probleem.doel.o' + i)).filter(Boolean);
      const g = lines(S.d.gevolgenProbleem).map((t,i) => get('t.probleem.doel.g' + i)).filter(Boolean);
      $('#out-tree').innerHTML = treeHTML(g, S.d.doelStrategisch, o, ['Beoogde positieve gevolgen','Centraal doel','Wat er moet veranderen']);
      lines(S.d.doelSpecifiek).forEach(d => { const miss = []; if (!/\d/.test(d.replace(/\b20\d\d\b/g,''))) miss.push('een streefwaarde'); if (!/\b20\d\d\b/.test(d)) miss.push('een jaartal'); if (miss.length) f.push(['warn', `“${esc(d)}” mist ${miss.join(' en ')}.`]); });
      if (S.d.doelSpecifiek && !f.length) f.push(['good','Elk specifiek doel heeft een streefwaarde en een jaartal.']);
      if (!S.d.doelgedrag) f.push(['warn','Nog geen doelgedrag. Zonder gedrag per doelgroep is de gedragsanalyse niet te maken.']);
    } else {
      $('#out-tree').innerHTML = treeHTML(lines(S.d.gevolgenProbleem), S.d.probleem, lines(S.d.oorzaken), ['Gevolgen','Centraal probleem','Oorzaken']);
      [S.d.probleem, ...lines(S.d.oorzaken)].filter(Boolean).forEach(t => {
        const m = t.match(OPLOSSING); if (m) f.push(['bad', `“${esc(t)}” bevat “${esc(m[0])}”. Is dit een oorzaak, of al een oplossing?`]);
      });
      [S.d.probleem, ...lines(S.d.gevolgenProbleem)].filter(Boolean).forEach(t => { const m = t.match(VAAG); if (m && !/\d/.test(t)) f.push(['warn', `“${esc(m[0])}” in “${esc(t)}”: hoeveel, en hoe weet je dat?`]); });
      if ((S.d.probleem || '').split(/\s+/).length > 30) f.push(['warn','Het centrale probleem is lang. Zitten er twee problemen in één zin?']);
      [['omvang','De omvang ontbreekt.'],['huidigBeleid','Huidig beleid en evaluatie ontbreken.'],['nuloptie','De nuloptie ontbreekt.'],['publiekBelang','Nog niet onderbouwd waarom de overheid aan zet is.']].forEach(([k,msg]) => { if (!S.d[k]) f.push(['warn', msg]); });
      if (!f.length) f.push(['good','Geen automatische opmerkingen. Leg de boom nu voor aan belanghebbenden.']);
    }
    $('#out-flags').innerHTML = flags(f);
  },
  report(){
    const doelen = [...lines(S.d.oorzaken).map((t,i) => [t, get('t.probleem.doel.o' + i) || '']), ...lines(S.d.gevolgenProbleem).map((t,i) => [t, get('t.probleem.doel.g' + i) || ''])];
    return [['h1','Probleem en doel: ' + (S.d.naam || 'naam dossier')],
      ['h2','Centraal probleem'], ['p', S.d.probleem || '[ONTBREEKT: probleem]'],
      ['h2','Oorzaken'], ['ul', lines(S.d.oorzaken)], ['h2','Gevolgen'], ['ul', lines(S.d.gevolgenProbleem)],
      ['h2','Omvang'], ['p', S.d.omvang || '[ONTBREEKT: omvang]'], ['h2','Nuloptie'], ['p', S.d.nuloptie || '[ONTBREEKT: nuloptie]'],
      ['h2','Doel'], ['p', S.d.doelStrategisch || '[ONTBREEKT: centraal doel]'], ['table', [['Uit de probleemboom','Positief geformuleerd'], ...doelen]],
      ['h2','Specifieke doelen'], ['ul', lines(S.d.doelSpecifiek)]];
  },
  prompt(){
    return `Hieronder staat onze concept-probleemanalyse (Beleidskompas, vraag 1). Wees precies en kritisch, niet aardig.

Centraal probleem: ${S.d.probleem || '[vul in]'}
Oorzaken:
${lines(S.d.oorzaken).map(x => '- ' + x).join('\n') || '- [vul in]'}
Gevolgen:
${lines(S.d.gevolgenProbleem).map(x => '- ' + x).join('\n') || '- [vul in]'}
Omvang: ${S.d.omvang || '-'}
Huidig beleid: ${S.d.huidigBeleid || '-'}
Als de overheid niets doet: ${S.d.nuloptie || '-'}

1. Herschrijf het centrale probleem in 1 concrete zin.
2. Welke oorzaken ontbreken of overlappen? Zet bij elke toevoeging "van de AI".
3. Markeer elke plek waar een oplossing in de probleemdefinitie zit.
4. Geef de sterkste andere verklaring voor dit probleem.
5. Welke bewijzen moeten we zoeken, en bij wat voor soort bron?
Noem geen bronnen die niet in mijn tekst staan.`;
  }
};

/* ---------- 9. Claimcheck ---------- */
const CLAIM_CAT = [['','nog beoordelen'],['bron','onderbouwd met bron'],['aanname','aanname'],['mening','mening of keuze'],['geen','geen bewering']];
const claims = () => get('t.claimcheck.items') || [];
function claimHints(s){
  const h = [];
  if (/\d/.test(s)) h.push('cijfer');
  if (/\b(leidt tot|zorgt voor|veroorzaakt|doordat|omdat|als gevolg van|daardoor)\b/i.test(s)) h.push('oorzakelijk verband');
  if (VAAG.test(s)) h.push('vage hoeveelheid');
  if (/\b(zal|zullen|verwacht|naar verwachting|waarschijnlijk)\b/i.test(s)) h.push('voorspelling');
  if (/\b(blijkt|onderzoek|aangetoond|bekend is)\b/i.test(s)) h.push('verwijst naar kennis');
  return h;
}
TOOLS.claimcheck = {
  nr:9, titel:'Claimcheck: hoe weet je dit?', kort:'Claimcheck', stap:'Vraag 1',
  uitleg:'Plak je tekst. Elke zin wordt een bewering die jij beoordeelt: bron, aanname of keuze. Zo zie je meteen welk bewijs ontbreekt.',
  init(){ ensure('t.claimcheck.tekst',''); ensure('t.claimcheck.items', []); },
  view(){
    return `<section class="panel">${fld('Je tekst','t.claimcheck.tekst',{type:'textarea',rows:6})}<div class="btns"><button class="btn primary" data-act="split">Splits in beweringen</button><button class="btn" data-act="fromDossier">Neem probleemanalyse uit dossier</button></div></section>
      <section class="panel" style="margin-top:16px"><h2>Beoordeel elke bewering</h2><div id="out-sum"></div>
      <div class="scroll"><table><tr><th>Bewering</th><th>Soort</th><th>Bron, of wie het kan weten</th></tr>${claims().map((c,i) => `<tr><td>${escL(c.t)}<br>${claimHints(c.t).map(h => `<span class="tag warn">${h}</span>`).join(' ')}</td><td>${selectBare(`t.claimcheck.items.${i}.k`, CLAIM_CAT, 'Soort bewering')}</td><td><textarea data-k="t.claimcheck.items.${i}.bron" rows="2" aria-label="Bron"></textarea></td></tr>`).join('')}</table></div>
      ${claims().length ? '' : '<p class="empty">Nog geen beweringen. Plak een tekst en klik op Splits.</p>'}
      ${exportButtons('<button class="btn" data-act="csv">Download CSV</button>')}</section>`;
  },
  update(){
    const c = claims(), n = k => c.filter(x => (x.k || '') === k).length;
    const parts = [['bron','good','met bron'],['aanname','warn','aanname'],['mening','ai','keuze'],['','bad','nog beoordelen']];
    const noSrc = c.filter(x => x.k === 'bron' && !x.bron).length;
    $('#out-sum').innerHTML = c.length ? `<div class="btns">${parts.map(([k,cls,l]) => `<span class="tag ${cls}">${n(k)} ${l}</span>`).join('')}</div><div style="display:flex;height:10px;border-radius:6px;overflow:hidden;background:var(--line);margin-top:8px">${[['bron','good'],['aanname','warn'],['mening','mark'],['geen','muted']].map(([k,col]) => `<div style="width:${n(k) / c.length * 100}%;background:var(--${col})"></div>`).join('')}</div>` + (noSrc ? flags([['bad', `${noSrc} bewering(en) staan als onderbouwd, maar zonder bron.`]]) : '') : '';
  },
  csv(){ return [['Bewering','Soort','Bron of wie'], ...claims().map(c => [c.t, (CLAIM_CAT.find(x => x[0] === (c.k || '')) || [])[1], c.bron || ''])]; },
  report(){ const open = claims().filter(c => c.k !== 'geen' && (c.k !== 'bron' || !c.bron)); return [['h1','Ontbrekend bewijs'], ['p', `${open.length} van ${claims().filter(c => c.k !== 'geen').length} beweringen zijn nog niet met een bron onderbouwd.`], ['table', [['Bewering','Soort','Wie kan het weten'], ...open.map(c => [c.t, (CLAIM_CAT.find(x => x[0] === (c.k || '')) || [])[1], c.bron || ''])]]]; },
  actions:{
    split(){ const old = new Map(claims().map(c => [c.t, c])); set('t.claimcheck.items', sentences(get('t.claimcheck.tekst')).map(t => old.get(t) || {t, k:'', bron:''})); persist(); render(); if (!claims().length) toast('Geen zinnen gevonden. Plak eerst een tekst.'); },
    fromDossier(){ const t = [S.d.probleem, ...lines(S.d.oorzaken), ...lines(S.d.gevolgenProbleem), S.d.omvang, S.d.huidigBeleid, S.d.nuloptie].filter(Boolean).map(x => /[.!?]$/.test(x) ? x : x + '.').map(x => x[0].toUpperCase() + x.slice(1)).join(' '); if (!t) return toast('Het dossier heeft nog geen probleemtekst.'); set('t.claimcheck.tekst', t); this.split(); }
  },
  prompt(){
    return `Controleer onderstaande beweringen op onderbouwing. Je bent niet zelf de bron.
Geef een tabel: nr | bewering | soort (feit, oorzakelijk verband, voorspelling, keuze) | welk bewijs nodig is | wat voor bron dat kan leveren | hoe de bewering voorzichtiger kan.
Zet de drie beweringen waar het hele betoog op rust bovenaan.

${claims().length ? claims().filter(c => c.k !== 'geen').map((c,i) => `${i + 1}. ${c.t}`).join('\n') : get('t.claimcheck.tekst') || '[plak tekst]'}`;
  }
};
TOOLS.claimcheck.actions.fromDossier = TOOLS.claimcheck.actions.fromDossier.bind(TOOLS.claimcheck.actions);
