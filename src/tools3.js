/* ---------- 19. Eén bron, veel formats ---------- */
const miss = (k, label) => String(S.d[k] || '').trim() || `[ONTBREEKT: ${(label || DLABEL[k] || k).toLowerCase()}]`;
const sec = (title, parts) => [['h2', title], ...parts.map(([k, label]) => ['p', (label ? label + ': ' : '') + miss(k, label)])];
const FORMATS = {
  werk:null, consultatie:null,
  nota:{naam:'Beslisnota (opzet)', velden:['voorkeur','probleem','doelStrategisch','opties','gevolgen','finRijk','uitvoering','risicos','consultatie'],
    hint:'Dit is een algemene opzet. Gebruik het nota-sjabloon van je eigen departement.',
    blocks:() => [['h1','Beslisnota: ' + (S.d.naam || '[ONTBREEKT: titel]')],
      ['h2','Gevraagd besluit'], ['p','Instemmen met: ' + miss('voorkeur')],
      ...sec('Aanleiding', [['aanleiding']]), ...sec('Probleem en doel', [['probleem'],['doelStrategisch','Doel']]),
      ...sec('Afgewogen opties', [['opties']]), ...sec('Gevolgen en financiën', [['gevolgen'],['finRijk','Financiële gevolgen Rijk']]),
      ...sec('Uitvoering en risico\'s', [['uitvoering'],['risicos','Risico\'s']]), ...sec('Krachtenveld en consultatie', [['belanghebbenden','Belanghebbenden'],['consultatie','Consultatie']])]},
  keuzes:{naam:'Beleidskeuzes uitgelegd', velden:['doelStrategisch','doelSpecifiek','instrumenten','finRijk','finSectoren','doeltreffendheid','doelmatigheid','evaluatie'],
    hint:'Verplicht in de Kamerbrief bij voorstellen vanaf € 20 miljoen per begrotingsjaar.',
    blocks:() => [['h1','Beleidskeuzes uitgelegd: ' + (S.d.naam || '[ONTBREEKT: titel]')],
      ...sec('1. Doelen', [['doelStrategisch'],['doelSpecifiek','Meetbare doelen']]), ...sec('2. Beleidsinstrumenten', [['instrumenten']]),
      ...sec('3. Financiële gevolgen voor het Rijk', [['finRijk']]), ...sec('4. Financiële gevolgen voor maatschappelijke sectoren', [['finSectoren']]),
      ...sec('5. Nagestreefde doeltreffendheid', [['doeltreffendheid']]), ...sec('6. Nagestreefde doelmatigheid', [['doelmatigheid']]), ...sec('7. Evaluatieparagraaf', [['evaluatie']])]},
  mvt:{naam:'Memorie van toelichting (opzet)', velden:['probleem','doelStrategisch','voorkeur','hogerRecht','nationaal','gevolgen','uitvoering','toezicht','finRijk','evaluatie','consultatie','inwerking'],
    hint:'Volgt de indeling van de Schrijfwijzer memorie van toelichting. De artikelsgewijze toelichting schrijft je wetgevingsjurist met je mee.',
    blocks:() => [['h1','Memorie van toelichting: ' + (S.d.naam || '[ONTBREEKT: titel]')], ['h2','A. Algemeen deel'],
      ...sec('1. Inleiding', [['aanleiding'],['probleem','Probleem'],['doelStrategisch','Doel']]), ['h2','2. Implementatiewetgeving'], ['p','[ONTBREEKT: niet van toepassing, of welke EU-regels worden omgezet]'],
      ...sec('3. Hoofdlijnen van het voorstel', [['voorkeur'],['opties','Afgewogen alternatieven']]), ...sec('4. Verhouding tot hoger recht', [['hogerRecht']]), ...sec('5. Verhouding tot nationale regelgeving', [['nationaal']]),
      ...sec('6. Gevolgen', [['gevolgen'],['doenvermogen','Doenvermogen']]), ...sec('7. Uitvoering', [['uitvoering']]), ...sec('8. Toezicht en handhaving', [['toezicht']]), ...sec('9. Financiële gevolgen', [['finRijk'],['finSectoren','Voor maatschappelijke sectoren']]),
      ...sec('10. Evaluatie', [['evaluatie']]), ...sec('11. Advies en consultatie', [['consultatie']]), ...sec('12. Overgangsrecht en inwerkingtreding', [['inwerking']]),
      ['h2','B. Artikelsgewijze toelichting'], ['p','[ONTBREEKT: toelichting per artikel]']]}
};
const fmt = () => FORMATS[get('t.bron.format')] || FORMATS.werk;
TOOLS.bron = {
  nr:19, titel:'Eén bron, veel formats', kort:'Eén bron, veel formats', stap:'Vraag 5',
  uitleg:'Vul je dossier één keer. Kies een product en je ziet meteen het concept, met elk gat zichtbaar gemarkeerd.',
  init(){ ensure('t.bron.format','werk'); },
  view(){
    return `<div class="cols"><div class="stack"><section class="panel">${fld('Welk product?','t.bron.format',{type:'select',options:Object.entries(FORMATS).map(([k,f]) => [k, f.naam])})}<div id="out-hint"></div></section>
        <section class="panel"><h2>Vul aan</h2><div id="out-fields" class="stack"></div></section></div>
      <section class="panel"><h2>Concept</h2>${exportButtons()}${SCHOONUITLEG}<div class="stack" id="out-doc"></div></section></div>`;
  },
  update(){
    const f = fmt(), key = get('t.bron.format'), box = $('#out-fields');
    if (box.dataset.sig !== key){
      box.dataset.sig = key;
      const all = [...new Set(['aanleiding', ...f.velden])];
      const empty = all.filter(k => !S.d[k]), full = all.filter(k => S.d[k]);
      const field = k => fld(DLABEL[k], 'd.' + k, {type:'textarea', rows:2});
      box.innerHTML = (empty.length ? empty.map(field).join('') : '<p class="empty">Alle velden voor dit product zijn gevuld.</p>') + (full.length ? `<details><summary>Al ingevuld (${full.length})</summary><div class="stack" style="margin-top:8px">${full.map(field).join('')}</div></details>` : '');
      hydrate(box);
    }
    const blocks = f.blocks(), n = (blocksToText(blocks).match(/\[ONTBREEKT/g) || []).length;
    $('#out-hint').innerHTML = flags([[n ? 'warn' : 'good', `${n ? n + ' gat(en) in dit concept. ' : 'Geen gaten. '}${f.hint}`]]);
    $('#out-doc').innerHTML = blocksToHTML(blocks);
  },
  report(){ return fmt().blocks(); },
  prompt(){
    return `Je krijgt ons werkdocument Beleidskompas. Maak daarvan een leesbaar concept: ${fmt().naam}.
- Behoud alle koppen en hun volgorde.
- Voeg geen inhoud toe. Laat elke [ONTBREEKT: ...] staan.
- Neem cijfers en doelen letterlijk over.
- Schrijf helder Nederlands (taalniveau B1 waar het kan).
- Noem daarna alle plekken waar de tekst zichzelf tegenspreekt of waar een redenering een stap overslaat.

${blocksToText(fmt().blocks())}`;
  }
};

/* ---------- 20. Consistentiecheck ---------- */
const docs = () => get('t.consistentie.list') || [];
const NUM = /(€\s?\d[\d.,]*(\s?(miljoen|miljard|duizend|mln|mld))?|\b\d[\d.,]*\s?(%|procent\w*)|\b\d[\d.,]*(\s(miljoen|miljard|duizend))?)/gi;
const FILLER = new Set([...STOP, ...'jaar jaren per circa ongeveer minder meer euro tot vanaf binnen'.split(' ')]);
function figures(text){
  const out = [];
  sentences(text).forEach(s => {
    for (const m of s.matchAll(NUM)){
      const raw = m[0].trim().replace(/[.,]+$/,'');
      const isYear = /^(19|20)\d\d$/.test(raw);
      const before = words(s.slice(0, m.index)).filter(w => !FILLER.has(w) && !/\d/.test(w)).slice(-6);
      const after = words(s.slice(m.index + m[0].length)).filter(w => !FILLER.has(w) && !/\d/.test(w)).slice(0, 4);
      const type = isYear ? 'jaar' : /€|euro/i.test(raw) ? 'bedrag' : /%|procent/i.test(raw) ? 'percentage' : 'getal';
      out.push({v:raw.toLowerCase().replace(/\s+/g,' ').replace('€ ','€').replace(/procent\w*/,'%').replace(' %','%').replace('mln','miljoen').replace('mld','miljard'), type, ctx:new Set([...before, ...after].map(stem)), s});
    }
  });
  return out;
}
function compare(){
  const all = docs().map(d => figures(d.tekst)), found = [], seen = new Set();
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++){
    for (const a of all[i]){
      if (all[j].some(b => b.type === a.type && b.v === a.v)) continue;
      let best = null, score = 0;
      for (const b of all[j]){
        if (b.type !== a.type || all[i].some(x => x.type === b.type && x.v === b.v)) continue;
        const common = [...a.ctx].filter(w => b.ctx.has(w)).length;
        if (common > score){ score = common; best = b; }
      }
      const key = best && `${i}${j}${a.v}${best.v}`;
      if (best && score >= 2 && !seen.has(key)){ seen.add(key); found.push({i, j, a, b:best, score}); }
    }
  }
  return {all, found:found.sort((x,y) => y.score - x.score)};
}
TOOLS.consistentie = {
  nr:20, titel:'Consistentiecheck', kort:'Consistentiecheck', stap:'Vraag 5',
  uitleg:'Plak twee of meer stukken. De tool legt bedragen, percentages, aantallen en jaartallen naast elkaar en wijst op waarschijnlijke verschillen.',
  init(){ ensure('t.consistentie.list', [{naam:'Nota', tekst:''}, {naam:'Toelichting', tekst:''}]); },
  view(){
    return `<div class="cols"><div class="stack">${docs().map((d,i) => `<section class="panel"><div class="itemhead"><h3>Stuk ${i + 1}</h3><button class="btn small" data-act="del" data-i="${i}">Verwijder</button></div>${fld('Naam','t.consistentie.list.' + i + '.naam')}${fld('Tekst','t.consistentie.list.' + i + '.tekst',{type:'textarea',rows:6})}</section>`).join('')}<div class="btns"><button class="btn primary" data-act="add">Voeg stuk toe</button></div></div>
      <div class="stack"><section class="panel"><h2>Waarschijnlijke verschillen</h2><span class="help">Gevonden op omringende woorden. Een verschil kan terecht zijn, en niet elk verschil wordt gevonden.</span><div id="out-diff" class="stack"></div></section>
      <section class="panel"><h2>Alle getallen per stuk</h2><div id="out-all"></div>${exportButtons()}</section></div></div>`;
  },
  update(){
    const {all, found} = compare(), name = i => docs()[i].naam || 'Stuk ' + (i + 1);
    const hl = (s, v) => esc(s).replace(new RegExp(v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/^€/, '€\\s?').replace('%', '\\s?(%|procent\\w*)').replace('miljoen', '(miljoen|mln)'), 'i'), m => `<span class="missing">${m}</span>`);
    $('#out-diff').innerHTML = found.length ? found.slice(0, 20).map(f => `<div class="item"><span><span class="tag bad">${esc(f.a.v)} ↔ ${esc(f.b.v)}</span> <span class="tag">${f.a.type}</span></span><span><strong>${esc(name(f.i))}:</strong> ${hl(f.a.s, f.a.v)}</span><span><strong>${esc(name(f.j))}:</strong> ${hl(f.b.s, f.b.v)}</span></div>`).join('') : `<p class="empty">${all.filter(a => a.length).length > 1 ? 'Geen verschillen gevonden.' : 'Plak in minstens twee stukken een tekst met getallen.'}</p>`;
    const keys = [...new Set(all.flat().map(f => f.type + '|' + f.v))].sort();
    $('#out-all').innerHTML = keys.length ? `<div class="scroll"><table><tr><th>Waarde</th>${docs().map((d,i) => `<th>${esc(name(i))}</th>`).join('')}</tr>${keys.map(k => { const [type, v] = k.split('|'); const n = all.map(a => a.filter(f => f.type === type && f.v === v).length); return `<tr><td>${esc(v)} <span class="help">${type}</span></td>${n.map((c,i) => `<td>${c ? '✓ ' + c + '×' : docs()[i].tekst ? '<span class="tag warn">niet</span>' : ''}</td>`).join('')}</tr>`; }).join('')}</table></div>` : '';
  },
  report(){ const {found} = compare(), name = i => docs()[i].naam || 'Stuk ' + (i + 1); return [['h1','Consistentiecheck'], ['table', [['Verschil','Stuk A','Stuk B'], ...found.map(f => [`${f.a.v} ↔ ${f.b.v}`, `${name(f.i)}: ${f.a.s}`, `${name(f.j)}: ${f.b.s}`])]]]; },
  actions:{
    add(){ docs().push({naam:'', tekst:''}); persist(); render(); },
    del(b){ const i = +b.dataset.i; armed('doc' + i, () => { docs().splice(i, 1); persist(); render(); }); }
  },
  prompt(){
    return `Controleer onderstaande stukken op onderlinge consistentie. Vergelijk: probleemdefinitie, doelen, cijfers, opties, voorkeursoptie, risico's, planning en gebruikte begrippen.
Geef een tabel: onderwerp | stuk A zegt | stuk B zegt | ernst (hoog, middel, laag). Citeer kort. Herschrijf niets.

${docs().filter(d => d.tekst).map(d => `=== ${d.naam || 'Stuk'} ===\n${d.tekst}`).join('\n\n') || '[plak de stukken]'}`;
  }
};

