/* ---------- links naar het Beleidskompas ---------- */
const KC = 'https://www.kcbr.nl/ontwikkelen-beleid-en-regelgeving/beleidskompas';
const L = {
  kompas:['Beleidskompas', KC],
  bel:['Wie zijn belanghebbenden en waarom?', KC + '/wie-zijn-belanghebbenden-en-waarom'],
  v1:['1. Wat is het probleem?', KC + '/1-wat-het-probleem'],
  v2:['2. Wat is het beoogde doel?', KC + '/2-wat-het-beoogde-doel'],
  v3:['3. Wat zijn opties om het doel te realiseren?', KC + '/3-wat-zijn-opties-om-het-doel-te-realiseren'],
  v4:['4. Wat zijn de gevolgen van deze opties?', KC + '/4-wat-zijn-de-gevolgen-van-deze-opties'],
  v5:['5. Wat is de voorkeursoptie?', KC + '/5-wat-de-voorkeursoptie'],
  kennis:['Kennisgedreven beleid maken', KC + '/kennisgedreven-beleid-maken'],
  eisen:['Verplichte kwaliteitseisen', KC + '/verplichte-kwaliteitseisen'],
  toetsers:['Toetsingsinstanties', KC + '/toetsingsinstanties'],
  hulp:['Hulppagina’s', KC + '/hulppaginas'],
  achtergrond:['Achtergrond Beleidskompas', KC + '/achtergrond-beleidskompas'],
  formats:['Formats en formulieren', 'https://www.kcbr.nl/beleid-en-regelgeving-ontwikkelen/beleidskompas/hulppaginas/formats'],
  werkpdf:['Werkdocument Beleidskompas (pdf)', 'https://www.kcbr.nl/sites/default/files/2025-12/021_T1_20251210%20Beleidskompasformulier.pdf'],
  icdocx:['Formulier voor internetconsultatie (Word)', 'https://www.kcbr.nl/sites/default/files/2024-01/240118%20Toegankelijk%20BK-formulier%20voor%20internetconsultatie%20-%20ingangsdatum%201%20oktober%202023.docx'],
  scan:['De Gevolgenscan (pdf)', GS],
  wijzer:['Verplichte-toetsenwijzer', 'https://www.kcbr.nl/beleid-en-regelgeving-ontwikkelen/beleidskompas/4-wat-zijn-de-gevolgen-van-deze-opties/41-verplichte-toetsenwijzer'],
  mvt:['Schrijfwijzer memorie van toelichting', 'https://www.kcbr.nl/beleid-en-regelgeving-ontwikkelen/schrijfwijzer-memorie-van-toelichting'],
  doen:['Doenvermogentoets', KE + 'doenvermogen'],
  regeldruk:['Regeldruk', KE + 'regeldruk'],
  recht:['Rechtmatigheid', 'https://www.kcbr.nl/beleid-en-regelgeving-ontwikkelen/beleidskompas/3-wat-zijn-opties-om-het-doel-te-realiseren/32-rechtmatigheid'],
  uitvoer:['Uitvoerbaarheid', 'https://www.kcbr.nl/beleid-en-regelgeving-ontwikkelen/beleidskompas/3-wat-zijn-opties-om-het-doel-te-realiseren/35-uitvoerbaarheid'],
  evalueren:['Evalueren en monitoren van beleid', KC + '/5-wat-de-voorkeursoptie/51-evalueren-en-monitoren-van-beleid']
};
const ext = (key, text) => `<a href="${L[key][1]}" target="_blank" rel="noopener">${esc(text || L[key][0])} ↗</a>`;
const TOOLLINKS = {actoren:['bel'], verslag:['bel'], oefengesprek:['bel'], kennisscan:['kennis'], doelen:['v2'], gedrag:['v2'], jurist:['v3','recht'], uitvoeringslessen:['v3','uitvoer'], regeldruk:['v4','regeldruk'], taal:['v5','mvt'], monitor:['v5','evalueren'], consultatie:['toetsers','formats'], coach:['kompas','hulp'], geheugen:['kennis'],
  startscan:['kompas','eisen','wijzer'], sessie:['bel'], rapporten:['kennis'], probleem:['v1','v2'], claimcheck:['kennis','v1'], opties:['v3'], extra:['v4','scan'], bundelen:['v4','scan'], doenvermogen:['v4','doen'], bron:['v5','formats','mvt'], consistentie:['v5'], tegenspraak:['v5','toetsers'], adviezen:['toetsers','formats'], formulier:['werkpdf','icdocx','formats']};
