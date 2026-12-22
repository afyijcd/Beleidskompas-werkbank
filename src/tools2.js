/* ---------- 12. Opties verbreden ---------- */
const INSTRUMENTEN = ['Niets doen (nuloptie)','Schrappen of vereenvoudigen','Voorlichting en communicatie','Gedragsaanpak in de omgeving','Financiële prikkel (subsidie, heffing, statiegeld)','Voorziening of dienstverlening','Convenant of zelfregulering','Wet- of regelgeving','Toezicht en handhaving','Experiment of pilot','Anders of combinatie'];
const LENZEN = [['recht','Rechtmatig'],['effect','Doeltreffend'],['doelm','Doelmatig'],['uitv','Uitvoerbaar']];
const SCORES = [['','?'],['2','++'],['1','+'],['0','0'],['-1','−'],['-2','−−']];
const opts = () => get('t.opties.list') || [];
const scoreTxt = v => (SCORES.find(s => s[0] === (v ?? '')) || SCORES[0])[1];
const SCOREWOORD = {'2':'zeer goed','1':'goed','0':'neutraal','-1':'zwak','-2':'zeer zwak'};
TOOLS.opties = {
  nr:12, titel:'Opties verbreden', kort:'Opties verbreden', stap:'Vraag 3',
  uitleg:'Zet minstens zes opties naast elkaar, waaronder niets doen en schrappen. Per optie leg je vast hoe hij zou werken en scoor je vier toetsvragen.',
  init(){ ensure('t.opties.list', [{naam:'Niets doen', soort:INSTRUMENTEN[0]}, {naam:'', soort:INSTRUMENTEN[1]}]); },
  view(){
    return `<section class="panel"><h2>Wat er nog ontbreekt</h2><div id="out-flags"></div>
        <div class="btns">${INSTRUMENTEN.map((s,i) => `<button class="btn small" data-act="add" data-i="${i}">+ ${esc(s)}</button>`).join('')}</div></section>
      <div class="cols" style="margin-top:16px"><div class="stack">${opts().map((o,i) => `<section class="panel"><div class="itemhead"><h3>Optie ${i + 1}</h3><button class="btn small" data-act="del" data-i="${i}">Verwijder</button></div>
          <div class="row">${fld('Naam','t.opties.list.' + i + '.naam')}${fld('Soort','t.opties.list.' + i + '.soort',{type:'select',options:INSTRUMENTEN})}</div>
          ${fld('Zo werkt het: we doen … → doelgroep … → daardoor …','t.opties.list.' + i + '.theorie',{type:'textarea',rows:2})}
          ${fld('Aanname die waar moet zijn','t.opties.list.' + i + '.aanname',{type:'textarea',rows:2})}
          <div class="row">${LENZEN.map(([k,l]) => `<div class="field"><span class="lbl">${l}</span>${selectBare(`t.opties.list.${i}.${k}`, SCORES, l)}</div>`).join('')}</div></section>`).join('')}</div>
      <div class="stack"><section class="panel"><h2>Naast elkaar</h2><span class="help">Een totaalscore staat er bewust niet bij: de weging is een politieke keuze.</span><div id="out-matrix"></div>
        ${fld('Voorkeursoptie','d.voorkeur',{type:'textarea',rows:2})}
        ${exportButtons('<button class="btn" data-act="csv">Download CSV</button><button class="btn" data-act="toDossier">Zet in dossier</button>')}</section></div></div>`;
  },
  update(){
    const o = opts(), f = [];
    const named = o.filter(x => x.naam);
    if (named.length < 6) f.push(['warn', `${named.length} van minimaal 6 opties met een naam.`]);
    if (!o.some(x => x.soort === INSTRUMENTEN[0])) f.push(['bad','De nuloptie ontbreekt.']);
    if (!o.some(x => x.soort === INSTRUMENTEN[1] && x.naam)) f.push(['warn','Nog geen optie die iets schrapt of vereenvoudigt.']);
    if (!o.some(x => x.naam && ![INSTRUMENTEN[0], INSTRUMENTEN[7]].includes(x.soort))) f.push(['warn','Alle opties zijn niets doen of regelgeving.']);
    named.filter(x => !x.theorie).forEach(x => f.push(['warn', `“${esc(x.naam)}” heeft nog geen werkingsmechanisme.`]));
    named.filter(x => x.recht === '-2').forEach(x => f.push(['bad', `“${esc(x.naam)}” scoort −− op rechtmatigheid. Overleg met je jurist vóór je doorgaat.`]));
    $('#out-flags').innerHTML = flags(f.length ? f : [['good','Minstens zes opties, met nuloptie, schrapoptie en een werking per optie.']]);
    const cls = v => v > 0 ? 'good' : v < 0 ? 'bad' : v === '0' ? 'warn' : '';
    $('#out-matrix').innerHTML = `<div class="scroll"><table><tr><th>Optie</th>${LENZEN.map(l => `<th>${l[1]}</th>`).join('')}</tr>${o.map((x,i) => `<tr><td>${esc(x.naam || 'Optie ' + (i + 1))}</td>${LENZEN.map(([k]) => `<td style="text-align:center"><span class="tag ${cls(x[k])}">${scoreTxt(x[k])}</span></td>`).join('')}</tr>`).join('')}</table></div>`;
  },
  csv(){ return [['Optie','Soort','Werking','Aanname', ...LENZEN.map(l => l[1])], ...opts().map(o => [o.naam, o.soort, o.theorie, o.aanname, ...LENZEN.map(([k]) => SCOREWOORD[o[k]] || 'onbekend')])]; },
  report(){ return [['h1','Verkende opties: ' + (S.d.naam || 'naam dossier')], ['table', [['Optie','Soort', ...LENZEN.map(l => l[1])], ...opts().filter(o => o.naam).map(o => [o.naam, o.soort, ...LENZEN.map(([k]) => scoreTxt(o[k]))])]], ...opts().filter(o => o.naam).flatMap(o => [['h2', o.naam], ['p', 'Werking: ' + (o.theorie || '[ONTBREEKT: werking]')], ['p', 'Aanname: ' + (o.aanname || '[ONTBREEKT: aanname]')]]), ['h2','Voorkeursoptie'], ['p', S.d.voorkeur || '[ONTBREEKT: voorkeur]']]; },
  actions:{
    add(b){ opts().push({naam:'', soort:INSTRUMENTEN[+b.dataset.i]}); persist(); render(); },
    del(b){ const i = +b.dataset.i; armed('opt' + i, () => { opts().splice(i, 1); persist(); render(); }); },
    toDossier(){ S.d.opties = opts().filter(o => o.naam).map(o => `${o.naam} (${o.soort}): ${o.theorie || 'werking nog niet beschreven'}`).join('\n'); persist(); toast('Opties staan in het dossier'); }
  },
  prompt(){
    return `Help de oplossingsruimte te verbreden (Beleidskompas, vraag 3).
Probleem: ${S.d.probleem || '[vul in]'}
Oorzaken: ${lines(S.d.oorzaken).join('; ') || '[vul in]'}
Doel: ${S.d.doelStrategisch || '[vul in]'} ${lines(S.d.doelSpecifiek).join('; ')}

Opties die we al hebben:
${opts().filter(o => o.naam).map(o => `- ${o.naam} (${o.soort}): ${o.theorie || ''}`).join('\n') || '- nog geen'}

1. Voeg minstens 5 wezenlijk andere opties toe, waaronder één die iets schrapt, één zonder nieuwe regels en één mix.
2. Per optie: aangrijpingspunt (welke oorzaak), werkingsmechanisme en de aanname die waar moet zijn.
3. Welke van onze opties pakt geen enkele genoemde oorzaak aan?
4. Welke buitenlandse of sectorale aanpak is het onderzoeken waard? Zeg erbij dat ik dit moet verifiëren.
Beveel niets aan; de keuze is politiek.`;
  }
};

