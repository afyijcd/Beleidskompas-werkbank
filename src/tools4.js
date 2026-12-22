/* ---------- de overige nummers uit de kansenmatrix: 2, 4, 5, 7, 10, 11, 13, 14, 18, 22, 23, 24, 26 en 27 ----------
   De nummers en de omschrijving komen uit "AI in het Beleidskompas: werkprocessen en kansenmatrix" (10 december 2026).
   Vragen, groepen en onderwerpen volgen de pagina's van KCBR (geraadpleegd 22 december 2026). Nr. 28 en 29 zijn
   daar afgeraden en dus bewust geen hulpmiddel. De meeste hulpmiddelen zijn een lijst met rijen; de velden staan in
   RIJEN, zodat de werkbank, de Word-documenten en de agent dezelfde velden en keuzes gebruiken. */
const KIES = ['', 'kies…'];
/* [sleutel, label, soort, keuzes]: t = regel, a = tekstvak, n = getal, d = datum, s = keuzelijst */
const RIJEN = {
  actoren:[['groep','Groep','t'], ['rol','Rol in dit traject','s',[KIES,['direct','direct belanghebbend'],['indirect','indirect belanghebbend'],['kennis','heeft kennis of ervaring'],['nvt','speelt hier niet']]], ['wie','Wie precies (organisatie of rol, geen namen)','t'], ['belang','Welk belang of welke kennis?','a'], ['hoe','Wanneer en hoe betrekken?','a']],
  verslag:[['wat','Wat is gezegd','a'], ['soort','Soort','s',[KIES,['inzicht','inzicht of ervaring'],['zorg','zorg of bezwaar'],['gevolg','mogelijk gevolg'],['afspraak','afspraak of actie'],['vraag','open vraag']]], ['van','Van wie (rol, geen naam)','t'], ['th','Thema Gevolgenscan (alleen bij een gevolg)','s',[['','geen'], ...THEMAS.map(t => [t[0], `${t[0]}. ${t[2]}`])]], ['wie','Wie pakt het op (rol)','t'], ['voor','Voor wanneer','d']],
  oefengesprek:[['vraag','Je vraag','a'], ['les','Wat merkte je in het oefengesprek?','a'], ['beter','Betere vraag','a']],
  kennisscan:[['vraag','Kennisvraag','a'], ['stand','Wat weten we?','s',[KIES,['bekend','bekend, met bron'],['deels','deels bekend'],['gat','kennisgat']]], ['bekend','Wat is bekend, en uit welke bron?','a'], ['waar','Waar zoeken of bij wie navragen?','t'], ['voor','Nodig vóór','d']],
  doelen:[['niveau','Niveau','s',[KIES,['strategisch','strategisch doel (impact)'],['specifiek','specifiek doel (outcome)'],['gedrag','doelgedrag (output)']]], ['doel','Doel','a'], ['indicator','Indicator: waaraan zie je het?','t'], ['nul','Nulmeting: stand nu, met bron','t'], ['streef','Streefwaarde','t'], ['jaar','Jaar','n'], ['bw','SDG of indicator brede welvaart','t']],
  gedrag:[['groep','Doelgroep: van wie wil je ander gedrag?','t'], ['gewenst','Welk gewenst gedrag wil je zien?','a'], ['huidig','Wat is het huidige of verwachte gedrag?','a'], ['rem','Wat belemmert het gewenste gedrag?','a'], ['duw','Wat stimuleert het gewenste gedrag?','a'], ['weet','Hoe weet je dit?','t']],
  jurist:[['onderwerp','Onderwerp','t'], ['speelt','Speelt dit?','s',[KIES,['ja','ja'],['misschien','misschien'],['nee','nee, volgens de jurist']]], ['vraag','Vraag aan de jurist','a'], ['antwoord','Antwoord van de jurist','a'], ['wie','Van wie (rol) en wanneer','t']],
  uitvoeringslessen:[['bron','Eerdere uitvoeringstoets, evaluatie of rapport','t'], ['jaar','Jaar','n'], ['instrument','Vergelijkbaar instrument','t'], ['onderwerp','Onderwerp','s',[KIES,['taak','duidelijkheid van de taak'],['toerusting','toerusting van de organisatie (mensen, ICT, gegevens)'],['kosten','kosten'],['effecten','verwachte effecten (bezwaar, doenvermogen, fouten)'],['overgang','overgangsrecht'],['toetreders','nieuwe toetreders'],['bijsturing','bijsturing']]], ['knelpunt','Wat ging er mis of goed?','a'], ['les','Wat betekent dit voor ons voorstel?','a']],
  regeldruk:[['plicht','Verplichting','a'], ['voor','Voor wie','s',[KIES,['burgers','burgers'],['bedrijven','bedrijven'],['mkb','mkb'],['professionals','professionals in een publieke dienst'],['anders','anders']]], ['wijziging','Wat verandert er?','s',[KIES,['nieuw','nieuw'],['meer','wordt zwaarder'],['minder','wordt lichter'],['weg','vervalt']]], ['handeling','Welke handeling hoort erbij?','t'], ['aantal','Aantal partijen','n'], ['keer','Aantal keer (per jaar, of eenmalig in totaal)','n'], ['minuten','Minuten per keer (verschil met nu)','n'], ['tarief','Uurtarief in euro','n'], ['extra','Andere kosten per keer in euro','n'], ['duur','Eenmalig of elk jaar','s',[KIES,['jaarlijks','elk jaar'],['eenmalig','eenmalig']]], ['bron','Bron van de getallen','t']],
  monitor:[['doel','Doel','a'], ['indicator','Indicator','t'], ['nul','Nulmeting: stand nu en jaar','t'], ['streef','Streefwaarde en jaar','t'], ['bron','Databron','t'], ['moment','Meetmoment','t'], ['wie','Eigenaar (rol of organisatie)','t']],
  consultatie:[['tekst','Reactie','a'], ['soort','Van','s',[KIES,['burger','burger'],['bedrijf','bedrijf of branche'],['organisatie','maatschappelijke organisatie'],['overheid','overheid of uitvoerder'],['anders','anders of onbekend']]], ['toon','Standpunt','s',[KIES,['voor','voor'],['tegen','tegen'],['gemengd','gemengd of neutraal']]], ['argument','Argument in een paar woorden','t']],
  geheugen:[['datum','Datum','d'], ['soort','Soort','s',[KIES,['besluit','besluit'],['aanname','aanname'],['afspraak','afspraak'],['vraag','open vraag']]], ['wat','Wat','a'], ['waarom','Waarom','a'], ['wie','Door wie (rol)','t'], ['bron','Bron of vindplaats','t']]
};
/* Velden naast de lijst; '' = vrije tekst. */
const LOS = {
  verslag:{titel:'', datum:'', aanwezig:'', plak:''}, oefengesprek:{rol:['Uitvoerder aan de balie','Mkb’er','Burger'], situatie:''},
  regeldruk:{tekst:''}, consultatie:{plak:''}, geheugen:{zoek:''}, taal:{oud:'', nieuw:''}, coach:{stap:['','start','b','1','2','3','4','5','eind'], zoek:''}
};
const rijen = id => get(`t.${id}.list`) || [];
const keuzeTekst = (id, k, v) => { const f = RIJEN[id].find(x => x[0] === k), o = f && f[3] && f[3].find(x => x[0] === (v ?? '')); return o && o[0] !== '' ? o[1] : f && f[3] ? '' : String(v ?? ''); };
const VAST = {}; /* id -> [sleutel, [vaste rijen]] */
const heeftInhoud = (id, r) => RIJEN[id].some(([k]) => (!VAST[id] || k !== VAST[id][0] || !VAST[id][1].includes(r[k])) && String(r[k] ?? '').trim());
const gevuldeRijen = id => rijen(id).filter(r => heeftInhoud(id, r));
const euro = n => '€ ' + Math.round(n).toLocaleString('nl-NL');
const extL = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} ↗</a>`;

/* Zet tekst in het dossier. Staat er al iets anders, dan vraagt de werkbank eerst om een tweede klik. */
function zetInDossier(id, velden){
  const nieuw = Object.entries(velden).filter(([, v]) => String(v || '').trim());
  if (!nieuw.length) return toast('Er is nog niets om over te nemen.');
  const klaar = () => { nieuw.forEach(([k, v]) => S.d[k] = v); S.edited = true; persist(); update(); toast('In het dossier gezet: ' + nieuw.map(([k]) => klein(DLABEL[k])).join(', ')); };
  const bezet = nieuw.filter(([k, v]) => String(S.d[k] || '').trim() && S.d[k] !== v);
  if (!bezet.length) return klaar();
  armed('zet' + id, klaar);
  if (armedKey) toast(`Hier staat al tekst: ${bezet.map(([k]) => klein(DLABEL[k])).join(', ')}. Klik nog een keer om die te vervangen.`, 6000);
}
const voegRijenToe = (id, lijst) => { rijen(id).push(...lijst); S.edited = true; persist(); render(); };

function lijstTool(id, o){
  const velden = RIJEN[id], leeg = () => Object.fromEntries(velden.map(([k]) => [k, '']));
  if (o.vast) VAST[id] = [velden[0][0], o.vast];
  TOOLS[id] = {
    nr:o.nr, titel:o.titel, kort:o.kort || o.titel, stap:o.stap, uitleg:o.uitleg, leeg, dossier:o.dossier,
    init(){
      const l = ensure(`t.${id}.list`, []);
      (o.vast || []).forEach(n => { if (!l.some(r => r[velden[0][0]] === n)) l.push({...leeg(), [velden[0][0]]:n}); });
      if (o.vast){ const plek = r => { const i = o.vast.indexOf(r[velden[0][0]]); return i < 0 ? o.vast.length : i; }; l.sort((a, b) => plek(a) - plek(b)); }
      for (const [k, v] of Object.entries(LOS[id] || {})) ensure(`t.${id}.${k}`, Array.isArray(v) ? v[0] : v);
    },
    view(){
      const veld = i => ([k, l, s, opt]) => fld(l, `t.${id}.list.${i}.${k}`, s === 's' ? {type:'select', options:opt} : {type:{a:'textarea', n:'number', d:'date'}[s] || 'text', rows:2});
      const kaart = (r, i) => {
        const vastNaam = o.vast && o.vast.includes(r[velden[0][0]]), eigen = vastNaam ? velden.slice(1) : velden;
        const kop = vastNaam ? esc(r[velden[0][0]]) : `${esc(o.rij)} ${o.vast ? '' : i + 1}`;
        const binnen = `${o.rijExtra ? o.rijExtra(r, i) : ''}${eigen.filter(f => f[2] === 'a').map(veld(i)).join('')}<div class="row">${eigen.filter(f => f[2] !== 'a').map(veld(i)).join('')}</div>`;
        return vastNaam ? `<details class="item"><summary>${kop} <span class="tag" data-rij="${i}"></span></summary><div class="stack" style="margin-top:10px;gap:10px">${binnen}</div></details>`
          : `<div class="item"><div class="itemhead"><h3>${kop}</h3><button class="btn small" data-act="del" data-i="${i}">Verwijder</button></div>${binnen}</div>`;
      };
      return `<div class="cols"><div class="stack">${o.boven ? `<section class="panel">${o.boven()}</section>` : ''}
        <section class="panel"><h2>${esc(o.lijstkop)}</h2>${o.lijsthulp ? `<span class="help">${o.lijsthulp}</span>` : ''}${rijen(id).map(kaart).join('') || '<p class="empty">Nog niets ingevuld.</p>'}
          <div class="btns"><button class="btn primary" data-act="add">Voeg ${esc(o.rij.toLowerCase())} toe</button>${o.knoppen || ''}</div></section></div>
        <div class="stack"><section class="panel"><h2>Wat valt op</h2><div id="out-flags"></div></section>
        <section class="panel"><h2>${esc(o.uitkop || 'Overzicht')}</h2><div id="out-doc" class="stack"></div>${exportButtons('<button class="btn" data-act="csv">Download CSV</button>' + (o.dossier ? '<button class="btn" data-act="toDossier">Zet in dossier</button>' : ''))}</section>${o.onder ? `<section class="panel">${o.onder()}</section>` : ''}</div></div>`;
    },
    update(){
      const f = o.controle(gevuldeRijen(id));
      $('#out-flags').innerHTML = flags(f.length ? f : [['good', o.goed || 'Geen opmerkingen.']]);
      $('#out-doc').innerHTML = blocksToHTML(this.report().slice(1));
      $$('[data-rij]').forEach(el => { const r = rijen(id)[+el.dataset.rij], k = r.rol !== undefined ? 'rol' : 'speelt'; el.textContent = keuzeTekst(id, k, r[k]) || 'nog beoordelen'; el.className = 'tag' + (r[k] ? r[k] === 'nvt' || r[k] === 'nee' ? '' : ' good' : ' warn'); });
      o.bij && o.bij();
    },
    csv(){ return [velden.map(f => f[1]), ...gevuldeRijen(id).map(r => velden.map(f => keuzeTekst(id, f[0], r[f[0]])))]; },
    report:o.report, prompt:o.prompt,
    actions:{
      add(){ rijen(id).push(leeg()); persist(); render(); },
      del(b){ const i = +b.dataset.i; armed(id + i, () => { rijen(id).splice(i, 1); S.edited = true; persist(); render(); }); },
      toDossier(){ zetInDossier(id, o.dossier()); },
      ...o.acties
    }
  };
}
const gat = (v, wat) => String(v || '').trim() || `[ONTBREEKT: ${wat}]`;
const tabelVan = (id, sleutels, lijst = gevuldeRijen(id)) => ['table', [sleutels.map(k => RIJEN[id].find(f => f[0] === k)[1]), ...lijst.map(r => sleutels.map(k => keuzeTekst(id, k, r[k])))]];
const titelVan = t => ['h1', `${t}: ${S.d.naam || 'naam dossier'}`];
const punten = (l, f, leeg = '- [vul in]') => l.map(f).join('\n') || leeg;

/* ---------- 2. Actorenkaart ---------- */
/* De groepen van de KCBR-pagina "Wie zijn belanghebbenden en waarom?" */
const EXTERN = ['Burgers','Maatschappelijk middenveld','Bedrijven','Andere ministeries','Uitvoeringsorganisaties','Decentrale overheden','Toezichthouders','Caribisch Nederland','Rechtspraak','ICT-dienstverleners','Internationale gremia'];
const INTERN = ['(Wetgevings)juristen','FEZ-collega’s','CIO-office','Gedragsdeskundigen','Kennisdirectie','Communicatieafdeling'];
const metWie = r => r.wie ? `${r.groep} (${r.wie})` : r.groep;
lijstTool('actoren', {
  nr:2, titel:'Actorenkaart', stap:'Doorlopend: belanghebbenden', rij:'Groep', lijstkop:'Loop elke groep langs', vast:[...EXTERN, ...INTERN],
  lijsthulp:'De eerste elf groepen zijn extern, de laatste zes zijn collega’s binnen de overheid. Zo staan ze ook op kcbr.nl.',
  uitleg:'Loop alle groepen van het Beleidskompas langs voor jouw vraagstuk. Je ziet wie belang heeft, wie kennis heeft en wie nog ontbreekt.',
  controle(l){
    const f = [], open = rijen('actoren').filter(r => !r.rol), mee = l.filter(r => r.rol && r.rol !== 'nvt');
    if (open.length) f.push(['warn', `${open.length} groepen nog niet beoordeeld: ${open.map(r => esc(r.groep || 'zonder naam')).join(', ')}.`]);
    const b = rijen('actoren').find(r => r.groep === 'Burgers'); if (b && b.rol === 'nvt') f.push(['warn', 'Burgers spelen hier volgens jou niet. Merkt echt niemand er iets van in het dagelijks leven?']);
    const u = rijen('actoren').find(r => r.groep === 'Uitvoeringsorganisaties'); if (u && u.rol && u.rol !== 'nvt' && !u.wie) f.push(['warn', 'Uitvoeringsorganisaties: betrek de beleidsmaker daar én de uitvoerders met klantcontact.']);
    mee.filter(r => !r.hoe).forEach(r => f.push(['warn', `${esc(r.groep)}: nog niet bepaald wanneer en hoe je hen betrekt.`]));
    return f;
  },
  goed:'Alle groepen zijn beoordeeld en je weet hoe je hen betrekt.',
  dossier(){
    const l = gevuldeRijen('actoren'), uit = k => l.filter(r => r.rol === k).map(metWie).join(', ');
    return {belanghebbenden:[uit('direct') && 'Direct: ' + uit('direct') + '.', uit('indirect') && 'Indirect: ' + uit('indirect') + '.'].filter(Boolean).join('\n'), kennisdragers:uit('kennis'), betrekken:l.filter(r => r.hoe && r.rol !== 'nvt').map(r => `${r.groep}: ${r.hoe}`).join('\n')};
  },
  report(){
    const l = gevuldeRijen('actoren'), open = rijen('actoren').filter(r => !r.rol).map(r => r.groep || 'zonder naam'), nvt = l.filter(r => r.rol === 'nvt');
    return [titelVan('Actorenkaart'), tabelVan('actoren', ['groep','wie','rol','belang','hoe'], l.filter(r => r.rol !== 'nvt')),
      ...(nvt.length ? [['h2','Speelt hier niet'], ['ul', nvt.map(r => r.groep + (r.belang ? ': ' + r.belang : ''))]] : []), ...(open.length ? [['h2','Nog te beoordelen'], ['ul', open]] : [])];
  },
  prompt(){
    return `Help mij de belanghebbenden in kaart te brengen (Beleidskompas: wie zijn belanghebbenden en waarom?).