const toolLinks = id => TOOLLINKS[id] ? `<p class="lees"><strong>Op kcbr.nl:</strong> ${TOOLLINKS[id].map(k => ext(k)).join(' <span aria-hidden="true">·</span> ')}</p>` : '';

/* ---------- menu en kruimelpad ---------- */
const MENU = [
  {nr:'start', kop:'Starten', t:['startscan']},
  {nr:'mensen', kop:'Wie zijn belanghebbenden en waarom?', link:'bel', t:['actoren','sessie','verslag','oefengesprek']},
  {nr:'?', kop:'Hoe weet je dit?', link:'kennis', t:['rapporten','kennisscan']},
  {nr:'1', kop:'Wat is het probleem?', link:'v1', t:['probleem','claimcheck']},
  {nr:'2', kop:'Wat is het beoogde doel?', link:'v2', t:['doelen','gedrag'], extra:[['#probleem/doel','Doelenboom']]},
  {nr:'3', kop:'Wat zijn opties om het doel te realiseren?', link:'v3', t:['opties','jurist','uitvoeringslessen']},
  {nr:'4', kop:'Wat zijn de gevolgen van deze opties?', link:'v4', t:['extra','bundelen','doenvermogen','regeldruk']},
  {nr:'5', kop:'Wat is de voorkeursoptie?', link:'v5', t:['bron','consistentie','tegenspraak','taal','monitor']},
  {nr:'eind', kop:'Consulteren en toetsen', link:'toetsers', t:['consultatie','adviezen']},
  {nr:'door', kop:'Door het hele traject', t:['coach','geheugen']}
];
const svgIcoon = path => `<svg viewBox="-14 -14 28 28" aria-hidden="true">${path}</svg>`;
function blokInhoud(nr){
  if (nr === 'start') return svgIcoon('<path d="M-6 -9L9 0L-6 9Z"/>');
  if (nr === 'mensen') return svgIcoon('<circle cy="-6" r="5"/><path d="M-8 11v-3a8 8 0 0 1 16 0v3z"/><circle cx="-11" cy="-2" r="3"/><circle cx="11" cy="-2" r="3"/>');
  if (nr === 'eind') return svgIcoon('<path d="M-9 0L-3 7L10 -7" fill="none" stroke="currentColor" stroke-width="4"/>');
  if (nr === 'door') return svgIcoon('<circle cx="-2" cy="-2" r="7" fill="none" stroke="currentColor" stroke-width="3"/><path d="M3 3L10 10" stroke="currentColor" stroke-width="4"/>');
  if (nr === 'map') return svgIcoon('<path d="M-11 -8h8l3 3h11v13h-22z"/>');
  return nr;
}
const stapLabel = g => `<span class="stap"><span class="stapnr">${blokInhoud(g.nr)}</span><span class="staptekst">${esc(g.kop)}</span></span>`;
const isDoel = () => current.id === 'probleem' && current.sub === 'doel';
const huidigeGroep = () => MENU.find(g => isDoel() ? g.nr === '2' : g.t.includes(current.id));
const metNr = g => (/^[1-5]$/.test(g.nr) ? g.nr + '. ' : '') + g.kop;
function renderMenu(){
  const item = (href, label, on, cls = '') => `<li><a class="${cls}" href="${href}"${on ? ' aria-current="page"' : ''}>${esc(label)}</a></li>`;
  const wide = window.matchMedia('(min-width:901px)').matches;
  const kop = g => `<div class="groepkop"><span class="stapnr">${blokInhoud(g.nr)}</span><span class="groeptekst">${esc(g.kop)}</span>${g.link ? `<a href="${L[g.link][1]}" target="_blank" rel="noopener" aria-label="${esc(g.kop)} op kcbr.nl" title="Lees op kcbr.nl">↗</a>` : ''}</div>`;
  $('#strip').innerHTML = `<details${wide ? ' open' : ''}><summary>Menu</summary>
    <ul>${item('#kompas', 'Overzicht', current.id === 'kompas')}${item('#formulier', 'Beleidskompasformulier', current.id === 'formulier', 'formlink')}</ul>
    ${MENU.map(g => `<div class="groep">${kop(g)}<ul>${g.t.map(id => item('#' + id, TOOLS[id].kort, current.id === id && !isDoel())).join('')}${(g.extra || []).map(([h, l]) => item(h, l, isDoel())).join('')}</ul></div>`).join('')}
    <div class="groep">${kop({nr:'map', kop:'Dossier'})}<ul>${item('#dossier', 'Alle gegevens', current.id === 'dossier')}${item('#opslaan', 'Opslaan als Word', current.id === 'opslaan')}</ul></div></details>`;
}
function renderCrumbs(){
  const fixed = {start:'Start', openen:'Open bestaand dossier', kompas:'Overzicht', dossier:'Alle gegevens', opslaan:'Opslaan als Word', nieuw:'Begin een nieuw dossier', feedback:'Feedback'};
  const parts = current.id === 'start' ? [] : ['<a href="#start">Start</a>'];
  if (!PORTAAL.includes(current.id) && current.id !== 'kompas') parts.push('<a href="#kompas">Overzicht</a>');
  const group = huidigeGroep();
  if (group) parts.push(esc(metNr(group)));
  parts.push(esc(fixed[current.id] || TOOLS[current.id].titel));
  $('#crumbs').innerHTML = parts.join(' <span aria-hidden="true">›</span> ');
}