/* ---------- Gevolgenscan: thema's ---------- */
const THEMAS = [
  ['1','Mens','Gezondheid','gezondheid, eigen regie, zorg'],
  ['2','Mens','Onderwijs en opleiding','kwalificatie, vorming, participatie, doenvermogen'],
  ['3','Mens','Inkomen','inkomen, werk, bestaanszekerheid, vrije tijd'],
  ['4','Mens','Consumptie','consumptie, wonen, energie'],
  ['5','Mens','Subjectief welzijn','tevredenheid, geluk'],
  ['6','Maatschappij','Sociaal kapitaal','sociale relaties, sociale veiligheid, inclusie, demografie'],
  ['7a','Maatschappij','Rechtsstaat en vertrouwen','rechtsstaat, publieke diensten, vertrouwen'],
  ['7b','Maatschappij','Uitvoering en regeldruk','uitvoerbaarheid, zeggenschap, complexiteit, regeldruk'],
  ['8a','Maatschappij','Economie en financiën','economie, uitgaven, ontvangsten, vermogen, schulden'],
  ['8b','Maatschappij','Werk en vestigingsklimaat','waardig werk, vestigingsklimaat, innovatie'],
  ['8c','Maatschappij','Infrastructuur','infrastructuur'],
  ['9','Milieu','Ruimtelijke kwaliteit','veiligheid, kwaliteit, belevingswaarde van de omgeving'],
  ['10a','Milieu','Natuur en biodiversiteit','natuur, biodiversiteit, dieren'],
  ['10b','Milieu','Klimaat en ecosystemen','klimaat, ecosystemen, transitie, schade'],
  ['10c','Milieu','Bronnen en grondstoffen','bronnen, grondstoffen'],
  ['V','Overkoepelend','Verdeling','verschillen naar geslacht, leeftijd, regio'],
  ['E','Overkoepelend','Elders','gevolgen buiten Nederland'],
  ['L','Overkoepelend','Later','lange termijn, toekomstige generaties']
];
const tn = id => { const t = THEMAS.find(x => x[0] === id); return t ? `${t[0]}. ${t[2]}` : id; };
const GS = 'https://www.kcbr.nl/sites/default/files/2023-12/De%20Gevolgenscan%20(compleet)_toegankelijk.pdf';
const RICHT = [['+','positief'],['-','negatief'],['?','onduidelijk']];
const ZEKER = ['zeker','waarschijnlijk','onzeker'];