Vraagstuk: ${S.d.probleem || S.d.aanleiding || '[vul in]'}

Zo beoordeelden wij de groepen van het Beleidskompas:
${rijen('actoren').map(r => `- ${metWie(r)}: ${keuzeTekst('actoren', 'rol', r.rol) || 'nog niet beoordeeld'}${r.belang ? '; ' + r.belang : ''}`).join('\n')}

1. Welke subgroepen binnen deze groepen kunnen het vraagstuk heel verschillend ervaren?
2. Wie ontbreekt, en waarom is dat erg voor de analyse?
3. Welke belangen kunnen botsen?
4. Wat moet ik navragen om dit zeker te weten?
Noem soorten organisaties, geen personen. Zeg bij elk punt dat van jou komt: "van de AI, nog controleren".`;
  }
});

/* ---------- 4. Sessieverslag ---------- */
lijstTool('verslag', {
  nr:4, titel:'Sessieverslag', stap:'Doorlopend: belanghebbenden', rij:'Punt', lijstkop:'De punten uit de sessie', uitkop:'Verslag',
  uitleg:'Plak je aantekeningen. Elke regel wordt een punt dat jij indeelt. Het verslag, de actielijst en de invoer voor de Gevolgenscan volgen vanzelf.',
  boven:() => `<h2>Je aantekeningen</h2><div class="row">${fld('Welke bijeenkomst?', 't.verslag.titel')}${fld('Datum', 't.verslag.datum', {type:'date'})}</div>${fld('Aanwezig (rollen, geen namen)', 't.verslag.aanwezig')}${fld('Aantekeningen (één punt per regel)', 't.verslag.plak', {type:'textarea', rows:5})}<div class="btns"><button class="btn primary" data-act="knip">Knip in punten</button></div>
    <span class="help">De werkbank zet geen opname om in tekst. Wil je opnemen, vraag dan vooraf toestemming aan de deelnemers en ga na of dat mag in jouw organisatie.</span>`,
  knoppen:'<button class="btn" data-act="naar16">Zet gevolgen bij nr. 16</button>',
  controle(l){
    const f = [], open = l.filter(r => !r.soort).length, actie = l.filter(r => r.soort === 'afspraak' && (!r.wie || !r.voor)).length, zonder = l.filter(r => r.soort === 'gevolg' && !r.th).length;
    if (!l.length) return [['warn', 'Nog geen punten. Plak je aantekeningen en klik op Knip in punten.']];
    if (open) f.push(['warn', `${open} ${open === 1 ? 'punt is' : 'punten zijn'} nog niet ingedeeld.`]);
    if (actie) f.push(['bad', `${actie} ${actie === 1 ? 'afspraak mist' : 'afspraken missen'} wie of wanneer.`]);
    if (zonder) f.push(['warn', `${zonder} ${zonder === 1 ? 'gevolg heeft' : 'gevolgen hebben'} nog geen thema. Zonder thema kan het niet naar nr. 16.`]);
    return f;
  },
  goed:'Alles is ingedeeld. Leg het verslag voor aan de deelnemers.',
  report(){
    const l = gevuldeRijen('verslag'), deel = (k, kop) => { const x = l.filter(r => r.soort === k); return x.length ? [['h2', kop], ['ul', x.map(r => r.wat + (r.van ? ` (${r.van})` : ''))]] : []; };
    const act = l.filter(r => r.soort === 'afspraak'), datum = get('t.verslag.datum');
    return [['h1', `Verslag: ${get('t.verslag.titel') || S.d.naam || '[ONTBREEKT: bijeenkomst]'}`], ['p', `Datum: ${datum ? fmtDate(new Date(datum + 'T00:00:00')) : '[ONTBREEKT: datum]'}\nAanwezig: ${gat(get('t.verslag.aanwezig'), 'aanwezigen, als rol')}`],
      ...deel('inzicht', 'Inzichten en ervaringen'), ...deel('zorg', 'Zorgen en bezwaren'), ...deel('gevolg', 'Mogelijke gevolgen'), ...deel('vraag', 'Open vragen'),
      ...(act.length ? [['h2','Afspraken en acties'], ['table', [['Wat','Wie','Voor wanneer'], ...act.map(r => [r.wat, gat(r.wie, 'wie'), r.voor || '[ONTBREEKT: datum]'])]]] : []), ...deel('', 'Nog in te delen'),
      ['note', 'Klopt er iets niet? Deelnemers kunnen dit verslag aanvullen of verbeteren.']];
  },
  acties:{
    knip(){ const l = lines(get('t.verslag.plak')).map(x => x.replace(/^([-*•]|\d+[.)])\s*/, '')).filter(Boolean); if (!l.length) return toast('Plak eerst je aantekeningen.'); set('t.verslag.plak', ''); voegRijenToe('verslag', l.map(wat => ({...TOOLS.verslag.leeg(), wat}))); toast(l.length + ' punten toegevoegd'); },
    naar16(){
      const l = gevuldeRijen('verslag').filter(r => r.soort === 'gevolg' && r.th); if (!l.length) return toast('Nog geen gevolgen met een thema.');
      const lijst = ensure('t.bundelen.list', []), code = 'Sessie' + (get('t.verslag.datum') ? ' ' + get('t.verslag.datum') : '');
      let e = lijst.find(x => x.code === code); if (!e) lijst.push(e = {code, items:[]});
      const had = new Set(e.items.map(x => x.t)), nieuw = l.filter(r => !had.has(r.wat)); nieuw.forEach(r => e.items.push({th:r.th, r:'?', z:'onzeker', t:r.wat}));
      S.edited = true; persist(); toast(nieuw.length ? `${nieuw.length} gevolgen staan bij nr. 16 als “${code}”. Vul daar richting en zekerheid in.` : 'Deze gevolgen staan al bij nr. 16.', 7000);
    }
  },
  prompt(){
    return `Maak van deze aantekeningen een kort en neutraal verslag.
Bijeenkomst: ${get('t.verslag.titel') || '[vul in]'}
${punten(gevuldeRijen('verslag'), r => `- ${r.wat}${r.van ? ` (${r.van})` : ''}`, get('t.verslag.plak') || '[plak de aantekeningen]')}