/* ---------- het Beleidskompasformulier ---------- */
const q = (l, v, f, kopje) => ({l, v, f:f.map(x => Array.isArray(x) ? x : [x]), kopje});
const VRAAGKOP = {1:'Wat is het probleem?', 2:'Wat is het beoogde doel?', 3:'Wat zijn opties om het doel te realiseren?', 4:'Wat zijn de gevolgen van de opties?', 5:'Wat is de voorkeursoptie?'};
const UITVOERBAAR = [['uitvoering','Uitvoerbaarheid'], ['doenvermogen','Doenvermogen'], ['regeldruk','Regeldruk'], ['toezicht','Toezicht en handhaving']];
const FORM = {
  werk:{
    titel:'Beleidskompasformulier (werkdocument)', kort:'Werkdocument', bron:'werkpdf',
    uitleg:'Dit volgt de pdf van KCBR; de formulering kan op onderdelen licht afwijken. Je werkt het formulier gedurende het hele traject bij.',
    secties:[
      {id:'b', titel:'Wie zijn belanghebbenden en waarom?', link:'bel', tools:['actoren','sessie','verslag'], vragen:[
        q('', 'Wie zijn direct of indirect belanghebbenden bij het betreffende vraagstuk?', ['belanghebbenden']),
        q('', 'Wie beschikken er over relevante kennis over en ervaring met het vraagstuk?', ['kennisdragers']),
        q('', 'Op welke wijze ga je belanghebbenden in de verschillende fasen van het beleidstraject betrekken?', ['betrekken'])]},
      {id:'1', nr:1, titel:VRAAGKOP[1], link:'v1', tools:['probleem','claimcheck','rapporten','kennisscan'], vragen:[
        q('a', 'Wat is vermoedelijk het probleem?', ['probleem']),
        q('b', 'Wat zijn de oorzaken van het probleem?', ['oorzaken']),
        q('c', 'Wat is de omvang van het probleem?', ['omvang']),
        q('d', 'Wat is het huidige beleid en wat leren we van de evaluatie daarvan?', ['huidigBeleid']),
        q('e', 'Wat gebeurt er als de overheid niets doet (nuloptie)? Wat rechtvaardigt overheidsinterventie?', [['nuloptie','Nuloptie'], ['publiekBelang','Rechtvaardiging']])],
        check:['Hoe weet je dit?','Voor wie is de huidige of verwachte situatie een probleem?','Verschilt de probleemdefinitie per actor?','Wie is hier al mee bezig, ook bij andere departementen of bestuurslagen?']},
      {id:'2', nr:2, titel:VRAAGKOP[2], link:'v2', tools:['probleem','doelen','gedrag'], vragen:[
        q('a', 'Wat zijn de beleidsdoelen?', [['doelStrategisch','Strategisch doel'], ['doelSpecifiek','Specifieke doelen']]),
        q('b', 'Aan welke duurzame ontwikkelingsdoelen (SDG’s) en brede welvaartsuitkomsten dragen de doelen bij?', ['sdg']),
        q('c', 'Zijn er specifieke randvoorwaarden en criteria die volgen uit de probleemanalyse, het budget of andere beperkingen?', ['randvoorwaarden']),
        q('a', 'Van wie wil je gedragsverandering, gegeven het doel?', ['doelgroepen'], 'Gedragsperspectief (betrek een gedragskundige van je ministerie)'),
        q('b', 'Welk gewenst gedrag wil je zien per doelgroep?', ['doelgedrag']),
        q('c', 'Wat is het huidige c.q. verwachte gedrag per doelgroep?', ['huidigGedrag']),
        q('d', 'Welke gedragsbepalende factoren verklaren het huidige gedrag, en belemmeren of stimuleren ze het gewenste gedrag?', ['gedragsfactoren'])],
        check:['Hoe weet je dit?','Verschillen de doelstellingen per belanghebbende?']},
      {id:'3', nr:3, titel:VRAAGKOP[3], link:'v3', tools:['opties','jurist','uitvoeringslessen'], vragen:[
        q('a', 'Wat zijn kansrijke aangrijpingspunten voor beleid, op basis van de probleem- en oorzakenanalyse, doelenboom, gedragsanalyse en andere bronnen zoals evaluaties?', ['aangrijpingspunten']),
        q('b', 'Wat zijn kansrijke beleidsopties voor de aangrijpingspunten?', ['opties']),
        q('c', 'Wat is de beleidstheorie per kansrijke beleidsoptie?', ['beleidstheorie']),
        q('', 'Hoe gaat de beleidsoptie het gewenste gedrag stimuleren?', ['gedragStimuleren'], 'Gedragsperspectief (betrek een gedragskundige)')],
        check:['Hoe weet je dit?','Heb je de belanghebbenden betrokken bij het samenstellen van de beleidsopties?']},
      {id:'4', nr:4, titel:VRAAGKOP[4], link:'v4', tools:['bundelen','extra','doenvermogen','regeldruk','startscan'], vragen:[
        q('a', 'Wat zijn de verwachte gevolgen gegeven je beleidstheorie?', ['gevolgen']),
        q('b', 'Welke verplichte toetsen zijn op jouw traject van toepassing?', ['eisen']),
        q('c', 'Wat is de beste analysemethode om systematisch je aannames te valideren?', ['analysemethode'])]},
      {id:'5', nr:5, titel:VRAAGKOP[5], link:'v5', tools:['tegenspraak','consistentie','bron','monitor'], vragen:[
        q('a', 'Beschrijf je voorkeursoptie.', ['voorkeur']),
        q('b', 'Hoe beoordeel je de gekozen optie in termen van doeltreffendheid en doelmatigheid?', [['doeltreffendheid','Doeltreffendheid'], ['doelmatigheid','Doelmatigheid']]),
        q('', '… uitvoerbaarheid voor alle relevante partijen (inclusief doenvermogen, regeldruk en handhaving)?', UITVOERBAAR),
        q('', '… brede maatschappelijke impact?', ['maatschappelijk']),
        q('c', 'Wat zijn de risico’s en onzekerheden in dit voorstel?', ['risicos']),
        q('d', 'Hoe zien de voorgenomen monitoring en evaluatie eruit?', ['evaluatie'])]}
    ]
  },
  ic:{
    titel:'Beleidskompasformulier voor internetconsultatie', kort:'Voor internetconsultatie', bron:'icdocx',
    uitleg:'Deze versie kijkt terug op de stappen vóór de consultatie. Vul elk vak in en haal geen vragen weg; bij een technische of beleidsarme wijziging mag “n.v.t.”. De vragen zijn overgenomen van een gepubliceerd formulier: neem de tekst uiteindelijk over in het officiële Word-bestand.',
    secties:[
      {id:'b', titel:'Wie zijn belanghebbenden en waarom?', link:'bel', tools:['actoren','sessie','verslag'], vragen:[
        q('', 'Wie zijn direct of indirect belanghebbenden bij het betreffende vraagstuk?', ['belanghebbenden']),
        q('', 'Wie beschikken er over relevante kennis over en ervaring met het vraagstuk?', ['kennisdragers']),
        q('', 'Op welke wijze zijn belanghebbenden tot nu toe in de verschillende fasen van het beleidstraject betrokken?', ['betrokken'])]},
      {id:'1', nr:1, titel:VRAAGKOP[1], link:'v1', tools:['probleem','claimcheck'], vragen:[
        q('a', 'Wat is het probleem?', ['probleem']),
        q('b', 'Wat zijn de oorzaken van het probleem?', ['oorzaken']),
        q('c', 'Wat is de omvang van het probleem?', ['omvang']),
        q('d', 'Wat is het huidige beleid en wat heeft de evaluatie opgeleverd?', ['huidigBeleid']),
        q('e', 'Wat gebeurt er als de overheid niets doet (nuloptie)? Wat rechtvaardigt overheidsinterventie?', [['nuloptie','Nuloptie'], ['publiekBelang','Rechtvaardiging']])]},
      {id:'2', nr:2, titel:VRAAGKOP[2], link:'v2', tools:['probleem','doelen','gedrag'], vragen:[
        q('a', 'Wat zijn de beleidsdoelen?', [['doelStrategisch','Strategisch doel'], ['doelSpecifiek','Specifieke doelen']]),
        q('b', 'Aan welke duurzame ontwikkelingsdoelen (sustainable development goals, SDG’s) en brede welvaartsuitkomsten dragen de doelen bij?', ['sdg'])]},
      {id:'3', nr:3, titel:VRAAGKOP[3], link:'v3', tools:['opties','jurist','uitvoeringslessen'], vragen:[
        q('a', 'Wat zijn kansrijke aangrijpingspunten om het doel te realiseren?', ['aangrijpingspunten']),
        q('b', 'Wat zijn, gegeven de aangrijpingspunten, kansrijke beleidsopties?', ['opties']),
        q('c', 'Wat is de beleidstheorie (doelenboom) per kansrijke beleidsoptie?', ['beleidstheorie'])]},
      {id:'4', nr:4, titel:VRAAGKOP[4], link:'v4', tools:['bundelen','regeldruk','startscan'], vragen:[
        q('a', 'Wat zijn de verwachte gevolgen per beleidsoptie?', ['gevolgen']),
        q('b', 'Welke verplichte toetsen zijn van toepassing en wat zijn daarvan de uitkomsten (voor zover bekend)?', [['eisen','Toetsen'], ['toetsuitkomsten','Uitkomsten']])]},
      {id:'5', nr:5, titel:VRAAGKOP[5], link:'v5', tools:['tegenspraak','consistentie','monitor'], vragen:[
        q('a', 'Wat is het voorstel?', ['voorkeur']),
        q('b', 'Hoe houdt het voorstel rekening met doeltreffendheid en doelmatigheid?', [['doeltreffendheid','Doeltreffendheid'], ['doelmatigheid','Doelmatigheid']]),
        q('', '… uitvoerbaarheid voor alle relevante partijen (inclusief doenvermogen, regeldruk en handhaving)?', UITVOERBAAR),
        q('', '… brede maatschappelijke impact?', ['maatschappelijk']),
        q('c', 'Wat zijn de risico’s en onzekerheden van dit voorstel?', ['risicos']),
        q('d', 'Hoe ziet de voorgenomen monitoring en evaluatie eruit?', ['evaluatie'])]}
    ]
  }
};
const sectionKeys = s => s.vragen.flatMap(v => v.f.map(f => f[0]));
const formKeys = key => FORM[key].secties.flatMap(sectionKeys);
const klein = t => /^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
const secKop = s => (s.nr ? s.nr + '. ' : '') + s.titel;
function formBlocks(key){
  const F = FORM[key];
  const out = [['h1', F.titel], ['p', 'Titel: ' + (S.d.naam || '[ONTBREEKT: titel]')]];
  F.secties.forEach(s => {
    out.push(['h2', secKop(s)]);
    s.vragen.forEach(v => {
      if (v.kopje) out.push(['note', v.kopje]);
      out.push(['q', (v.l ? v.l + ') ' : '') + v.v]);
      v.f.forEach(([k, sub]) => out.push(['p', (sub ? sub + ': ' : '') + (String(S.d[k] || '').trim() || `[ONTBREEKT: ${klein(sub || DLABEL[k])}]`)]));
    });
    if (s.check) out.push(['note', 'Checkvragen: ' + s.check.join(' ')]);
  });
  out.push(['link', 'Uitleg bij elke vraag: het Beleidskompas op kcbr.nl', KC]);
  return out;
}
FORMATS.werk = {naam:'Beleidskompasformulier (werkdocument)', velden:formKeys('werk'), hint:'De volledige invulversie staat onder “Beleidskompasformulier”.', blocks:() => formBlocks('werk')};
FORMATS.consultatie = {naam:'Formulier voor internetconsultatie', velden:formKeys('ic'), hint:'Neem de tekst over in het officiële Word-formulier van KCBR.', blocks:() => formBlocks('ic')};