/* ---------- 16. Expertinbreng bundelen ---------- */
const experts = () => get('t.bundelen.list') || [];
function invulformulier(){
  return `GEVOLGENSCAN, EERSTE RONDE
Voorstel: ${S.d.voorkeur || S.d.naam || '[omschrijving]'}

Vul in zonder te overleggen. Eén gevolg per regel, onder het thema:
richting (+, - of ?) | zekerheid (zeker, waarschijnlijk, onzeker) | gevolg en waarom
Voorbeeld: - | onzeker | Meer werk voor balies, omdat mensen met vragen langskomen
Sla thema's over waar je niets over kunt zeggen. Noem geen namen van personen.

${THEMAS.map(t => `[${t[0]}] ${t[2]} (${t[3]})\n\n`).join('')}`;
}
function parseExpert(text){
  const out = []; let theme = null, skipped = 0;
  String(text || '').split('\n').forEach(raw => {
    const l = raw.trim(); if (!l) return;
    const h = l.match(/^\[([0-9]{1,2}[abc]?|[VEL])\]/i);
    if (h){ theme = THEMAS.find(t => t[0].toLowerCase() === h[1].toLowerCase())?.[0] || null; return; }
    const m = l.match(/^([+\-−?])\s*\|\s*([a-z]+)\s*\|\s*(.+)$/i);
    if (m && theme){ out.push({th:theme, r:m[1] === '−' ? '-' : m[1], z:ZEKER.includes(m[2].toLowerCase()) ? m[2].toLowerCase() : 'onzeker', t:m[3]}); return; }
    if (theme && !/^voorbeeld/i.test(l)) skipped++;
  });
  return {out, skipped};
}
function bundle(){
  const by = {};
  experts().forEach(e => (e.items || []).forEach(it => { if (!it.t) return; (by[it.th] = by[it.th] || []).push({...it, code:e.code}); }));
  const conflicts = [], solo = [], unsure = [], empty = [];
  THEMAS.forEach(([id]) => {
    const a = by[id] || [];
    if (!a.length){ empty.push(id); return; }
    const dirs = new Set(a.filter(x => x.r !== '?').map(x => x.r)), codes = new Set(a.map(x => x.code));
    if (dirs.size > 1 && codes.size > 1) conflicts.push(id);
    else if (codes.size === 1 && experts().length > 1) solo.push(id);
    if (a.some(x => x.z === 'onzeker' || x.r === '?')) unsure.push(id);
  });
  return {by, conflicts, solo, unsure, empty};
}
function sessionAgenda(b){
  const topics = [...b.conflicts.map(id => [`Tegenstrijdig: ${tn(id)}`, 3]), ...b.unsure.filter(id => !b.conflicts.includes(id)).map(id => [`Onzeker: ${tn(id)}`, 2]), ...b.solo.filter(id => !b.unsure.includes(id)).map(id => [`Door één deskundige genoemd: ${tn(id)}`, 1])].slice(0, 6);
  const tot = topics.reduce((s,t) => s + t[1], 0);
  const rows = [['0–5 min','Doel en spelregels'], ];
  let at = 5;
  topics.forEach((t,i) => { const m = i === topics.length - 1 ? 50 - at : Math.max(4, Math.round(t[1] / tot * 45)); const end = Math.min(50, at + m); rows.push([`${at}–${end} min`, t[0]]); at = end; });
  rows.push([`${at}–60 min`, 'Welke toetsen en welk onderzoek volgen, wie doet wat']);
  return rows;
}
TOOLS.bundelen = {
  nr:16, titel:'Expertinbreng bundelen', kort:'Expertinbreng bundelen', stap:'Vraag 4',
  uitleg:'Deskundigen vullen eerst los van elkaar in. Plak hun formulieren hier: je ziet wie wat noemt, waar het botst, en krijgt een agenda voor de denksessie.',
  init(){ ensure('t.bundelen.list', []); },
  view(){
    return `<div class="cols"><div class="stack">
      <section class="panel"><h2>1. Stuur het formulier rond</h2><span class="help">Gebaseerd op de thema's van de <a href="${GS}" target="_blank" rel="noopener">Gevolgenscan</a>. De volledige vragenlijst staat in dat document; er is ook een <a href="https://www.kcbr.nl/sites/default/files/2026-08/084_T1_20260817%20Invulkaart%20Gevolgenscan_toegankelijk.pdf" target="_blank" rel="noopener">officiële invulkaart</a>.</span><div class="btns"><button class="btn" data-act="formCopy">Kopieer formulier</button><button class="btn" data-act="formSave">Download formulier</button></div></section>
      <section class="panel"><h2>2. Plak wat terugkomt</h2>${fld('Code van de deskundige (geen naam)','t.bundelen.code',{ph:'D' + (experts().length + 1)})}${fld('Ingevuld formulier','t.bundelen.paste',{type:'textarea',rows:6})}<div class="btns"><button class="btn primary" data-act="import">Verwerk formulier</button></div></section>
      ${experts().map((e,i) => `<section class="panel"><div class="itemhead"><h3>${esc(e.code)} (${(e.items || []).length})</h3><div class="btns"><button class="btn small" data-act="addItem" data-i="${i}">+ gevolg</button><button class="btn small" data-act="del" data-i="${i}">Verwijder</button></div></div>
        <details${(e.items || []).some(x => !x.t) ? ' open' : ''}><summary>Bekijk of wijzig</summary><div class="stack" style="margin-top:8px">${(e.items || []).map((it,j) => `<div class="item"><div class="row">${selectBare(`t.bundelen.list.${i}.items.${j}.th`, THEMAS.map(t => [t[0], `${t[0]}. ${t[2]}`]), 'Thema')}${selectBare(`t.bundelen.list.${i}.items.${j}.r`, RICHT, 'Richting')}${selectBare(`t.bundelen.list.${i}.items.${j}.z`, ZEKER, 'Zekerheid')}</div><textarea data-k="t.bundelen.list.${i}.items.${j}.t" rows="2" aria-label="Gevolg"></textarea></div>`).join('')}</div></details></section>`).join('')}
      <div class="btns"><button class="btn" data-act="addExpert">Voeg deskundige handmatig toe</button></div></div>
    <div class="stack"><section class="panel"><h2>Bundeling</h2><div id="out-bundle" class="stack"></div>${exportButtons('<button class="btn" data-act="csv">Download CSV</button><button class="btn" data-act="toDossier">Zet in dossier</button>')}</section></div></div>`;
  },
  update(){
    const b = bundle(), n = experts().length;
    if (!n){ $('#out-bundle').innerHTML = '<p class="empty">Nog geen inbreng.</p>'; return; }
    $('#out-bundle').innerHTML = `<div class="btns"><span class="tag">${n} deskundigen</span><span class="tag bad">${b.conflicts.length} tegenstrijdig</span><span class="tag warn">${b.solo.length} door één genoemd</span><span class="tag warn">${b.empty.length} thema's leeg</span></div>` +
      blocksToHTML(this.report().slice(1));
  },
  csv(){ return [['Thema','Deskundige','Richting','Zekerheid','Gevolg'], ...experts().flatMap(e => (e.items || []).map(i => [tn(i.th), e.code, (RICHT.find(r => r[0] === i.r) || RICHT[2])[1], i.z, i.t]))]; },
  report(){
    const b = bundle();
    const rows = THEMAS.filter(([id]) => b.by[id]).map(([id]) => [tn(id) + (b.conflicts.includes(id) ? ' (tegenstrijdig)' : ''), b.by[id].map(x => `${x.code} ${x.r === '-' ? '−' : x.r} ${x.t} (${x.z})`).join('\n')]);
    return [['h1','Gebundelde inbreng Gevolgenscan'], ['table', [['Thema','Wie noemt wat'], ...rows]],
      ['h2','Agenda denksessie (60 minuten)'], ['table', [['Tijd','Onderwerp'], ...sessionAgenda(b)]],
      ['h2','Niemand noemde'], ['p', b.empty.map(tn).join('; ') || 'Alle thema\'s zijn genoemd.']];
  },
  actions:{
    formCopy(){ copyText(invulformulier(), 'Formulier gekopieerd'); },
    formSave(){ saveFile('invulformulier-gevolgenscan.txt', invulformulier()); },
    import(){
      const {out, skipped} = parseExpert(get('t.bundelen.paste'));
      if (!out.length) return toast('Geen regels herkend. Gebruik: richting | zekerheid | gevolg, onder een [themacode].');
      const code = (get('t.bundelen.code') || '').trim() || 'D' + (experts().length + 1);
      const ex = experts().find(e => e.code === code);
      if (ex) ex.items = out; else experts().push({code, items:out});
      set('t.bundelen.paste',''); set('t.bundelen.code',''); persist(); render();
      toast(`${code}: ${out.length} gevolgen verwerkt${skipped ? `, ${skipped} regel(s) niet herkend` : ''}`);
    },
    addExpert(){ experts().push({code:'D' + (experts().length + 1), items:[{th:'1', r:'?', z:'onzeker', t:''}]}); persist(); render(); },
    addItem(btn){ const e = experts()[+btn.dataset.i]; (e.items = e.items || []).push({th:'1', r:'?', z:'onzeker', t:''}); persist(); render(); },
    del(btn){ const i = +btn.dataset.i; armed('exp' + i, () => { experts().splice(i, 1); persist(); render(); }); },
    toDossier(){ const b = bundle(); S.d.gevolgen = THEMAS.filter(([id]) => b.by[id]).map(([id]) => `${tn(id)}: ${b.by[id].map(x => x.t).join('; ')}`).join('\n'); persist(); toast('Gevolgen staan in het dossier'); }
  },
  prompt(){
    const items = experts().map(e => `Deskundige ${e.code}:\n${(e.items || []).filter(i => i.t).map(i => `- [${tn(i.th)}] ${i.r} (${i.z}) ${i.t}`).join('\n')}`).join('\n\n');
    return `Bundel onderstaande inbreng voor de Gevolgenscan zonder iets toe te voegen.
Voorstel: ${S.d.voorkeur || '[vul in]'}

${items || '[plak de ingevulde formulieren]'}

1. Per thema: verwachte gevolgen, wie ze noemt (D-code) en de keten van oorzaak en gevolg.
2. Waar spreken deskundigen elkaar tegen? Citeer kort. Let ook op tegenspraak tussen thema's.
3. Welke gevolgen noemt maar 1 deskundige? Laat die niet wegvallen.
4. Maak een agenda van 60 minuten voor de onzekerheden.
5. Welke verplichte toetsen raken deze antwoorden?`;
  }
};