/* ---------- 21. Tegenspraak vooraf ---------- */
const ROLLEN = [
  ['fez','FEZ-adviseur',['Wat kost dit per jaar, structureel en incidenteel, en waar komt de dekking vandaan?','Hoe weet je straks of het geld doelmatig is besteed?','Wat als het gebruik twee keer zo hoog of zo laag is als geraamd?']],
  ['uitv','Uitvoerder aan de balie',['Welke gegevens en systemen heb ik nodig, en zijn die er op de startdatum?','Wat doe ik met iemand die net niet in de regel past?','Hoeveel extra werk is dit en wie levert de mensen?']],
  ['regel','Toetser regeldruk',['Welke handelingen moeten burgers en bedrijven erbij gaan doen, hoe vaak en met welke kosten?','Welke minder belastende optie is afgewogen, en waarom viel die af?','Is het getoetst bij het mkb of bij de mensen die het moeten doen?']],
  ['jur','Wetgevingsjurist',['Wat is de wettelijke grondslag, en is regelgeving echt nodig?','Hoe verhoudt dit zich tot de Grondwet, EU-recht en bestaande wetten?','Wie ziet toe, welke sanctie geldt en hoe komt iemand in bezwaar?']],
  ['kamer','Kritisch Kamerlid',['Waarom nu, en waarom is wat er al is niet genoeg?','Welk meetbaar resultaat kan de minister over drie jaar laten zien?','Wie gaat er in de praktijk op achteruit?']],
  ['burger','Burger met weinig tijd en veel stress',['Wat moet ik precies doen en wat gebeurt er als ik het vergeet?','Wat kost het mij, ook aan tijd en reizen?','Bij wie kan ik terecht als het niet lukt?']]
];
const ANTW = [['','nog niet bekeken'],['ja','kan ik beantwoorden'],['deels','deels'],['nee','nog niet']];
TOOLS.tegenspraak = {
  nr:21, titel:'Tegenspraak vooraf', kort:'Tegenspraak vooraf', stap:'Vraag 5',
  uitleg:'Beantwoord de lastige vragen van zes lezers voordat zij ze stellen. Wat je niet kunt beantwoorden, wordt je werklijst.',
  init(){ ensure('t.tegenspraak.a', {}); },
  view(){
    return `<div class="cols"><div class="stack">${ROLLEN.map(([id,naam,qs]) => `<section class="panel"><h2>${naam}</h2>${qs.map((q,i) => `<div class="item"><span class="lbl">${q}</span>${selectBare(`t.tegenspraak.a.${id}${i}.s`, ANTW, 'Stand voor: ' + q)}<textarea data-k="t.tegenspraak.a.${id}${i}.t" rows="2" placeholder="Je antwoord, of wat je nog moet uitzoeken" aria-label="Antwoord"></textarea></div>`).join('')}</section>`).join('')}</div>
      <div class="stack"><section class="panel"><h2>Zwakke plekken</h2><div id="out-weak" class="stack"></div>${exportButtons()}</section>
      <section class="panel">${fld('Je conceptvoorstel (gaat mee in de opdracht)','t.tegenspraak.tekst',{type:'textarea',rows:8})}<div class="btns"><button class="btn" data-act="fromDossier">Neem uit dossier</button></div></section></div></div>`;
  },
  weak(){ return ROLLEN.flatMap(([id,naam,qs]) => qs.map((q,i) => ({naam, q, ...(get(`t.tegenspraak.a.${id}${i}`) || {})}))); },
  update(){
    const all = this.weak(), open = all.filter(x => x.s === 'nee' || x.s === 'deels'), done = all.filter(x => x.s === 'ja').length, todo = all.filter(x => !x.s).length;
    $('#out-weak').innerHTML = `<div class="btns"><span class="tag good">${done} beantwoord</span><span class="tag bad">${open.length} zwak</span><span class="tag">${todo} nog niet bekeken</span></div>` + (open.length ? flags(open.map(x => [x.s === 'nee' ? 'bad' : 'warn', `<strong>${x.naam}:</strong> ${x.q}${x.t ? `<br><span class="help">${escL(x.t)}</span>` : ''}`])) : '<p class="empty">Zet per vraag je stand; zwakke plekken verschijnen hier.</p>');
  },
  report(){ const all = this.weak(); return [['h1','Tegenspraak vooraf: werklijst'], ['table', [['Lezer','Vraag','Stand','Notitie'], ...all.filter(x => x.s === 'nee' || x.s === 'deels').map(x => [x.naam, x.q, x.s === 'nee' ? 'nog niet' : 'deels', x.t || ''])]], ['h2','Beantwoord'], ['table', [['Lezer','Vraag','Antwoord'], ...all.filter(x => x.s === 'ja').map(x => [x.naam, x.q, x.t || ''])]]]; },
  actions:{ fromDossier(){ set('t.tegenspraak.tekst', blocksToText(formBlocks('werk'))); persist(); render(); toast('Overgenomen uit het dossier'); } },
  prompt(){
    return `Lees dit conceptvoorstel achtereenvolgens als: (a) FEZ-adviseur, (b) uitvoerder aan de balie, (c) toetser regeldruk, (d) wetgevingsjurist, (e) kritisch Kamerlid, (f) burger met weinig tijd en veel stress.
Per rol: de 3 lastigste vragen, de zwakste passage (citeer) en wat het oplost. Sluit af met de 5 punten die de meeste rollen raken, op volgorde van risico. Geef geen complimenten en herschrijf niets.

${get('t.tegenspraak.tekst') || '[plak het voorstel of klik op Neem uit dossier]'}`;
  }
};