/* wat de hulpmiddelen al weten; vult alleen lege velden */
const SUGGEST = {
  belanghebbenden:() => list('t.sessie.actoren').join(', '),
  opties:() => FILLED.opties() ? list('t.opties.list').filter(o => o.naam).map(o => o.soort.toLowerCase().startsWith(o.naam.toLowerCase()) ? o.soort : `${o.naam} (${o.soort.toLowerCase()})`).join('\n') : '',
  beleidstheorie:() => FILLED.opties() ? list('t.opties.list').filter(o => o.naam && o.theorie).map(o => `${o.naam}: ${o.theorie}${o.aanname ? ' Aanname: ' + o.aanname : ''}`).join('\n') : '',
  gevolgen:() => { const b = bundle(); return THEMAS.filter(([id]) => b.by[id]).map(([id]) => `${tn(id)}: ${b.by[id].map(x => x.t).join('; ')}`).join('\n'); },
  eisen:() => {
    if (!Object.values(get('t.startscan.q') || {}).some(v => v !== 'onbekend')) return '';
    const pick = test => EISEN.filter(e => test(eisStatus(e[1]))).map(e => e[0]);
    const ja = pick(v => v === 'ja'), open = pick(v => v !== 'ja' && v !== 'nee');
    return [ja.length ? 'Waarschijnlijk van toepassing: ' + ja.join('; ') + '.' : '', open.length ? 'Nog uit te zoeken: ' + open.join('; ') + '.' : ''].filter(Boolean).join('\n');
  },
  doenvermogen:() => { const st = list('t.doenvermogen.list').filter(s => s.wat); if (!st.length) return ''; const r = st.filter(s => TOOLS.doenvermogen.risks(s).length >= 2); return `Eerste inschatting: de route telt ${st.length} stappen. ${r.length ? 'Kwetsbare stappen: ' + r.map(s => s.wat).join('; ') + '.' : 'Geen stap stapelt meerdere risico’s.'}`; }
};