/* ---------- 15. Extra deskundige ---------- */
const TRIAGE = [['','nog beoordelen'],['nieuw','nieuw en relevant'],['bekend','al bekend'],['nee','niet relevant']];
const extraItems = () => get('t.extra.items') || [];
TOOLS.extra = {
  nr:15, titel:'Extra deskundige', kort:'Extra deskundige', stap:'Vraag 4, ná de experts',
  uitleg:'Pas als de deskundigen klaar zijn, vraag je de AI wat niemand noemde. Zo stuurt hij hun oordeel niet. Elk voorstel beoordeel jij.',
  init(){ ensure('t.extra.items', []); ensure('t.extra.genoemd', []); },
  view(){
    return `<div class="cols"><section class="panel"><h2>Wat is al genoemd?</h2><div class="btns"><button class="btn" data-act="from16">Neem over uit hulpmiddel 16</button></div>
        <div class="stack" style="gap:6px">${THEMAS.map(t => `<label style="display:flex;gap:8px"><input type="checkbox" data-arr="t.extra.genoemd" value="${t[0]}"><span><strong>${t[0]}. ${esc(t[2])}</strong> <span class="help">${esc(t[3])}</span></span></label>`).join('')}</div><div id="out-gap"></div></section>
      <div class="stack"><section class="panel"><h2>Beoordeel de voorstellen</h2>${fld('Plak de voorstellen van de AI (één per regel)','t.extra.paste',{type:'textarea',rows:4})}<div class="btns"><button class="btn primary" data-act="addLines">Zet in de lijst</button></div>
        <div class="scroll"><table><tr><th>Mogelijk gevolg</th><th>Oordeel</th><th>Navragen bij</th></tr>${extraItems().map((x,i) => `<tr><td>${escL(x.t)}</td><td>${selectBare(`t.extra.items.${i}.o`, TRIAGE, 'Oordeel')}</td><td><textarea data-k="t.extra.items.${i}.bij" rows="2" aria-label="Navragen bij"></textarea></td></tr>`).join('')}</table></div>
        <div id="out-sum"></div>${exportButtons()}</section></div></div>`;
  },
  update(){
    const g = get('t.extra.genoemd') || [];
    const miss = THEMAS.filter(t => !g.includes(t[0]));
    $('#out-gap').innerHTML = flags(miss.length ? [['warn', `${miss.length} thema's niet genoemd: ${miss.map(t => esc(t[2])).join(', ')}.`]] : [['good','Alle thema\'s zijn minstens één keer langsgekomen.']]);
    const n = k => extraItems().filter(x => (x.o || '') === k).length;
    $('#out-sum').innerHTML = extraItems().length ? `<div class="btns"><span class="tag good">${n('nieuw')} nieuw en relevant</span><span class="tag">${n('bekend')} al bekend</span><span class="tag">${n('nee')} niet relevant</span><span class="tag warn">${n('')} open</span></div>` : '';
  },
  report(){ return [['h1','Aanvullende gevolgen, voorgesteld door AI en door ons beoordeeld'], ['table', [['Gevolg','Navragen bij'], ...extraItems().filter(x => x.o === 'nieuw').map(x => [x.t, x.bij || '[ONTBREEKT: wie]'])]]]; },
  actions:{
    from16(){ const b = bundle(); const g = Object.keys(b.by); if (!g.length) return toast('Hulpmiddel 16 heeft nog geen inbreng.'); set('t.extra.genoemd', g); persist(); render(); },
    addLines(){ const have = new Set(extraItems().map(x => x.t)); lines(get('t.extra.paste')).filter(l => !/^\|?[\s:|-]+\|?$/.test(l)).forEach(l => { const t = l.replace(/^([-*•]|\d+[.)])\s*/,'').replace(/^\||\|$/g,'').replace(/\|/g,'; ').replace(/\*\*/g,'').trim(); if (t && !have.has(t)) extraItems().push({t, o:'', bij:''}); }); set('t.extra.paste',''); persist(); render(); }
  },
  prompt(){
    const g = get('t.extra.genoemd') || [], b = bundle();
    return `Deskundigen hebben de Gevolgenscan al ingevuld. Jij zoekt wat zij misten; herhaal niet wat er al staat.
Voorstel: ${S.d.voorkeur || '[vul in]'}
Probleem: ${S.d.probleem || '[vul in]'}

Al genoemd:
${THEMAS.filter(t => g.includes(t[0])).map(t => `- ${t[2]}${b.by[t[0]] ? ': ' + b.by[t[0]].map(x => x.t).join('; ') : ''}`).join('\n') || '- [nog niets aangevinkt]'}

Nog niet genoemd: ${THEMAS.filter(t => !g.includes(t[0])).map(t => `${t[2]} (${t[3]})`).join('; ') || 'niets'}

Geef maximaal 12 mogelijke gevolgen die ontbreken, elk op één regel: thema: gevolg, via welke keten, wie het raakt. Let op onbedoelde gevolgen en ontwijkgedrag. Zeg niet hoe groot een effect is als je dat niet weet.`;
  }
};