1. Orden in: inzichten, zorgen, mogelijke gevolgen, open vragen, afspraken.
2. Zet bij elk mogelijk gevolg het thema van de Gevolgenscan.
3. Laat geen enkel punt weg en voeg niets toe. Is iets onduidelijk, zet er dan een vraag bij.
4. Gebruik rollen, geen namen.`;
  }
});

/* ---------- 5. Oefengesprek ---------- */
function vraagHints(v){
  const h = [], s = String(v || '').trim(); if (!s) return h;
  if (/\b(toch|vindt? u (ook|niet)|bent u het (ermee )?eens|zou het niet|natuurlijk|uiteraard)\b/i.test(s)) h.push('sturend');
  if (/^(is|zijn|heeft|hebt|heb|kunt|kan|wilt|wil|doet|vindt|gaat|bent|was|zou|moet)\b/i.test(s)) h.push('gesloten: het antwoord kan ja of nee zijn');
  if ((s.match(/\?/g) || []).length > 1 || /\ben (hoe|wat|waarom|wie|wanneer|welke)\b/i.test(s)) h.push('twee vragen in één');
  if (s.split(/\s+/).length > 25) h.push('lang');
  if (/\b(beleidstheorie|instrument|doenvermogen|stakeholder|actor|implementatie|interventie|governance|nuloptie|draagvlak)\w*/i.test(s)) h.push('vaktaal');
  return h;
}
lijstTool('oefengesprek', {
  nr:5, titel:'Oefengesprek', stap:'Doorlopend: belanghebbenden', rij:'Vraag', lijstkop:'Je vragen', uitkop:'Vragenlijst voor het echte gesprek',
  uitleg:'Test je vragen voordat je het echte gesprek voert. De werkbank wijst op sturende of gesloten vragen; je AI-tool speelt de gesprekspartner.',
  boven:() => `<h2>Met wie oefen je?</h2>${fld('Rol', 't.oefengesprek.rol', {type:'select', options:LOS.oefengesprek.rol})}${fld('Situatie van deze persoon', 't.oefengesprek.situatie', {type:'textarea', rows:2})}
    ${flags([['warn', 'Dit is een oefening. Een gespeelde burger is geen participatie en levert geen bewijs op. Voer daarna het echte gesprek.']])}`,
  knoppen:'<button class="btn" data-act="uitSessie">Neem vragen uit nr. 3</button>',
  controle:l => l.length ? l.flatMap(r => vraagHints(r.beter || r.vraag).map(h => ['warn', `“${esc(kort(r.beter || r.vraag))}”: ${h}.`])) : [['warn', 'Nog geen vragen.']],
  goed:'Geen sturende, gesloten of dubbele vragen gevonden. Dit zijn eigen vuistregels.',
  report(){
    const l = gevuldeRijen('oefengesprek');
    return [titelVan('Gespreksvragen'), ['p', 'Voor een gesprek met: ' + get('t.oefengesprek.rol')], ['ul', l.length ? l.map(r => r.beter || r.vraag) : ['[ONTBREEKT: vragen]']],
      ...(l.some(r => r.les) ? [['h2','Geleerd van het oefenen'], ['table', [['Vraag','Wat merkte je'], ...l.filter(r => r.les).map(r => [r.vraag, r.les])]]] : []), ['note', 'Een oefengesprek met een AI-tool telt niet als inbreng van belanghebbenden.']];
  },
  acties:{ uitSessie(){ const had = new Set(rijen('oefengesprek').map(r => r.vraag)), l = agenda().rows.flatMap(r => r.vragen).filter(v => !had.has(v)); if (!l.length) return toast('Deze vragen staan er al.'); voegRijenToe('oefengesprek', l.map(vraag => ({...TOOLS.oefengesprek.leeg(), vraag}))); } },
  prompt(){
    return `Speel een ${String(get('t.oefengesprek.rol') || 'burger').toLowerCase()} zodat ik mijn gespreksvragen kan oefenen.
Situatie: ${get('t.oefengesprek.situatie') || '[beschrijf de persoon]'}
Onderwerp: ${S.d.probleem || S.d.aanleiding || '[vul in]'}

Mijn vragen:
${punten(gevuldeRijen('oefengesprek'), (r, i) => `${i + 1}. ${r.beter || r.vraag}`)}

Spelregels:
- Ik stel één vraag tegelijk. Antwoord kort, in gewone taal, soms onzeker of geïrriteerd.
- Begrijp je een vraag niet, zeg dat dan in je rol.
- Zeg ik "stop", stap dan uit je rol. Noem de drie vragen die het slechtst werkten, waarom, en een betere versie.
- Verzin geen cijfers of feiten over echte mensen. Dit is oefening, geen bewijs.`;
  }
});

/* ---------- 7. Kennisscan met bronnen ---------- */
/* Vindplaatsen die KCBR noemt bij "Kennisgedreven beleid maken", aangevuld met de twee zoekplekken voor Kamerstukken. */
const VINDPLAATSEN = [
  ['Planbureaus', [['CPB','https://www.cpb.nl/'],['PBL','https://www.pbl.nl/'],['SCP','https://www.scp.nl/']]],
  ['Kennisinstellingen', [['CBS','https://www.cbs.nl/'],['RIVM','https://www.rivm.nl/'],['WODC','https://www.wodc.nl/'],['Rathenau Instituut','https://www.rathenau.nl/nl'],['ZonMw','https://www.zonmw.nl/nl']]],
  ['Adviesraden', [['WRR','https://www.wrr.nl/'],['SER','https://www.ser.nl/nl'],['Raad voor het Openbaar Bestuur','https://www.raadopenbaarbestuur.nl/']]],
  ['Inspecties en uitvoerders', [['Arbeidsinspectie','https://www.nlarbeidsinspectie.nl/'],['IGJ','https://www.igj.nl/'],['ILT','https://www.ilent.nl/'],['Onderwijsinspectie','https://www.onderwijsinspectie.nl/'],['UWV','https://www.uwv.nl/'],['DUO','https://duo.nl/particulier/']]],
  ['Evaluaties en methoden', [['Toolbox Beleidsevaluaties','https://www.toolboxbeleidsevaluaties.nl/']]],
  ['Kamerstukken (eigen aanvulling)', [['Officiële bekendmakingen','https://zoek.officielebekendmakingen.nl/'],['Open overheid','https://open.overheid.nl/']]]
];
lijstTool('kennisscan', {
  nr:7, titel:'Kennisscan met bronnen', kort:'Kennisscan', stap:'Doorlopend: hoe weet je dit?', rij:'Kennisvraag', lijstkop:'Wat moeten we weten?', uitkop:'Kennisoverzicht',
  uitleg:'Zet per kennisvraag op een rij wat bekend is, uit welke bron, en waar het gat zit. De werkbank zoekt niet zelf op internet; de vindplaatsen staan eronder.',
  knoppen:'<button class="btn" data-act="basis">Vragen uit het Beleidskompas</button><button class="btn" data-act="uitClaims">Aannames uit nr. 9</button><button class="btn" data-act="naar6">Zet vragen bij nr. 6</button>',
  onder:() => `<h2>Waar zoeken?</h2>${VINDPLAATSEN.map(([g, l]) => `<p><strong>${esc(g)}:</strong> ${l.map(([n, u]) => extL(u, n)).join(', ')}</p>`).join('')}<span class="help">Vraag ook de onderzoekscoördinator of kennisdirectie van je departement. Zoek met algemene termen: wat je intypt, gaat naar die website.</span>`,
  controle(l){
    if (!l.length) return [['warn', 'Nog geen kennisvragen.']];
    const f = [], g = l.filter(r => r.stand === 'gat');
    l.filter(r => r.stand === 'bekend' && !r.bekend).forEach(r => f.push(['bad', `“${esc(kort(r.vraag))}” staat op bekend, maar zonder bron.`]));
    if (g.length) f.push(['warn', `${g.length} ${g.length === 1 ? 'kennisgat' : 'kennisgaten'}. Onderzoek kost tijd: zet het vroeg uit of plan een kennistafel.`]);
    g.filter(r => !r.waar).forEach(r => f.push(['warn', `“${esc(kort(r.vraag))}”: wie kan dit weten?`]));
    const n = l.filter(r => !r.stand).length; if (n) f.push(['warn', `${n} ${n === 1 ? 'vraag' : 'vragen'} nog niet beoordeeld.`]);
    return f;
  },
  goed:'Elke vraag heeft een bron.',
  report(){ const l = gevuldeRijen('kennisscan'), g = l.filter(r => r.stand === 'gat' || r.stand === 'deels'); return [titelVan('Kennisscan'), tabelVan('kennisscan', ['vraag','stand','bekend']), ['h2','Kennisgaten: wat moet nog uitgezocht?'], g.length ? tabelVan('kennisscan', ['vraag','waar','voor'], g) : ['p', l.length ? 'Geen kennisgaten genoteerd.' : '[ONTBREEKT: kennisvragen]']]; },
  acties:{
    basis(){ const had = new Set(rijen('kennisscan').map(r => r.vraag)), l = ['Wat zijn de oorzaken van het probleem?','Wat is de omvang van het probleem?','Wat is het huidige beleid en wat leren we van de evaluatie daarvan?','Wat gebeurt er als de overheid niets doet?','Wat zijn de verwachte gevolgen van de opties?'].filter(v => !had.has(v)); if (!l.length) return toast('Deze vragen staan er al.'); voegRijenToe('kennisscan', l.map(vraag => ({...TOOLS.kennisscan.leeg(), vraag}))); },
    uitClaims(){ const had = new Set(rijen('kennisscan').map(r => r.vraag)), l = claims().filter(c => (c.k === 'aanname' || (c.k === 'bron' && !c.bron)) && !had.has('Klopt het dat: ' + c.t)); if (!l.length) return toast('Geen nieuwe aannames gevonden bij nr. 9.'); voegRijenToe('kennisscan', l.map(c => ({...TOOLS.kennisscan.leeg(), vraag:'Klopt het dat: ' + c.t, stand:'gat', waar:c.bron || ''}))); },
    naar6(){ const oud = lines(get('t.rapporten.vragen')), nieuw = gevuldeRijen('kennisscan').map(r => String(r.vraag || '').replace(/\n/g, ' ')).filter(v => v && !oud.includes(v)); if (!nieuw.length) return toast('Geen nieuwe vragen om over te zetten.'); set('t.rapporten.vragen', [...oud, ...nieuw].join('\n')); S.edited = true; persist(); toast(`${nieuw.length} vragen staan bij nr. 6 Rapporten vergelijken`); }
  },
  prompt(){
    return `Doe een kennisscan bij dit vraagstuk: ${S.d.probleem || S.d.aanleiding || '[vul in]'}

Kennisvragen:
${punten(gevuldeRijen('kennisscan'), (r, i) => `${i + 1}. ${r.vraag}${r.bekend ? ` (al bekend: ${r.bekend})` : ''}`)}

Zoek in Kamerstukken, evaluaties, inspectierapporten en publicaties van planbureaus en kennisinstellingen.
Geef per vraag: wat is bekend | bron met titel, jaar, vindplaats en bladzijde | hoe sterk is het bewijs | wat is niet bekend.
- Kun je niet op internet zoeken, zeg dat dan en noem alleen waar ik moet zoeken.
- Noem alleen bronnen die je echt hebt geopend. Noem niets uit je geheugen.
- Laat ook bronnen zien die elkaar tegenspreken.`;
  }
});

/* ---------- 10. Doelen aanscherpen ---------- */
lijstTool('doelen', {
  nr:10, titel:'Doelen aanscherpen', stap:'Vraag 2', rij:'Doel', lijstkop:'Doelen op drie niveaus', uitkop:'Doelenoverzicht',
  uitleg:'Zet je doelen op drie niveaus en maak ze meetbaar: indicator, stand nu, streefwaarde en jaar. Vage doelen vallen direct op.',
  lijsthulp:'Strategisch doel: lange termijn, geeft richting. Specifiek doel: draagt daaraan bij en is meetbaar. Doelgedrag: wat de doelgroep gaat doen.',
  knoppen:'<button class="btn" data-act="uitDossier">Neem doelen uit dossier</button>',
  onder:() => `<h2>Koppel aan brede welvaart</h2><p>KCBR vraagt aan welke SDG’s en uitkomsten van brede welvaart je doelen bijdragen. ${extL('https://www.kcbr.nl/ontwikkelen-beleid-en-regelgeving/beleidskompas/2-wat-het-beoogde-doel/sustainable-development-goals-sdgs-en-brede-welvaart', 'SDG’s en brede welvaart')} · ${extL('https://www.cbs.nl/nl-nl/dossier/dossier-brede-welvaart-en-de-sustainable-development-goals', 'Indicatoren bij CBS')}</p><p>${extL('https://www.kcbr.nl/sites/default/files/2026-08/085_T1_20260818%20Invulkaart%20niveaus%20van%20doelen%20-%20vraag2.pdf', 'Officiële invulkaart niveaus van doelen (pdf)')}</p>`,
  controle(l){
    const f = [], n = k => l.filter(r => r.niveau === k);
    [['strategisch','strategisch doel'],['specifiek','specifiek doel'],['gedrag','doelgedrag']].forEach(([k, t]) => { if (!n(k).length) f.push(['warn', `Nog geen ${t}.`]); });
    n('specifiek').forEach(r => { const m = [['indicator','indicator'],['nul','nulmeting'],['streef','streefwaarde'],['jaar','jaar']].filter(x => !String(r[x[0]] || '').trim()).map(x => x[1]); if (m.length) f.push(['bad', `“${esc(kort(r.doel || 'zonder tekst'))}” mist: ${m.join(', ')}.`]); });
    l.forEach(r => { const m = String(r.doel || '').match(/\b(verbeteren|versterken|bevorderen|stimuleren|optimaliseren|vergroten|terugdringen|meer|minder|beter)\b/i); if (m && r.niveau === 'specifiek' && !r.streef) f.push(['warn', `“${esc(m[0])}” in “${esc(kort(r.doel))}”: hoeveel precies?`]); });
    if (l.length && !l.some(r => r.bw)) f.push(['warn', 'Nog geen koppeling met een SDG of brede welvaart.']);
    return f;
  },
  goed:'Alle drie de niveaus zijn gevuld en de specifieke doelen zijn meetbaar.',
  dossier(){
    const l = gevuldeRijen('doelen').filter(r => r.doel), van = k => l.filter(r => r.niveau === k), plat = s => String(s).replace(/\s*\n\s*/g, ' ');
    return {doelStrategisch:van('strategisch').map(r => r.doel).join('\n'), doelSpecifiek:van('specifiek').map(r => { const x = [r.indicator && 'indicator: ' + r.indicator, r.nul && 'nu: ' + r.nul, r.streef && 'streefwaarde: ' + r.streef, r.jaar && 'in ' + r.jaar].filter(Boolean).join('; '); return plat(r.doel) + (x ? ` (${x})` : ''); }).join('\n'),
      doelgedrag:van('gedrag').map(r => r.doel).join('\n'), sdg:[...new Set(l.map(r => r.bw).filter(Boolean))].join('\n')};
  },
  report(){ const l = gevuldeRijen('doelen'); return [titelVan('Doelen'), ...[['strategisch','Strategisch doel'],['specifiek','Specifieke doelen'],['gedrag','Doelgedrag']].flatMap(([k, t]) => { const x = l.filter(r => r.niveau === k); return [['h2', t], x.length ? k === 'strategisch' ? tabelVan('doelen', ['doel','bw'], x) : ['table', [['Doel','Indicator','Nulmeting','Streefwaarde','Jaar','SDG of brede welvaart'], ...x.map(r => [r.doel, gat(r.indicator, 'indicator'), gat(r.nul, 'nulmeting'), gat(r.streef, 'streefwaarde'), gat(r.jaar, 'jaar'), r.bw || ''])]] : ['p', `[ONTBREEKT: ${t.toLowerCase()}]`]]; })]; },
  acties:{ uitDossier(){ const had = new Set(rijen('doelen').map(r => r.doel)), l = [['strategisch', S.d.doelStrategisch], ...lines(S.d.doelSpecifiek).map(x => ['specifiek', x]), ...lines(S.d.doelgedrag).map(x => ['gedrag', x])].filter(x => x[1] && !had.has(x[1])); if (!l.length) return toast('Geen nieuwe doelen in het dossier.'); voegRijenToe('doelen', l.map(([niveau, doel]) => ({...TOOLS.doelen.leeg(), niveau, doel}))); } },
  prompt(){
    return `Help mij de doelen aan te scherpen (Beleidskompas, vraag 2).