TOOLS.formulier = {
  nr:'', titel:'Beleidskompasformulier', kort:'Formulier', stap:'Het eindproduct',
  uitleg:'Hier komt alles samen. De vakken zijn dezelfde gegevens als in je dossier: wat je in een hulpmiddel invult, staat hier al.',
  init(){ ensure('t.formulier.variant', 'werk'); ensure('t.formulier.check', {}); },
  view(){
    const key = get('t.formulier.variant'), F = FORM[key];
    const field = (v, [k, sub]) => `<div class="field">${sub ? `<label for="fm-${k}">${sub}</label>` : ''}<textarea id="fm-${k}" data-k="d.${k}" rows="3"${sub ? '' : ` aria-label="${esc(v.v)}"`}></textarea><div class="onder"><button class="btn small" data-act="nvt" data-f="${k}">Zet n.v.t.</button></div></div>`;
    return `<div class="varianten" role="group" aria-label="Versie van het formulier">${Object.entries(FORM).map(([k, f]) => `<button class="tab" data-act="variant" data-v="${k}" aria-pressed="${k === key}">${f.kort}</button>`).join('')}</div>
    <section class="panel formkop"><p style="margin:0">${F.uitleg}</p><div id="out-progress"></div>
      ${exportButtons('<button class="btn" data-act="autofill">Vul lege vakken uit de hulpmiddelen</button>' + ext(F.bron, 'Officieel formulier'))}${SCHOONUITLEG}</section>
    ${F.secties.map(s => `<section class="blok" id="sec-${s.id}"><div class="blokkop"><span class="stapnr">${blokInhoud(s.nr ? String(s.nr) : 'mensen')}</span><h2>${esc(s.titel)}</h2><span class="teller" data-sec="${s.id}"></span></div><div class="blokinhoud">
      <p class="lees">${ext(s.link, 'Uitleg op kcbr.nl')} <span aria-hidden="true">·</span> Hulpmiddelen: ${s.tools.map(t => `<a href="#${t}">${esc(TOOLS[t].kort)}</a>`).join(', ')}</p>
      ${s.vragen.map(v => `${v.kopje ? `<h3>${esc(v.kopje)}</h3>` : ''}<div class="vraag"><p class="vraagtekst">${v.l ? `<span class="letter">${v.l}</span>` : ''}<span>${esc(v.v)}</span></p>${v.f.map(f => field(v, f)).join('')}</div>`).join('')}
      ${s.check ? `<fieldset class="checkvragen"><legend>Checkvragen</legend>${s.check.map((c, i) => `<label><input type="checkbox" data-k="t.formulier.check.${key}${s.id}_${i}"> <span>${esc(c)}</span></label>`).join('')}</fieldset>` : ''}
    </div></section>`).join('')}`;
  },
  update(){
    const F = FORM[get('t.formulier.variant')], filled = k => String(S.d[k] || '').trim() !== '';
    let done = 0, all = 0;
    F.secties.forEach(s => { const keys = sectionKeys(s), n = keys.filter(filled).length; done += n; all += keys.length; const el = $(`.teller[data-sec="${s.id}"]`); if (el) el.textContent = `${n} van ${keys.length}`; });
    $('#out-progress').innerHTML = `<div class="meter" role="img" aria-label="${done} van ${all} vakken ingevuld"><div style="width:${done / all * 100}%"></div></div><span class="help">${done} van ${all} vakken ingevuld</span>`;
  },
  report(){ return formBlocks(get('t.formulier.variant') || 'werk'); },
  actions:{
    variant(b){ set('t.formulier.variant', b.dataset.v); persist(); render(); },
    nvt(b){
      const k = b.dataset.f;
      if (String(S.d[k] || '').trim()) return toast('Dit vak is al ingevuld.');
      S.d[k] = 'n.v.t.'; S.edited = true; $('#fm-' + k).value = 'n.v.t.'; persist(); update();
    },
    autofill(){
      const done = formKeys(get('t.formulier.variant')).filter(k => !String(S.d[k] || '').trim() && SUGGEST[k]).filter(k => { const v = SUGGEST[k](); if (v) S.d[k] = v; return !!v; });
      if (done.length){ S.edited = true; persist(); render(); }
      toast(done.length ? `Aangevuld: ${done.map(k => klein(DLABEL[k])).join(', ')}. Controleer deze vakken.` : 'Niets om aan te vullen. Vul eerst de hulpmiddelen in.');
    }
  },
  prompt(){
    return `Hieronder staat ons concept van het ${FORM[get('t.formulier.variant') || 'werk'].titel}.
Controleer per vraag:
1. Beantwoordt de tekst echt de vraag?
2. Is het concreet en onderbouwd (hoe weten we dit)?
3. Sluit het aan op de andere antwoorden (probleem, doel, opties, gevolgen, voorkeur)?
Voeg geen feiten of bronnen toe. Noem bij lege vakken wat we moeten uitzoeken en bij wie. Herschrijf alleen op verzoek.

${blocksToText(formBlocks(get('t.formulier.variant') || 'werk'))}`;
  }
};

window.matchMedia('(min-width:901px)').addEventListener('change', () => { if (S.gemaakt) renderMenu(); });