/* ---------- 17. Doenvermogencheck ---------- */
const KANAAL = ['Online','Online of papier','Online of balie','Papier','Telefoon','Balie of in persoon','Thuis of onderweg'];
const GEVOLG_MIS = [['geen','geen of herstelbaar'],['uitstel','vertraging of extra werk'],['geld','boete, terugvordering of geld mislopen'],['recht','verlies van recht, uitkering of voorziening']];
const DV = [
  ['Weten','Merkt iemand vanzelf dat hij iets moet doen?'],
  ['Weten','Is in één keer lezen duidelijk wat er van hem verwacht wordt?'],
  ['Kunnen','Kan het zonder hulp, digitale vaardigheid of speciale kennis?'],
  ['Kunnen','Heeft de overheid de gegevens al ingevuld die zij zelf heeft?'],
  ['Doen','Lukt het ook als iemand stress, schulden of ziekte heeft?'],
  ['Doen','Is een fout makkelijk te herstellen, zonder zware sanctie?'],
  ['Doen','Is er een mens bereikbaar bij vragen of uitzonderingen?']
];
const steps = () => get('t.doenvermogen.list') || [];
TOOLS.doenvermogen = {
  nr:17, titel:'Doenvermogencheck', kort:'Doenvermogencheck', stap:'Vraag 4',
  uitleg:'Teken de route van een burger in handelingen. Je ziet waar mensen kunnen afhaken. Dit is een voorbereiding op de doenvermogentoets, niet de toets zelf.',
  init(){ ensure('t.doenvermogen.list', [{wat:'', kanaal:KANAAL[0], mis:'geen'}]); ensure('t.doenvermogen.dv', {}); },
  view(){
    return `<div class="cols"><div class="stack"><section class="panel">${fld('Voor wie? Beschrijf een persoon die het niet makkelijk heeft','t.doenvermogen.persoon',{type:'textarea',rows:2})}</section>
      ${steps().map((s,i) => `<section class="panel"><div class="itemhead"><h3>Stap ${i + 1}</h3><button class="btn small" data-act="del" data-i="${i}">Verwijder</button></div>
        ${fld('Wat moet de burger doen?','t.doenvermogen.list.' + i + '.wat')}
        <div class="row">${fld('Hoe','t.doenvermogen.list.' + i + '.kanaal',{type:'select',options:KANAAL})}${fld('Termijn in dagen','t.doenvermogen.list.' + i + '.dagen',{type:'number'})}</div>
        ${fld('Nodig (bewijsstukken, gegevens, geld)','t.doenvermogen.list.' + i + '.nodig')}
        ${fld('Als het misgaat','t.doenvermogen.list.' + i + '.mis',{type:'select',options:GEVOLG_MIS})}</section>`).join('')}
      <div class="btns"><button class="btn primary" data-act="add">Voeg stap toe</button></div></div>
    <div class="stack"><section class="panel"><h2>De route</h2><div id="out-route" class="stack"></div></section>
      <section class="panel"><h2>Weten, kunnen, doen</h2><div class="scroll"><table><tr><th></th><th>Vraag</th><th>Antwoord</th></tr>${DV.map(([g,q],i) => `<tr><td>${g}</td><td>${q}</td><td>${selectBare('t.doenvermogen.dv.' + i, [['','weet niet'],['ja','ja'],['nee','nee']], q)}</td></tr>`).join('')}</table></div>
      <span class="help">Drempels en vragen zijn mijn eigen vuistregels. De officiële toets staat bij <a href="${KE}doenvermogen" target="_blank" rel="noopener">KCBR: doenvermogen</a>.</span>
      ${exportButtons('<button class="btn" data-act="toDossier">Zet in dossier</button>')}</section></div></div>`;
  },
  risks(s){
    const r = [];
    if (s.dagen !== undefined && s.dagen !== '' && Number(s.dagen) < 14) r.push('korte termijn');
    if (s.kanaal === 'Online') r.push('alleen digitaal');
    if (String(s.nodig || '').split(/,| en /).filter(x => x.trim()).length >= 3) r.push('veel nodig');
    if (s.mis === 'geld' || s.mis === 'recht') r.push('zwaar gevolg bij fout');
    return r;
  },
  update(){
    const st = steps().filter(s => s.wat);
    const nee = DV.map((q,i) => [q, get('t.doenvermogen.dv.' + i)]).filter(x => x[1] === 'nee');
    const risky = st.filter(s => this.risks(s).length >= 2);
    const f = [];
    if (st.length > 4) f.push(['warn', `${st.length} stappen. Elke stap verliest mensen; welke kan weg of automatisch?`]);
    risky.forEach(s => f.push(['bad', `“${esc(s.wat)}” stapelt risico's: ${this.risks(s).join(', ')}.`]));
    nee.forEach(([q]) => f.push(['warn', `Nee op: ${esc(q[1])}`]));
    $('#out-route').innerHTML = (st.length ? st.map((s,i) => { const r = this.risks(s); return `<div class="item" style="border-left:5px solid var(--${r.length >= 2 ? 'bad' : r.length ? 'warn' : 'good'})"><strong>${i + 1}. ${escL(s.wat)}</strong><span class="help">${esc(s.kanaal)}${s.dagen ? ' · binnen ' + esc(s.dagen) + ' dagen' : ''}${s.nodig ? ' · nodig: ' + esc(s.nodig) : ''}</span>${r.length ? `<div class="btns">${r.map(x => `<span class="tag warn">${x}</span>`).join('')}</div>` : ''}</div>`; }).join('') : '<p class="empty">Vul links de eerste stap in.</p>') + flags(f);
  },
  report(){ const st = steps().filter(s => s.wat); return [['h1','Doenvermogen: voorbereiding'], ['p','Persoon: ' + (get('t.doenvermogen.persoon') || '[ONTBREEKT: persoon]')], ['table', [['Stap','Hoe','Termijn (dagen)','Nodig','Risico'], ...st.map(s => [s.wat, s.kanaal, s.dagen || '', s.nodig || '', this.risks(s).join(', ')])]], ['h2','Weten, kunnen, doen'], ['table', [['Vraag','Antwoord'], ...DV.map((q,i) => [q[1], get('t.doenvermogen.dv.' + i) || 'weet niet'])]]]; },
  actions:{
    add(){ steps().push({wat:'', kanaal:KANAAL[0], mis:'geen'}); persist(); render(); },
    del(b){ const i = +b.dataset.i; armed('stap' + i, () => { steps().splice(i, 1); persist(); render(); }); },
    toDossier(){ const st = steps().filter(s => s.wat); const r = st.filter(s => TOOLS.doenvermogen.risks(s).length >= 2); S.d.doenvermogen = `De route telt ${st.length} stappen. ${r.length ? 'Kwetsbare stappen: ' + r.map(s => s.wat).join('; ') + '.' : 'Geen stap stapelt meerdere risico\'s.'} Dit is een eerste inschatting; de doenvermogentoets volgt.`; persist(); toast('Staat in het dossier'); }
  },
  prompt(){
    return `Loop als burger door onderstaande route. Persoon: ${get('t.doenvermogen.persoon') || '[beschrijf]'}
Voorstel: ${S.d.voorkeur || '[vul in]'}

${steps().filter(s => s.wat).map((s,i) => `${i + 1}. ${s.wat} (${s.kanaal}${s.dagen ? ', binnen ' + s.dagen + ' dagen' : ''}; nodig: ${s.nodig || '-'}; als het misgaat: ${(GEVOLG_MIS.find(g => g[0] === s.mis) || [])[1] || '-'})`).join('\n') || '[vul de stappen in]'}

1. Waar haakt deze persoon af, en waarom (weten, kunnen of doen)?
2. Welke stappen of brieven heb ik vergeten die in werkelijkheid ook nodig zijn?
3. Hoe kan de route korter, automatisch of vergevingsgezinder?
4. Schrijf de eerste brief die deze persoon krijgt in taalniveau B1, maximaal 150 woorden.
Dit vervangt geen gesprek met echte burgers; noem wat ik bij hen moet navragen.`;
  }
};