Probleem: ${S.d.probleem || '[vul in]'}

Onze doelen:
${punten(gevuldeRijen('doelen'), r => `- [${keuzeTekst('doelen', 'niveau', r.niveau) || 'niveau onbekend'}] ${r.doel} | indicator: ${r.indicator || '-'} | nu: ${r.nul || '-'} | streefwaarde: ${r.streef || '-'} | jaar: ${r.jaar || '-'}`)}

1. Staat elk doel op het juiste niveau: strategisch (impact), specifiek (outcome) of doelgedrag (output)?
2. Leidt het doelgedrag logisch tot het specifieke doel, en dat tot het strategische doel? Waar zit een sprong?
3. Stel per specifiek doel twee mogelijke indicatoren voor en het soort databron.
4. Aan welke SDG of indicator van brede welvaart draagt elk doel bij?
Verzin geen nulmeting of streefwaarde. Schrijf [ONTBREEKT] en bij wie ik die kan opvragen.`;
  }
});

/* ---------- 11. Gedragsvoorzet ---------- */
lijstTool('gedrag', {
  nr:11, titel:'Gedragsvoorzet', stap:'Vraag 2: gedrag', rij:'Doelgroep', lijstkop:'De vier gedragsvragen per doelgroep', uitkop:'Agenda voor de gedragsdeskundige',
  uitleg:'Beantwoord per doelgroep de vier gedragsvragen van het Beleidskompas. Wat je niet weet, wordt de agenda voor het gesprek met een gedragsdeskundige.',
  onder:() => `<h2>Betrek een gedragsdeskundige</h2><p>Dit is een voorzet, geen gedragsanalyse. ${extL('https://www.binnl.nl/over+ons/contactpersonen/default.aspx', 'Contactpersonen van BIN NL per departement')} · ${extL('https://www.binnl.nl/kennisbank/tools/default.aspx', 'Gedragstools')}</p>`,
  controle(l){
    if (!l.length) return [['warn', 'Nog geen doelgroep.']];
    return l.flatMap(r => { const n = esc(r.groep || 'zonder naam'), f = [], m = [['gewenst','gewenst gedrag'],['huidig','huidig gedrag']].filter(x => !r[x[0]]).map(x => x[1]);
      if (m.length) f.push(['bad', `${n}: ${m.join(' en ')} ontbreekt.`]); if (!r.rem && !r.duw) f.push(['warn', `${n}: nog geen factoren die het gedrag verklaren.`]); else if (!r.weet) f.push(['warn', `${n}: hoe weet je welke factoren spelen?`]);
      if (/\b(bewust|begrijpen|weten|draagvlak|houding)\b/i.test(r.gewenst || '')) f.push(['warn', `${n}: weten of willen is nog geen gedrag. Wat zie je iemand dóén?`]); return f; });
  },
  goed:'De vier vragen zijn per doelgroep beantwoord.',
  dossier(){ const l = gevuldeRijen('gedrag').filter(r => r.groep), per = k => l.filter(r => r[k]).map(r => `${r.groep}: ${r[k]}`).join('\n'); return {doelgroepen:l.map(r => r.groep).join('\n'), doelgedrag:per('gewenst'), huidigGedrag:per('huidig'), gedragsfactoren:l.filter(r => r.rem || r.duw).map(r => `${r.groep}: ${[r.rem && 'belemmert: ' + r.rem, r.duw && 'stimuleert: ' + r.duw].filter(Boolean).join('; ')}`).join('\n')}; },
  report(){ return [titelVan('Gedrag: agenda voor de gedragsdeskundige'), ...(gevuldeRijen('gedrag').length ? gevuldeRijen('gedrag').flatMap(r => [['h2', gat(r.groep, 'doelgroep')], ['q','Welk gewenst gedrag wil je zien?'], ['p', gat(r.gewenst, 'gewenst gedrag')], ['q','Wat is het huidige of verwachte gedrag?'], ['p', gat(r.huidig, 'huidig gedrag')], ['q','Welke factoren verklaren dit gedrag?'], ['p', `Belemmert: ${gat(r.rem, 'belemmerende factoren')}\nStimuleert: ${gat(r.duw, 'stimulerende factoren')}`], ['q','Hoe weten we dit?'], ['p', gat(r.weet, 'bron of onderzoek')]]) : [['p','[ONTBREEKT: doelgroepen]']])]; },
  prompt(){
    return `Bereid het gesprek met een gedragsdeskundige voor (Beleidskompas, vraag 2, gedragsperspectief).
Doel: ${S.d.doelStrategisch || '[vul in]'}

${punten(gevuldeRijen('gedrag'), r => `Doelgroep: ${r.groep || '-'}\nGewenst gedrag: ${r.gewenst || '-'}\nHuidig gedrag: ${r.huidig || '-'}\nBelemmert: ${r.rem || '-'}\nStimuleert: ${r.duw || '-'}\n`, '[vul de doelgroepen in]')}
1. Is het gewenste gedrag zo concreet dat je het iemand kunt zien doen? Maak het anders scherper.
2. Welke gedragsbepalende factoren mis ik mogelijk? Zeg erbij dat dit een vermoeden is.
3. Welke subgroepen hebben waarschijnlijk andere redenen voor hun gedrag?
4. Maak vijf vragen voor de gedragsdeskundige.
Noem geen onderzoek dat je niet hebt geopend.`;
  }
});

/* ---------- 13. Vragen voor de jurist ---------- */
const RM = 'https://www.kcbr.nl/beleid-en-regelgeving-ontwikkelen/beleidskompas/3-wat-zijn-opties-om-het-doel-te-realiseren/32-rechtmatigheid';
const RECHT = [
  ['Grondwet en hoger recht','/321-aansluiting-op-grondwet-en-hoger-recht','Welke grondrechten of verdragen raakt het voorstel, en mag dat?'],
  ['Unierechtelijke verplichtingen','/322-unierechtelijke-verplichtingen','Welke EU-regels gelden hier al, en welke ruimte laten ze?'],
  ['Algemene rechtsbeginselen','/323-algemene-rechtsbeginselen','Welke beginselen, zoals gelijkheid of rechtszekerheid, spelen hier?'],
  ['Algemene nationale wetgeving','/324-algemene-nationale-wetgeving','Hoe past dit bij bestaande wetten, zoals de Algemene wet bestuursrecht?'],
  ['Ontwerpen van wet- en regelgeving','/325-ontwerpen-van-wet-en-regelgeving','Is regelgeving echt nodig, en zo ja op welk niveau?']
];
lijstTool('jurist', {
  nr:13, titel:'Vragen voor de jurist', stap:'Vraag 3: rechtmatigheid', rij:'Onderwerp', lijstkop:'Vijf onderwerpen van rechtmatigheid', vast:RECHT.map(r => r[0]), uitkop:'Vragenlijst voor de wetgevingsjurist',
  uitleg:'Bereid het gesprek met de wetgevingsjurist voor. De werkbank en je AI-tool oordelen niet of iets juridisch kan; dat doet de jurist.',
  rijExtra(r, i){ const x = RECHT.find(y => y[0] === r.onderwerp); return x ? `<span class="help">Voorbeeldvraag (eigen suggestie): ${esc(x[2])} ${extL(RM + x[1], 'Uitleg op kcbr.nl')} <button class="linkknop" data-act="neem" data-i="${i}">Gebruik deze vraag</button></span>` : ''; },
  controle(l){
    const f = [], open = rijen('jurist').filter(r => !r.speelt); if (open.length) f.push(['warn', `Nog niet bekeken: ${open.map(r => esc(r.onderwerp || 'eigen onderwerp')).join(', ')}.`]);
    l.filter(r => (r.speelt === 'ja' || r.speelt === 'misschien') && !r.vraag).forEach(r => f.push(['warn', `${esc(r.onderwerp)}: nog geen vraag.`]));
    const w = l.filter(r => r.vraag && !r.antwoord).length; if (w) f.push(['bad', `${w} ${w === 1 ? 'vraag wacht' : 'vragen wachten'} op antwoord van de jurist.`]);
    opts().filter(x => x.naam && ['-1','-2'].includes(x.recht)).forEach(x => f.push(['bad', `Optie “${esc(x.naam)}” scoort bij nr. 12 zwak op rechtmatigheid. Leg die voor.`]));
    return f;
  },
  goed:'Alle vragen zijn door de jurist beantwoord.',
  dossier(){ const a = n => rijen('jurist').filter(r => r.antwoord && n.includes(r.onderwerp)).map(r => `${r.onderwerp}: ${r.antwoord}`).join('\n'); return {hogerRecht:a([RECHT[0][0], RECHT[1][0]]), nationaal:a([RECHT[3][0]])}; },
  report(){ const l = gevuldeRijen('jurist'); return [titelVan('Vragen voor de wetgevingsjurist'), ['p','Voorstel: ' + gat(S.d.voorkeur || S.d.opties, 'voorstel of opties')], ['table', [['Onderwerp','Vraag','Antwoord van de jurist','Van wie en wanneer'], ...l.filter(r => r.speelt !== 'nee').map(r => [r.onderwerp, gat(r.vraag, 'vraag'), gat(r.antwoord, 'antwoord van de jurist'), r.wie || ''])]], ['note','Het oordeel over rechtmatigheid is aan de jurist, niet aan een AI-tool.']]; },
  acties:{ neem(b){ const r = rijen('jurist')[+b.dataset.i], x = RECHT.find(y => y[0] === r.onderwerp); if (r.vraag && r.vraag.includes(x[2])) return toast('Deze vraag staat er al.'); r.vraag = [r.vraag, x[2]].filter(Boolean).join('\n'); S.edited = true; persist(); const el = $(`[data-k="t.jurist.list.${b.dataset.i}.vraag"]`); if (el) el.value = r.vraag; update(); } },
  prompt(){
    return `Stel vragen op die ik aan onze wetgevingsjurist kan voorleggen (Beleidskompas 3.2, rechtmatigheid). Geef zelf GEEN oordeel of het voorstel juridisch kan.