/* ---------- 25. Adviezen verwerken ---------- */
const BESLUIT = [['','nog te besluiten'],['ja','overgenomen'],['deels','deels overgenomen'],['nee','niet overgenomen']];
const points = () => get('t.adviezen.list') || [];
function splitAdvice(text){
  const L = String(text || '').split('\n').map(x => x.trim()).filter(Boolean);
  if (L.filter(l => /^([-*•]|\d+[.)])\s/.test(l)).length >= 2){
    const out = []; L.forEach(l => { if (/^([-*•]|\d+[.)])\s/.test(l)) out.push(l.replace(/^([-*•]|\d+[.)])\s*/,'')); else if (out.length) out[out.length - 1] += ' ' + l; }); return out;
  }
  const paras = String(text || '').split(/\n\s*\n/).map(x => x.replace(/\s+/g,' ').trim()).filter(x => x.length > 15);
  return paras.length > 1 ? paras : sentences(text);
}
TOOLS.adviezen = {
  nr:25, titel:'Adviezen verwerken', kort:'Adviezen verwerken', stap:'Consulteren en toetsen',
  uitleg:'Plak een advies; de tool knipt het in punten. Per punt kies je wat je ermee doet. De reactietabel en de tekst voor de toelichting volgen vanzelf.',
  init(){ ensure('t.adviezen.list', []); },
  view(){
    return `<section class="panel"><h2>Voeg een advies toe</h2><div class="row">${fld('Van wie (organisatie of rol)','t.adviezen.bron',{ph:'Bijvoorbeeld: toetser regeldruk'})}</div>${fld('Tekst van het advies','t.adviezen.paste',{type:'textarea',rows:5,help:'Opsommingen en alinea\'s worden losse punten.'})}<div class="btns"><button class="btn primary" data-act="split">Knip in punten</button><button class="btn" data-act="addOne">Voeg leeg punt toe</button></div></section>
      <section class="panel" style="margin-top:16px"><h2>Reactietabel</h2><div id="out-sum"></div>
      <div class="scroll"><table><tr><th>Van</th><th style="width:30%">Adviespunt</th><th>Besluit</th><th>Reactie</th><th>Waar aangepast</th><th></th></tr>${points().map((p,i) => `<tr><td>${esc(p.van)}</td><td><textarea data-k="t.adviezen.list.${i}.punt" rows="3" aria-label="Adviespunt"></textarea></td><td>${selectBare(`t.adviezen.list.${i}.b`, BESLUIT, 'Besluit')}</td><td><textarea data-k="t.adviezen.list.${i}.reactie" rows="3" aria-label="Reactie"></textarea></td><td><textarea data-k="t.adviezen.list.${i}.waar" rows="3" aria-label="Waar aangepast" style="min-width:90px"></textarea></td><td><button class="btn small" data-act="del" data-i="${i}" aria-label="Verwijder punt">×</button></td></tr>`).join('')}</table></div>
      ${points().length ? '' : '<p class="empty">Nog geen punten.</p>'}
      ${exportButtons('<button class="btn" data-act="csv">Download CSV</button>')}</section>
      <section class="panel" style="margin-top:16px"><h2>Tekst voor de toelichting</h2><div id="out-text" class="stack"></div><div class="btns"><button class="btn" data-act="toDossier">Zet in dossier</button></div></section>`;
  },
  paragraph(){
    const p = points().filter(x => x.punt);
    const vans = [...new Set(p.map(x => x.van))];
    return vans.map(v => {
      const a = p.filter(x => x.van === v);
      const part = (k, intro) => { const s = a.filter(x => x.b === k); return s.length ? `${intro}\n${s.map(x => `- ${x.punt} ${x.reactie ? 'Reactie: ' + x.reactie : '[ONTBREEKT: reactie]'}`).join('\n')}` : ''; };
      return [`Advies van ${v}. Het advies telt ${a.length} punt(en).`, part('ja','Overgenomen:'), part('deels','Deels overgenomen:'), part('nee','Niet overgenomen:'), a.some(x => !x.b) ? `[ONTBREEKT: besluit over ${a.filter(x => !x.b).length} punt(en)]` : ''].filter(Boolean).join('\n');
    });
  },
  update(){
    const p = points(), n = k => p.filter(x => (x.b || '') === k).length, noWhy = p.filter(x => (x.b === 'nee' || x.b === 'deels') && !x.reactie).length;
    $('#out-sum').innerHTML = p.length ? `<div class="btns"><span class="tag good">${n('ja')} overgenomen</span><span class="tag warn">${n('deels')} deels</span><span class="tag bad">${n('nee')} niet</span><span class="tag">${n('')} te besluiten</span></div>` + (noWhy ? flags([['bad', `${noWhy} punt(en) niet of deels overgenomen zonder uitleg.`]]) : '') : '';
    $('#out-text').innerHTML = this.paragraph().map(t => `<p style="margin:0">${markMissing(t)}</p>`).join('') || '<p class="empty">Verschijnt zodra er punten zijn.</p>';
  },
  csv(){ return [['Van','Adviespunt','Besluit','Reactie','Waar aangepast'], ...points().map(p => [p.van, p.punt, (BESLUIT.find(b => b[0] === (p.b || '')) || [])[1], p.reactie || '', p.waar || ''])]; },
  report(){ return [['h1','Verwerking van adviezen'], ['table', this.csv()], ['h2','Tekst voor de toelichting'], ...this.paragraph().map(t => ['p', t])]; },
  actions:{
    split(){ const parts = splitAdvice(get('t.adviezen.paste')); if (!parts.length) return toast('Plak eerst de tekst van een advies.'); const van = (get('t.adviezen.bron') || '').trim() || 'onbekende afzender'; parts.forEach(punt => points().push({van, punt, b:'', reactie:'', waar:''})); set('t.adviezen.paste',''); persist(); render(); toast(parts.length + ' punten toegevoegd'); },
    addOne(){ points().push({van:(get('t.adviezen.bron') || '').trim() || 'onbekende afzender', punt:'', b:'', reactie:'', waar:''}); persist(); render(); },
    del(b){ const i = +b.dataset.i; armed('adv' + i, () => { points().splice(i, 1); persist(); render(); }); },
    toDossier(){ S.d.consultatie = TOOLS.adviezen.paragraph().join('\n\n'); persist(); toast('Staat in het dossier onder Advies en consultatie'); }
  },
  prompt(){
    return `Hieronder staan adviespunten op ons voorstel. Voorstel: ${S.d.voorkeur || '[vul in]'}

${points().filter(p => p.punt).map((p,i) => `${i + 1}. [${p.van}] ${p.punt}`).join('\n') || get('t.adviezen.paste') || '[plak de adviezen]'}

1. Groepeer punten die over hetzelfde gaan en noem de punten die elkaar tegenspreken.
2. Per punt: wat vraagt het precies, welk onderdeel van het voorstel raakt het, en wat zijn de argumenten voor en tegen overnemen.
3. Stel een neutrale conceptreactie voor, maar laat het besluit open.
Verlies geen enkel punt: tel ze en controleer dat het aantal klopt.`;
  }
};