Voorstel: ${S.d.voorkeur || '[vul in]'}
Opties: ${opts().filter(o => o.naam).map(o => o.naam).join('; ') || '-'}

Onderwerpen en wat we al hebben:
${rijen('jurist').map(r => `- ${r.onderwerp}: ${r.vraag || 'nog geen vraag'}`).join('\n')}

1. Maak per onderwerp hooguit drie concrete vragen over dit voorstel.
2. Zet erbij welke feiten de jurist van ons nodig heeft om te antwoorden.
3. Zet de vraag die het hele voorstel kan tegenhouden bovenaan.
Noem geen wetsartikelen, tenzij ze in mijn tekst staan.`;
  }
});

/* ---------- 14. Uitvoeringslessen ---------- */
lijstTool('uitvoeringslessen', {
  nr:14, titel:'Uitvoeringslessen', stap:'Vraag 3: uitvoerbaarheid', rij:'Les', lijstkop:'Wat leren eerdere trajecten?', uitkop:'Lessen per onderwerp',
  uitleg:'Verzamel knelpunten uit eerdere uitvoeringstoetsen en evaluaties bij vergelijkbare instrumenten. Je ziet welke onderwerpen steeds terugkomen.',
  lijsthulp:'De onderwerpen volgen de uitvoeringsanalyse van KCBR. De werkbank zoekt niet zelf naar eerdere toetsen.',
  onder:() => `<h2>Waar vind je eerdere toetsen?</h2><p>Vaak als bijlage bij een wetsvoorstel: ${extL('https://zoek.officielebekendmakingen.nl/', 'Officiële bekendmakingen')} of ${extL('https://open.overheid.nl/', 'Open overheid')}. Vraag ook de uitvoerder zelf.</p><p>${extL('https://www.kcbr.nl/beleid-en-regelgeving-ontwikkelen/beleidskompas/3-wat-zijn-opties-om-het-doel-te-realiseren/35-uitvoerbaarheid/uitvoeringsanalyse', 'Alle vragen van de uitvoeringsanalyse')}</p>`,
  controle(l){
    if (!l.length) return [['warn', 'Nog geen lessen.']];
    const f = [], tel = {}; l.forEach(r => { if (r.onderwerp) (tel[r.onderwerp] = tel[r.onderwerp] || new Set()).add(r.bron || Math.random()); });
    Object.entries(tel).filter(x => x[1].size > 1).forEach(([k, s]) => f.push(['bad', `Komt terug in ${s.size} bronnen: ${esc(keuzeTekst('uitvoeringslessen', 'onderwerp', k))}.`]));
    const z = l.filter(r => !r.bron).length, w = l.filter(r => r.knelpunt && !r.les).length;
    if (z) f.push(['warn', `${z} zonder bron.`]); if (w) f.push(['warn', `${w} nog niet vertaald naar je eigen voorstel.`]); return f;
  },
  goed:'Elke les heeft een bron en is vertaald naar je voorstel.',
  dossier:() => ({uitvoering:gevuldeRijen('uitvoeringslessen').filter(r => r.les).map(r => `${r.les}${r.bron ? ` (les uit: ${r.bron}${r.jaar ? ', ' + r.jaar : ''})` : ''}`).join('\n')}),
  report(){ const l = gevuldeRijen('uitvoeringslessen'), o = RIJEN.uitvoeringslessen.find(f => f[0] === 'onderwerp')[3]; return [titelVan('Uitvoeringslessen'), ...o.flatMap(([k, t]) => { const x = l.filter(r => (r.onderwerp || '') === k); return x.length ? [['h2', k ? t[0].toUpperCase() + t.slice(1) : 'Nog in te delen'], ['table', [['Bron','Wat ging er mis of goed','Voor ons voorstel'], ...x.map(r => [gat([r.bron, r.jaar, r.instrument].filter(Boolean).join(', '), 'bron'), r.knelpunt, gat(r.les, 'les')])]]] : []; }), ...(l.length ? [] : [['p','[ONTBREEKT: lessen uit eerdere trajecten]']])]; },
  prompt(){
    return `Ik upload eerdere uitvoeringstoetsen en evaluaties van vergelijkbare instrumenten.
Ons voorstel: ${S.d.voorkeur || '[vul in]'}
Uitvoerder: ${metWieUitvoering() || '[vul in]'}

Haal er de terugkerende knelpunten uit. Geef een tabel:
bron en bladzijde | onderwerp (taak, toerusting, kosten, effecten, overgangsrecht, nieuwe toetreders, bijsturing) | wat ging er mis of goed | geldt dit ook voor ons voorstel, en waarom.
- Citeer kort en verwijs naar de bladzijde.
- Zet knelpunten die in meer dan één document staan bovenaan.
- Gebruik alleen de documenten die ik upload.

Dit hebben we al:
${punten(gevuldeRijen('uitvoeringslessen'), r => `- ${r.bron || 'bron onbekend'}: ${r.knelpunt}`, '- nog niets')}`;
  }
});
const metWieUitvoering = () => (rijen('actoren').find(r => r.groep === 'Uitvoeringsorganisaties') || {}).wie || '';

/* ---------- 18. Regeldrukvoorzet ---------- */
const PLICHT = /\b(moet|moeten|dient|dienen|is verplicht|zijn verplicht|verplicht|is gehouden|zijn gehouden|draagt zorg voor|dragen zorg voor|verstrekt|verstrekken|meldt|melden|overlegt|registreert|bewaart|vraagt? .{0,40}\baan)\b/i;
const getalVan = v => String(v ?? '').trim() === '' ? null : Number(v);
/* Rekent alleen met wat is ingevuld: aantal x keer x (tijd x tarief + andere kosten). null = er ontbreekt iets. */
function regelKosten(r){
  const n = getalVan(r.aantal), k = getalVan(r.keer), m = getalVan(r.minuten), t = getalVan(r.tarief), x = getalVan(r.extra);
  if (n === null || k === null || !r.wijziging || !r.duur || (m === null && x === null) || (m && t === null)) return null;
  return (r.wijziging === 'weg' || r.wijziging === 'minder' ? -1 : 1) * n * k * (Math.abs(m || 0) / 60 * (t || 0) + (x || 0));
}
const regelTotaal = () => gevuldeRijen('regeldruk').reduce((s, r) => { const k = regelKosten(r); if (k === null) s.open++; else s[r.duur] += k; return s; }, {jaarlijks:0, eenmalig:0, open:0});
const saldo = n => n < 0 ? euro(-n) + ' minder' : euro(n);
lijstTool('regeldruk', {
  nr:18, titel:'Regeldrukvoorzet', stap:'Vraag 4', rij:'Verplichting', lijstkop:'Verplichtingen in het voorstel', uitkop:'Invoer voor de regeldruktoets',
  uitleg:'Haal de verplichtingen uit je concepttekst en reken per stuk uit wat ze kosten. Dit is invoer voor de regeldruktoets, niet de toets zelf.',
  boven:() => `<h2>Zoek verplichtingen in je tekst</h2>${fld('Concepttekst of artikelen', 't.regeldruk.tekst', {type:'textarea', rows:5})}<div class="btns"><button class="btn primary" data-act="zoekPlicht">Zoek verplichtingen</button></div><span class="help">Gevonden op woorden als “moet”, “verplicht” en “meldt”. Lees de tekst zelf na: niet elke verplichting wordt herkend.</span>`,
  onder:() => `<h2>Zo rekent de werkbank</h2><p>Aantal partijen × aantal keer × (minuten ÷ 60 × uurtarief + andere kosten). Dat volgt de aanpak van KCBR. De getallen vul je zelf in, met bron; laat een AI-tool ze niet bedenken.</p><p>Hulp: de regeldrukcoördinator van je departement en ${extL('https://www.atr-regeldruk.nl/over-atr/', 'ATR')}. Tarieven staan in het Handboek meting regeldrukkosten, via ${extL(KE + 'regeldruk', 'de pagina Regeldruk')}.</p>`,
  controle(l){
    if (!l.length) return [['warn', 'Nog geen verplichtingen.']];
    const f = [], t = regelTotaal(), z = l.filter(r => regelKosten(r) !== null && !r.bron).length;
    if (t.open) f.push(['warn', `${t.open} ${t.open === 1 ? 'verplichting is' : 'verplichtingen zijn'} nog niet door te rekenen. Nodig: wat verandert er, eenmalig of elk jaar, aantal partijen, aantal keer, en tijd met tarief of andere kosten.`]);
    if (z) f.push(['bad', `${z} ${z === 1 ? 'berekening' : 'berekeningen'} zonder bron voor de getallen.`]);
    if (l.length && !l.some(r => r.wijziging === 'weg' || r.wijziging === 'minder')) f.push(['warn', 'Er vervalt niets en niets wordt lichter. Kan er iets af?']); return f;
  },
  goed:'Alles is door te rekenen en heeft een bron.',
  dossier(){ const l = gevuldeRijen('regeldruk'); if (!l.length) return {}; const t = regelTotaal(), klaar = l.length - t.open; return {regeldruk:`Eerste voorzet: ${l.length} ${l.length === 1 ? 'verplichting' : 'verplichtingen'} in beeld.${klaar ? ` Eigen berekening over ${klaar} daarvan: ${saldo(t.jaarlijks)} per jaar en ${saldo(t.eenmalig)} eenmalig.` : ''}${t.open ? ` Nog ${t.open} door te rekenen.` : ''} De regeldruktoets volgt.`}; },
  report(){ const l = gevuldeRijen('regeldruk'), t = regelTotaal(); return [titelVan('Regeldruk: voorzet voor de toets'), ['table', [['Verplichting','Voor wie','Wat verandert','Handeling','Berekening','Kosten','Bron'], ...l.map(r => { const k = regelKosten(r); return [r.plicht, keuzeTekst('regeldruk','voor',r.voor), keuzeTekst('regeldruk','wijziging',r.wijziging), r.handeling || '', k === null ? '[ONTBREEKT: gegevens]' : `${r.aantal} × ${r.keer} × (${r.minuten || 0} min × € ${r.tarief || 0} per uur + € ${r.extra || 0})`, k === null ? '' : `${saldo(k)} ${r.duur === 'jaarlijks' ? 'per jaar' : 'eenmalig'}`, gat(r.bron, 'bron')]; })], [22, 11, 11, 14, 18, 12, 12]],
    ['h2','Optelling'], ['p', t.open && t.open === gevuldeRijen('regeldruk').length ? 'Nog niet te berekenen: bij elke verplichting ontbreken gegevens.' : `Per jaar: ${saldo(t.jaarlijks)}. Eenmalig: ${saldo(t.eenmalig)}.${t.open ? ` Niet meegeteld: ${t.open}, omdat gegevens ontbreken.` : ''}`], ['note','Eigen schatting op basis van ingevulde getallen. Dit is geen uitkomst van de regeldruktoets.']]; },
  acties:{ zoekPlicht(){ const had = new Set(rijen('regeldruk').map(r => r.plicht)), l = lines(get('t.regeldruk.tekst')).flatMap(x => { const z = sentences(x); return z.length ? z : [x]; }).filter(z => PLICHT.test(z) && !had.has(z)); if (!l.length) return toast('Geen nieuwe verplichtingen gevonden. Lees de tekst zelf na.'); voegRijenToe('regeldruk', l.map(plicht => ({...TOOLS.regeldruk.leeg(), plicht}))); toast(`${l.length} mogelijke verplichtingen toegevoegd`); } },
  prompt(){
    return `Haal uit onderstaande concepttekst alle verplichtingen voor burgers, bedrijven en professionals.
Geef een tabel: letterlijke passage | wie moet het doen | welke handeling | nieuw, zwaarder, lichter of vervalt | hoe vaak | eenmalig of elk jaar | welke gegevens we nog nodig hebben.
- Noem ook verplichtingen die indirect uit de tekst volgen, en zeg dat erbij.
- Geef GEEN aantallen, tijden of kosten die niet in de tekst staan.
- Vraag als laatste: welke verplichting kan weg of lichter?

Al in beeld:
${punten(gevuldeRijen('regeldruk'), r => '- ' + r.plicht, '- nog niets')}

Tekst:
${get('t.regeldruk.tekst') || '[plak de concepttekst]'}`;
  }
});

/* ---------- 22. Begrijpelijke taal ---------- */
const MOEILIJK = {'aangaande':'over','alsmede':'en ook','alvorens':'voordat','conform':'volgens','derhalve':'daarom','desalniettemin':'toch','dientengevolge':'daardoor','echter':'maar','evenals':'net als','faciliteren':'mogelijk maken','gedurende':'tijdens','geschieden':'gebeuren','heden':'nu','implementeren':'invoeren','implementatie':'invoering','indien':'als','inzake':'over','jegens':'tegenover','middels':'met','mits':'als','monitoren':'volgen','nadien':'daarna','omtrent':'over','reeds':'al','steeds':'altijd','stakeholders':'betrokkenen','teneinde':'om','tevens':'ook','thans':'nu','trachten':'proberen','vigerende':'geldende','voornemens zijn':'van plan zijn','waarborgen':'zorgen voor','wederom':'weer','ten behoeve van':'voor','met betrekking tot':'over','in het kader van':'voor of bij','ten aanzien van':'over','door middel van':'met','op het gebied van':'in of voor'};
delete MOEILIJK.steeds;
const LANGE_ZIN = 20;
const wd = s => String(s || '').match(/\S+/g) || [];
function taalPunten(tekst){
  const z = lines(tekst).flatMap(l => { const x = sentences(l); return x.length ? x : [l]; }), t = String(tekst || '');
  return {zinnen:z, lang:z.filter(x => wd(x).length > LANGE_ZIN), woorden:Object.entries(MOEILIJK).filter(([w]) => new RegExp('(?<![\\wà-ÿ])' + w + '(?![\\wà-ÿ])', 'i').test(t)),
    lijdend:z.filter(x => /\b(wordt|worden|werd|werden)\b/i.test(x)), afk:[...new Set(t.match(/\b[A-Z]{3,}\b/g) || [])].filter(a => !new RegExp('\\(' + a + '\\)').test(t))};
}
/* Verschil per woord (langste gemeenschappelijke reeks): [[soort, tekst], ...] met '=', '-' of '+'. null = te lang. */
function woordVerschil(a, b){
  const A = wd(a), B = wd(b); let s = 0, e = 0;
  while (s < A.length && s < B.length && A[s] === B[s]) s++;
  while (e < A.length - s && e < B.length - s && A[A.length - 1 - e] === B[B.length - 1 - e]) e++;
  const x = A.slice(s, A.length - e), y = B.slice(s, B.length - e), n = x.length, m = y.length;
  if (n * m > 4e6) return null;
  const D = Array.from({length:n + 1}, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = x[i] === y[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
  const uit = [], zet = (k, w) => { const l = uit[uit.length - 1]; if (l && l[0] === k) l[1].push(w); else uit.push([k, [w]]); };
  A.slice(0, s).forEach(w => zet('=', w));
  let i = 0, j = 0;
  while (i < n || j < m){ if (i < n && j < m && x[i] === y[j]){ zet('=', x[i]); i++; j++; } else if (i < n && (j >= m || D[i + 1][j] >= D[i][j + 1])) zet('-', x[i++]); else zet('+', y[j++]); }
  A.slice(A.length - e).forEach(w => zet('=', w));
  return uit.map(([k, w]) => [k, w.join(' ')]);
}
const taalCijfers = () => { const w = s => new Set(figures(/[.!?]$/.test(String(s).trim()) ? s : s + ' .').map(f => f.v)), a = w(get('t.taal.oud') || ''), b = w(get('t.taal.nieuw') || ''); return {weg:[...a].filter(x => !b.has(x)), bij:[...b].filter(x => !a.has(x))}; };
TOOLS.taal = {
  nr:22, titel:'Begrijpelijke taal', kort:'Begrijpelijke taal', stap:'Vraag 5: stukken',
  uitleg:'Maak een tekst eenvoudiger zonder de inhoud te veranderen. Je ziet elke wijziging en of er een cijfer is verdwenen of bijgekomen.',
  init(){ ensure('t.taal.oud', ''); ensure('t.taal.nieuw', ''); },
  view(){
    return `<div class="cols"><div class="stack"><section class="panel"><h2>1. Je tekst</h2>${fld('Oorspronkelijke tekst', 't.taal.oud', {type:'textarea', rows:9})}<div id="out-oud"></div></section>
      <section class="panel"><h2>2. De nieuwe versie</h2>${fld('Herschreven tekst (van jou of je AI-tool)', 't.taal.nieuw', {type:'textarea', rows:9})}<div class="btns"><button class="btn" data-act="kopie">Begin met de oorspronkelijke tekst</button></div><div id="out-nieuw"></div></section></div>
      <div class="stack"><section class="panel"><h2>Is de inhoud gelijk gebleven?</h2><div id="out-cijfers"></div></section>
      <section class="panel"><h2>Wat is er veranderd?</h2><div id="out-verschil"></div>${exportButtons()}<span class="help">De grens van ${LANGE_ZIN} woorden per zin en de woordenlijst zijn eigen vuistregels, geen officiële norm.</span></section></div></div>`;
  },
  update(){
    const oud = get('t.taal.oud') || '', nieuw = get('t.taal.nieuw') || '';
    const punt = t => { if (!t.trim()) return ''; const p = taalPunten(t), f = [];
      if (p.lang.length) f.push(['warn', `${p.lang.length} van ${p.zinnen.length} zinnen ${p.lang.length === 1 ? 'is' : 'zijn'} langer dan ${LANGE_ZIN} woorden:<br>${p.lang.slice(0, 5).map(z => `“${esc(kort(z))}”`).join('<br>')}`]);
      if (p.woorden.length) f.push(['warn', 'Eenvoudiger kan: ' + p.woorden.map(([w, a]) => `${esc(w)} → ${esc(a)}`).join(', ') + '.']);
      if (p.lijdend.length) f.push(['warn', `${p.lijdend.length} ${p.lijdend.length === 1 ? 'zin' : 'zinnen'} met “wordt” of “worden”. Staat er wie het doet?`]);
      if (p.afk.length) f.push(['warn', 'Afkortingen zonder uitleg: ' + p.afk.slice(0, 12).map(esc).join(', ') + '.']);
      return flags(f.length ? f : [['good', 'Geen opmerkingen.']]); };
    $('#out-oud').innerHTML = punt(oud); $('#out-nieuw').innerHTML = punt(nieuw);
    if (!oud.trim() || !nieuw.trim()){ $('#out-cijfers').innerHTML = $('#out-verschil').innerHTML = '<p class="empty">Vul beide teksten in.</p>'; return; }
    const c = taalCijfers();
    $('#out-cijfers').innerHTML = flags([...(c.weg.length ? [['bad', 'Verdwenen of anders geschreven: ' + c.weg.map(esc).join(', ') + '.']] : []), ...(c.bij.length ? [['bad', 'Nieuw in de tekst: ' + c.bij.map(esc).join(', ') + '.']] : []), ...(c.weg.length || c.bij.length ? [] : [['good', 'Alle getallen, bedragen en jaartallen zijn gelijk.']]), ['warn', 'Lees zelf na of voorwaarden, uitzonderingen en woorden als “moet” en “kan” hetzelfde betekenen.']]);
    const v = woordVerschil(oud, nieuw);
    $('#out-verschil').innerHTML = v ? `<p style="overflow-wrap:anywhere">${v.map(([k, w]) => k === '=' ? esc(w) : k === '-' ? `<del style="background:var(--bad-soft);color:var(--bad)">${esc(w)}</del>` : `<ins style="background:var(--good-soft);color:var(--good)">${esc(w)}</ins>`).join(' ')}</p>` : '<p class="empty">De teksten zijn te lang om woord voor woord te vergelijken. Doe het per paragraaf.</p>';
  },
  report(){ const c = taalCijfers(); return [titelVan('Begrijpelijke taal'), ['h2','Nieuwe versie'], ...(lines(get('t.taal.nieuw')).map(x => ['p', x]).concat(get('t.taal.nieuw') ? [] : [['p','[ONTBREEKT: herschreven tekst]']])), ['h2','Oorspronkelijke tekst'], ...lines(get('t.taal.oud')).map(x => ['p', x]), ...(c.weg.length || c.bij.length ? [['h2','Controleer deze getallen'], ['ul', [...c.weg.map(x => 'niet meer in de tekst: ' + x), ...c.bij.map(x => 'nieuw in de tekst: ' + x)]]] : [])]; },
  actions:{ kopie(){ if (!get('t.taal.oud')) return toast('Plak eerst je tekst.'); const zet = () => { set('t.taal.nieuw', get('t.taal.oud')); S.edited = true; persist(); render(); }; get('t.taal.nieuw') ? armed('taal', zet) : zet(); } },
  prompt(){
    return `Herschrijf deze tekst in begrijpelijk Nederlands (taalniveau B1 waar het kan), met behoud van inhoud.
- Verander geen cijfers, data, voorwaarden, uitzonderingen of namen van regels.
- Houd "moet", "mag" en "kan" precies zoals ze zijn.
- Korte zinnen, actieve vorm, één boodschap per zin. Leg een vakterm één keer uit.
- Voeg niets toe en laat elke [ONTBREEKT: ...] staan.
Geef eerst de nieuwe tekst. Geef daarna een lijst van plekken waar je twijfelde over de betekenis.

${get('t.taal.oud') || '[plak de tekst]'}`;
  }
};

/* ---------- 23. Monitorplan ---------- */
lijstTool('monitor', {
  nr:23, titel:'Monitorplan', stap:'Vraag 5: monitoring en evaluatie', rij:'Doel', lijstkop:'Per doel: hoe volg je het?', uitkop:'Monitorplan',
  uitleg:'Leg per doel vast wat je meet, waar de gegevens vandaan komen, wanneer je meet en wie dat doet. Zo is de nulmeting er vóór de start.',
  knoppen:'<button class="btn" data-act="uitDoelen">Neem doelen over</button>',
  onder:() => `<h2>Termijnen voor evaluatie</h2><ul>
    <li><span class="tag good">officieel</span> Een evaluatieparagraaf is nodig bij substantiële beleidswijzigingen: indicatoren, methode, gegevens, planning en wie het doet.</li>
    <li><span class="tag good">officieel</span> Subsidie op een wettelijke grondslag: ten minste eens in de vijf jaar een verslag, tenzij de wet anders bepaalt. ${extL('http://wetten.overheid.nl/jci1.3:c:BWBR0005537&hoofdstuk=4&titeldeel=4.2&afdeling=4.2.1&artikel=4:24', 'Artikel 4:24 Awb')}</li>
    <li><span class="tag good">officieel</span> Beleid op de begroting wordt periodiek geëvalueerd. ${extL('http://wetten.overheid.nl/jci1.3:c:BWBR0046970', 'Regeling periodiek evaluatieonderzoek 2022')}</li></ul>
    <p>${extL('https://www.kcbr.nl/ontwikkelen-beleid-en-regelgeving/beleidskompas/5-wat-de-voorkeursoptie/51-evalueren-en-monitoren-van-beleid', 'Evalueren en monitoren op kcbr.nl')}</p>`,
  controle(l){
    if (!l.length) return [['warn', 'Nog geen doelen. Klik op Neem doelen over.']];
    return l.flatMap(r => { const m = [['indicator','indicator'],['nul','nulmeting'],['bron','databron'],['moment','meetmoment'],['wie','eigenaar']].filter(x => !String(r[x[0]] || '').trim()).map(x => x[1]); return m.length ? [[m.includes('nulmeting') ? 'bad' : 'warn', `“${esc(kort(r.doel || 'zonder doel'))}” mist: ${m.join(', ')}.`]] : []; });
  },
  goed:'Elk doel heeft een indicator, nulmeting, databron, meetmoment en eigenaar.',
  dossier:() => ({evaluatie:gevuldeRijen('monitor').map(r => `${r.doel}: ${[r.indicator && 'indicator ' + r.indicator, r.nul && 'nulmeting ' + r.nul, r.streef && 'streefwaarde ' + r.streef, r.bron && 'bron ' + r.bron, r.moment && 'meten ' + r.moment, r.wie && 'door ' + r.wie].filter(Boolean).join('; ') || 'nog uit te werken'}`).join('\n')}),
  report(){ const l = gevuldeRijen('monitor'); return [titelVan('Monitorplan'), ['table', [['Doel','Indicator','Nulmeting','Streefwaarde','Databron','Meetmoment','Eigenaar'], ...l.map(r => [r.doel, gat(r.indicator, 'indicator'), gat(r.nul, 'nulmeting'), gat(r.streef, 'streefwaarde'), gat(r.bron, 'databron'), gat(r.moment, 'moment'), gat(r.wie, 'eigenaar')])]], ['link','Evalueren en monitoren van beleid op kcbr.nl','https://www.kcbr.nl/ontwikkelen-beleid-en-regelgeving/beleidskompas/5-wat-de-voorkeursoptie/51-evalueren-en-monitoren-van-beleid']]; },
  acties:{ uitDoelen(){
    const had = new Set(rijen('monitor').map(r => r.doel)), d = gevuldeRijen('doelen').filter(r => r.niveau !== 'strategisch' && r.doel);
    const l = (d.length ? d.map(r => ({doel:r.doel, indicator:r.indicator || '', nul:r.nul || '', streef:[r.streef, r.jaar].filter(Boolean).join(' in ')})) : lines(S.d.doelSpecifiek).map(doel => ({doel}))).filter(r => !had.has(r.doel));
    if (!l.length) return toast('Geen nieuwe doelen gevonden bij nr. 10 of in het dossier.'); voegRijenToe('monitor', l.map(r => ({...TOOLS.monitor.leeg(), ...r})));
  } },
  prompt(){
    return `Beoordeel dit monitorplan (Beleidskompas, vraag 5: monitoring en evaluatie).
Voorstel: ${S.d.voorkeur || '[vul in]'}

${punten(gevuldeRijen('monitor'), r => `- ${r.doel} | indicator: ${r.indicator || '-'} | nulmeting: ${r.nul || '-'} | databron: ${r.bron || '-'} | wanneer: ${r.moment || '-'} | wie: ${r.wie || '-'}`)}

1. Meet elke indicator echt het doel, of alleen de activiteit?
2. Welke andere oorzaken kunnen de uitkomst ook veranderen, en hoe houd je die uit elkaar?
3. Welke nulmeting moet vóór de invoering klaar zijn?
4. Welke bestaande databron kan dit leveren? Zeg erbij dat ik dat moet navragen.
5. Bij welke uitkomst moet het beleid worden bijgestuurd?
Verzin geen cijfers of databestanden.`;
  }
});

/* ---------- 24. Consultatie-analyse ---------- */
let gelijkMemo = ['', []];
/* Bijna gelijke reacties: minstens 80% dezelfde woorden (eigen vuistregel). Geeft per reactie het nummer van de eerste. */
function gelijkeGroepen(l){
  const sig = l.map(r => r.tekst).join('\u0001'); if (gelijkMemo[0] === sig) return gelijkMemo[1];
  const sets = l.map(r => new Set(words(r.tekst))), kop = [];
  l.forEach((r, i) => { let k = i; for (let j = 0; j < i && k === i; j++){ if (kop[j] !== j) continue; const a = sets[i], b = sets[j]; if (Math.min(a.size, b.size) < 5 || Math.min(a.size, b.size) / Math.max(a.size, b.size) < .8) continue; let n = 0; a.forEach(w => { if (b.has(w)) n++; }); if (n / (a.size + b.size - n) >= .8) k = j; } kop[i] = k; });
  gelijkMemo = [sig, kop]; return kop;
}
/* Volgnummers staan in de rij zelf, zodat ze bij verwijderen niet verschuiven. */
const reactieNr = r => 'R' + (r.nr || '?');
function perArgument(){
  const m = new Map(); gevuldeRijen('consultatie').forEach(r => { const a = String(r.argument || '').trim(); if (!a) return; const k = a.toLowerCase(); if (!m.has(k)) m.set(k, {naam:a, l:[]}); m.get(k).l.push(r); });
  return [...m.values()].sort((a, b) => b.l.length - a.l.length);
}
const nummerReacties = () => { let n = Math.max(0, ...rijen('consultatie').map(r => +r.nr || 0)); rijen('consultatie').forEach(r => { if (!r.nr) r.nr = ++n; }); };
lijstTool('consultatie', {
  nr:24, titel:'Consultatie-analyse', stap:'Consulteren en toetsen', rij:'Reactie', lijstkop:'De reacties', uitkop:'Argumenten uit de consultatie',
  uitleg:'Plak de reacties op je consultatie. De werkbank nummert ze en herkent kopieën; jij geeft per reactie het argument. Alles blijft herleidbaar tot het nummer.',
  boven:() => `<h2>Voeg reacties toe</h2>${flags([['bad', '<strong>Eerst privacy.</strong> Reacties kunnen namen en andere persoonsgegevens bevatten. Haal die eruit voordat je plakt, en zet reacties pas in een AI-tool na een privacytoets.']])}${fld('Reacties, met een lege regel ertussen', 't.consultatie.plak', {type:'textarea', rows:6, help:'Heeft een reactie zelf witregels, zet dan --- tussen de reacties.'})}<div class="btns"><button class="btn primary" data-act="voegReacties">Voeg toe en nummer</button></div>`,
  rijExtra:r => `<span><span class="tag">${reactieNr(r)}</span></span>`,
  knoppen:'<button class="btn" data-act="neemOver">Geef kopieën hetzelfde argument</button><button class="btn" data-act="naar25">Zet argumenten bij nr. 25</button>',
  controle(l){
    if (!l.length) return [['warn', 'Nog geen reacties.']];
    const f = [], s = [...new Set(l.flatMap(r => sensitive(r.tekst || '').map(x => x.replace(/^\d+× /, ''))))], kop = gelijkeGroepen(l), n = l.length;
    if (s.length) f.push(['bad', `Mogelijk gevoelig in: ${l.filter(r => sensitive(r.tekst || '').length).map(reactieNr).join(', ')} (${s.map(esc).join(', ')}). Haal dit weg.`]);
    [...new Set(kop)].forEach(k => { const g = l.filter((_, i) => kop[i] === k); if (g.length > 1) f.push(['warn', `Vrijwel gelijk, mogelijk een campagne: ${g.map(reactieNr).join(', ')}.`]); });
    const o = l.filter(r => !String(r.argument || '').trim()).length; if (o) f.push(['warn', `${o} van ${n} reacties hebben nog geen argument.`]);
    perArgument().filter(a => a.l.length === 1).slice(0, 5).forEach(a => f.push(['warn', `Eén keer genoemd: “${esc(a.naam)}” (${reactieNr(a.l[0])}). Laat dit niet wegvallen.`]));
    return f;
  },
  goed:'Elke reactie heeft een argument.',
  dossier(){
    const l = gevuldeRijen('consultatie'); if (!l.length) return {}; const kop = gelijkeGroepen(l), uniek = new Set(kop).size, a = perArgument();
    return {consultatie:[`De consultatie leverde ${l.length} ${l.length === 1 ? 'reactie' : 'reacties'} op${uniek < l.length ? `, waarvan ${uniek} verschillend` : ''}.`, ...a.map(x => `- ${x.naam} (${x.l.length}×: ${x.l.map(reactieNr).join(', ')})`)].join('\n')};
  },
  report(){
    const l = gevuldeRijen('consultatie'), kop = gelijkeGroepen(l), uniek = new Set(kop).size, tel = (k, v) => l.filter(r => (r[k] || '') === v).length, soorten = RIJEN.consultatie[1][3].slice(1), open = l.filter(r => !String(r.argument || '').trim());
    return [titelVan('Consultatie-analyse'), ['p', `${l.length} reacties, waarvan ${uniek} verschillend. Voor: ${tel('toon','voor')}. Tegen: ${tel('toon','tegen')}. Gemengd of neutraal: ${tel('toon','gemengd')}. Nog niet ingedeeld: ${tel('toon','')}.`],
      ['h2','Argumenten'], ['table', [['Argument','Aantal','Van wie','Reacties'], ...perArgument().map(a => [a.naam, String(a.l.length), soorten.filter(s => a.l.some(r => r.soort === s[0])).map(s => s[1]).join(', '), a.l.map(reactieNr).join(', ')])], [40, 10, 25, 25]],
      ...(open.length ? [['h2','Nog zonder argument'], ['p', open.map(reactieNr).join(', ')]] : []), ['note','Het aantal zegt iets over hoe vaak een argument is ingestuurd, niet over hoe sterk het is of hoeveel mensen het delen.']];
  },
  bij:nummerReacties,
  acties:{
    add(){ rijen('consultatie').push(TOOLS.consultatie.leeg()); nummerReacties(); persist(); render(); },
    voegReacties(){ const t = String(get('t.consultatie.plak') || ''), l = t.split(/^\s*-{3,}\s*$/m.test(t) ? /^\s*-{3,}\s*$/m : /\n\s*\n/).map(x => x.trim()).filter(Boolean); if (!l.length) return toast('Plak eerst reacties.'); set('t.consultatie.plak', ''); rijen('consultatie').push(...l.map(tekst => ({...TOOLS.consultatie.leeg(), tekst}))); nummerReacties(); S.edited = true; persist(); render(); toast(`${l.length} reacties toegevoegd`); },
    neemOver(){ const l = gevuldeRijen('consultatie'), kop = gelijkeGroepen(l); let n = 0; [...new Set(kop)].forEach(k => { const g = l.filter((_, i) => kop[i] === k), a = (g.find(r => r.argument) || {}).argument; if (a) g.forEach(r => { if (!r.argument){ r.argument = a; n++; } }); }); if (!n) return toast('Geef eerst één van de gelijke reacties een argument.'); S.edited = true; persist(); render(); toast(`${n} reacties aangevuld`); },
    naar25(){ const p = ensure('t.adviezen.list', []), had = new Set(p.map(x => x.punt)), l = perArgument().filter(a => !had.has(a.naam)); if (!l.length) return toast('Geen nieuwe argumenten om over te zetten.'); l.forEach(a => p.push({van:`Internetconsultatie (${a.l.map(reactieNr).join(', ')})`, punt:a.naam, b:'', reactie:'', waar:''})); S.edited = true; persist(); toast(`${l.length} argumenten staan bij nr. 25 Adviezen verwerken`); }
  },
  prompt(){
    return `Orden deze consultatiereacties op argument. Voorstel: ${S.d.voorkeur || '[vul in]'}

${punten(gevuldeRijen('consultatie'), r => `[${reactieNr(r)}] ${r.tekst}`, '[voeg reacties toe, zonder persoonsgegevens]')}

1. Geef een tabel: argument | voor of tegen | nummers van de reacties (R…) | kort citaat.
2. Eén reactie kan meer argumenten hebben. Elk nummer moet minstens één keer voorkomen: tel na.
3. Welke reacties zijn vrijwel gelijk of lijken uit een campagne te komen?
4. Welke argumenten noemt maar één reactie? Laat die niet wegvallen.
5. Weeg niets af en trek geen conclusie over draagvlak.`;
  }
});

/* ---------- 26. Kompascoach ---------- */
const FM = 'https://www.kcbr.nl/beleid-en-regelgeving-ontwikkelen/beleidskompas/';
/* [sleutel, naam, officiële pagina, invulkaart, met wie] volgens de vraagpagina's en de pagina Formats van KCBR */
const STAPPEN = [
  ['start','Starten','kompas',null,'Leidinggevende, jurist, FEZ (eigen inschatting)'],
  ['b','Wie zijn belanghebbenden en waarom?','bel',null,'Interdepartementale Werkgroep (stakeholder)Participatie, communicatieafdeling'],
  ['1','1. Wat is het probleem?','v1',['Probleem- en oorzakenanalyse', FM + '1-wat-het-probleem#Hoe'],'Belanghebbenden, onderzoekscoördinator of kennisdirectie'],
  ['2','2. Wat is het beoogde doel?','v2',['Niveaus van doelen', FM + '2-wat-het-beoogde-doel#Hoe'],'Gedragsdeskundige (BIN NL)'],
  ['3','3. Wat zijn opties om het doel te realiseren?','v3',['Beleidstheorie (doelenboom)', FM + '3-wat-zijn-opties-om-het-doel-te-realiseren#Hoe'],'Jurist, gedragsdeskundige, FEZ, uitvoerder'],
  ['4','4. Wat zijn de gevolgen van deze opties?','v4',['Gevolgenscan', FM + '4-wat-zijn-de-gevolgen-van-de-geschetste-opties#Hulpmiddelen'],'Per eis staat hieronder wie kan helpen'],
  ['5','5. Wat is de voorkeursoptie?','v5',['Beleidskeuzes uitgelegd', FM + '5-wat-de-voorkeursoptie#Hoe'],'FEZ, jurist, uitvoerder'],
  ['eind','Consulteren en toetsen','toetsers',null,'Toetsingsinstanties, wetgevingsjurist']
];
/* Andere woorden waarmee iemand kan zoeken, per vraag van de startscan (eigen aanvulling). */
const ZOEKWOORDEN = {regel:'wet amvb ministeriële regeling jurist', burgers:'doenvermogen inwoners', bedrijven:'ondernemers', mkb:'kleine ondernemers', uitvoering:'uitvoerbaarheid handhaving inspectie', persoon:'privacy avg dpia gegevensbescherming', gender:'emancipatie gelijkheid', ontw:'buitenland', grondrecht:'grondwet mensenrechten discriminatie', mkba:'kosten baten', groot:'geld begroting kosten'};
const groepVan = s => MENU.find(g => g.nr === (s === 'b' ? 'mensen' : s));
TOOLS.coach = {
  nr:26, titel:'Kompascoach: waar vind ik het?', kort:'Kompascoach', stap:'Door het hele traject',
  uitleg:'Welke invulkaart, welke eis en wie bel ik? Kies waar je zit of typ een woord. Dit is een wegwijzer met links naar kcbr.nl, geen chat.',
  init(){ ensure('t.coach.stap', ''); ensure('t.coach.zoek', ''); },
  view(){
    return `<div class="cols"><div class="stack"><section class="panel"><h2>Waar zoek je naar?</h2>${fld('Waar zit je in het Beleidskompas?', 't.coach.stap', {type:'select', options:[['','Kies…'], ...STAPPEN.map(s => [s[0], s[1]])]})}${fld('Of typ een woord', 't.coach.zoek', {ph:'Bijvoorbeeld: subsidie, privacy, gemeente'})}</section>
      <section class="panel"><h2>Kom je er niet uit?</h2><p>Vraag eerst het aanspreekpunt Beleidskompas van je eigen departement. Het Beleidskompas-team van JenV is bereikbaar via <a href="mailto:beleidskompas@kcbr.nl">beleidskompas@kcbr.nl</a>.</p><p>${extL('https://www.kcbr.nl/ontwikkelen-beleid-en-regelgeving/beleidskompas/hulppaginas/contact', 'Contact op kcbr.nl')} · ${extL('https://www.kcbr.nl/ontwikkelen-beleid-en-regelgeving/beleidskompas/hulppaginas/qa', 'Vragen en antwoorden')}</p></section></div>
      <section class="panel"><h2>Dit helpt je verder</h2><div id="out-coach" class="stack"></div></section></div>`;
  },
  vind(){
    const q = String(get('t.coach.zoek') || '').trim().toLowerCase(), raak = (...x) => x.join(' ').toLowerCase().includes(q); if (q.length < 3) return null;
    const vragen = VRAGEN.filter(v => raak(v[1], ZOEKWOORDEN[v[0]] || '')).map(v => v[0]);
    return {eisen:EISEN.filter(e => raak(e[0], e[2]) || e[1].split(' ').some(k => vragen.includes(k))), tools:Object.keys(TOOLS).filter(id => raak(TOOLS[id].titel, TOOLS[id].uitleg)), links:Object.keys(L).filter(k => raak(L[k][0])), stappen:STAPPEN.filter(s => raak(s[1], s[3] ? s[3][0] : '', s[4]))};
  },
  update(){
    const s = STAPPEN.find(x => x[0] === get('t.coach.stap')), v = this.vind(), stand = {ja:['bad','waarschijnlijk'], uitzoeken:['warn','uitzoeken'], nee:['','niet waarschijnlijk']};
    const eisen = l => l.length ? `<h3>Eisen en wie je belt</h3><div class="scroll"><table><tr><th>Eis</th><th>Wie kan helpen</th><th>Volgens je startscan</th></tr>${l.map(e => { const x = stand[eisStatus(e[1])]; return `<tr><td>${extL(e[3], e[0])}</td><td>${esc(e[2])}</td><td><span class="tag ${x[0]}">${x[1]}</span></td></tr>`; }).join('')}</table></div>` : '';
    const tools = l => l.length ? `<h3>In de werkbank</h3><ul>${l.map(id => `<li><a href="#${id}">${TOOLS[id].nr ? TOOLS[id].nr + '. ' : ''}${esc(TOOLS[id].titel)}</a></li>`).join('')}</ul>` : '';
    let h = '';
    if (v){
      h = tools(v.tools) + (v.stappen.length ? `<h3>Stappen</h3><ul>${v.stappen.map(x => `<li>${ext(x[2], x[1])}${x[3] ? ` · invulkaart ${extL(x[3][1], x[3][0])}` : ''}</li>`).join('')}</ul>` : '') + eisen(v.eisen) + (v.links.length ? `<h3>Op kcbr.nl</h3><ul>${v.links.map(k => `<li>${ext(k)}</li>`).join('')}</ul>` : '');
      if (!h) h = '<p class="empty">Niets gevonden. Probeer een ander woord, of kijk op kcbr.nl.</p>';
    } else if (s) h = `<h3>${esc(s[1])}</h3><p>Uitleg: ${ext(s[2])}</p><p>Invulkaart: ${s[3] ? extL(s[3][1], s[3][0]) : 'geen aparte invulkaart gevonden bij de formats van KCBR'}</p><p>Met wie: ${esc(s[4])}</p>${/^(b|[1-5])$/.test(s[0]) ? `<p><a href="#formulier/${s[0]}">Beantwoord deze vraag in het formulier</a></p>` : ''}${tools(groepVan(s[0]).t)}${s[0] === '4' || s[0] === 'start' ? eisen(EISEN.filter(e => eisStatus(e[1]) !== 'nee')) : ''}`;
    $('#out-coach').innerHTML = h || '<p class="empty">Kies een stap of typ minstens drie letters.</p>';
  },
  report(){ return [titelVan('Wegwijzer Beleidskompas'), ['table', [['Stap','Invulkaart','Met wie'], ...STAPPEN.map(s => [lnk(s[1], L[s[2]][1]), s[3] ? lnk(s[3][0], s[3][1]) : '', s[4]])]]]; },
  prompt(){
    const s = STAPPEN.find(x => x[0] === get('t.coach.stap'));
    return `Help mij de weg te vinden in het Beleidskompas van KCBR.
Waar ik zit: ${s ? s[1] : '[kies een stap]'}
Mijn vraag: ${get('t.coach.zoek') || '[typ je vraag]'}
Traject: ${S.d.aanleidingType || '-'}, ${S.d.naam || '-'}

Gebruik alleen de pagina's onder ${KC} en noem bij elk antwoord de pagina.
1. Welke invulkaart of welk formulier heb ik nu nodig?
2. Welke verplichte kwaliteitseisen kunnen spelen, en waarom?
3. Wie kan mij helpen volgens die pagina's?
Kun je de pagina's niet openen, zeg dat dan. Staat het er niet, verwijs me dan naar het aanspreekpunt van mijn departement.`;
  }
};

/* ---------- 27. Dossiergeheugen ---------- */
/* Wat elders in het dossier al aan aannames en bronnen staat. */
const elders = () => ({
  aannames:[...opts().filter(o => o.aanname).map(o => [o.aanname, `nr. 12, optie “${o.naam || 'zonder naam'}”`, '#opties']), ...claims().filter(c => c.k === 'aanname').map(c => [c.t, 'nr. 9 Claimcheck', '#claimcheck'])],
  bronnen:[...reports().map((r, i) => [bronTitel(r, i), 'nr. 6 Rapporten vergelijken', '#rapporten']), ...claims().filter(c => c.k === 'bron' && c.bron).map(c => [c.bron, 'nr. 9 Claimcheck', '#claimcheck'])]
});
lijstTool('geheugen', {
  nr:27, titel:'Dossiergeheugen', stap:'Door het hele traject', rij:'Notitie', lijstkop:'Logboek', uitkop:'Besluiten, aannames en bronnen',
  uitleg:'Leg besluiten en afspraken vast met datum en reden. Aannames en bronnen uit de andere hulpmiddelen komen er vanzelf bij, en je kunt alles doorzoeken.',
  boven:() => `<h2>Zoek in dit dossier</h2>${fld('Zoekwoord', 't.geheugen.zoek')}<div id="out-zoek"></div>`,
  controle(l){
    const f = [], a = l.filter(r => r.soort === 'besluit' && !r.waarom).length, d = l.filter(r => !r.datum).length, v = l.filter(r => r.soort === 'vraag').length;
    if (!l.length) f.push(['warn', 'Nog geen notities. Begin met het laatste besluit.']);
    if (a) f.push(['bad', `${a} ${a === 1 ? 'besluit' : 'besluiten'} zonder reden.`]); if (d) f.push(['warn', `${d} ${d === 1 ? 'notitie' : 'notities'} zonder datum.`]); if (v) f.push(['warn', `${v} open ${v === 1 ? 'vraag' : 'vragen'}.`]);
    const n = elders().aannames.length + l.filter(r => r.soort === 'aanname').length; if (n) f.push(['warn', `${n} ${n === 1 ? 'aanname' : 'aannames'} in dit dossier. Welke is al getoetst?`]); return f;
  },
  goed:'Elk besluit heeft een datum en een reden.',
  report(){
    const op = l => [...l].sort((a, b) => String(b.datum || '').localeCompare(String(a.datum || ''))), l = op(gevuldeRijen('geheugen')), e = elders(), dt = r => r.datum ? fmtDate(new Date(r.datum + 'T00:00:00')) : '[ONTBREEKT: datum]';
    const deel = (k, t) => { const x = l.filter(r => (r.soort || '') === k); return x.length ? [['h2', t], ['table', [['Datum','Wat','Waarom','Door wie','Bron'], ...x.map(r => [dt(r), r.wat, k === 'besluit' ? gat(r.waarom, 'reden') : r.waarom || '', r.wie || '', r.bron || ''])]]] : []; };
    return [titelVan('Dossiergeheugen'), ...deel('besluit','Besluiten'), ...deel('afspraak','Afspraken'), ...deel('vraag','Open vragen'), ...deel('aanname','Aannames'), ...deel('','Overige notities'),
      ...(e.aannames.length ? [['h2','Aannames elders in het dossier'], ['table', [['Aanname','Waar'], ...e.aannames.map(x => x.slice(0, 2))]]] : []), ...(e.bronnen.length ? [['h2','Bronnen in het dossier'], ['table', [['Bron','Waar'], ...e.bronnen.map(x => x.slice(0, 2))]]] : [])];
  },
  bij(){
    const q = String(get('t.geheugen.zoek') || '').trim().toLowerCase(), box = $('#out-zoek'); if (q.length < 3){ box.innerHTML = ''; return; }
    const e = elders(), alles = [...gevuldeRijen('geheugen').map(r => [[r.wat, r.waarom, r.wie, r.bron].filter(Boolean).join(' · '), keuzeTekst('geheugen','soort',r.soort) || 'notitie', '#geheugen']), ...e.aannames, ...e.bronnen, ...Object.entries(DLABEL).flatMap(([k, l]) => lines(S.d[k]).map(x => [x, 'dossier: ' + l, '#dossier']))];
    const t = alles.filter(x => String(x[0]).toLowerCase().includes(q));
    box.innerHTML = t.length ? `<ul>${t.slice(0, 25).map(x => `<li>${esc(kort(String(x[0])))} <a href="${x[2]}">${esc(x[1])}</a></li>`).join('')}</ul>${t.length > 25 ? `<span class="help">en nog ${t.length - 25}</span>` : ''}` : '<p class="empty">Niets gevonden.</p>';
  },
  prompt(){
    const e = elders();
    return `Hieronder staan de besluiten, aannames en bronnen van ons dossier. Gebruik alleen deze tekst.

Logboek:
${punten(gevuldeRijen('geheugen'), r => `- ${r.datum || 'zonder datum'} | ${keuzeTekst('geheugen','soort',r.soort) || 'notitie'} | ${r.wat}${r.waarom ? ' | reden: ' + r.waarom : ''}`, '- nog leeg')}

Aannames:
${punten(e.aannames, x => `- ${x[0]} (${x[1]})`, '- geen')}

1. Welke besluiten spreken elkaar tegen of zijn achterhaald?
2. Welk besluit rust op een aanname die nog niet is getoetst?
3. Welke reden ontbreekt? Stel de vraag die we moeten beantwoorden, verzin de reden niet.
4. Vat voor een nieuwe collega in tien regels samen waar het dossier staat.`;
  }
});

/* Lege vakken in het formulier kunnen ook uit deze hulpmiddelen komen; wat er al werd aangevuld gaat voor. */
['actoren','doelen','gedrag','regeldruk','monitor'].forEach(id => {
  ({actoren:['belanghebbenden','kennisdragers','betrekken'], doelen:['doelStrategisch','doelSpecifiek','doelgedrag','sdg'], gedrag:['doelgroepen','doelgedrag','huidigGedrag','gedragsfactoren'], regeldruk:['regeldruk'], monitor:['evaluatie']})[id].forEach(k => {
    const oud = SUGGEST[k]; SUGGEST[k] = () => (oud && oud()) || TOOLS[id].dossier()[k] || '';
  });
});
