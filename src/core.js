'use strict';
/* ---------- basis ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- bronverwijzingen als link ----------
   Herkent [S1], [S1, p. 2; B3], [bron 2], webadressen, DOI's en Kamerstukken. Een doel is een webadres (tekst) of
   {i, p}: bron i uit de lijst van "Rapporten vergelijken", eventueel met bladzijde p. */
const lnk = (t, doel) => doel ? Object.assign(new String(t), {doel}) : t; /* gedraagt zich als tekst, maar is een link */
function webadres(v){
  let u = String(v ?? '').trim().replace(/^doi:\s*/i, '');
  if (/^10\.\d{4,9}\/\S+$/.test(u)) u = 'https://doi.org/' + u; else if (/^www\./i.test(u)) u = 'https://' + u;
  if (!/^https?:\/\/\S+$/i.test(u)) return '';
  try { return new URL(u).href.replace(/'/g, '%27'); } catch(e) { return ''; }
}
const bronNr = r => (String(r.titel || '').match(/^\[([SB]\d+)\]/) || [])[1];
/* Dossiers van de agent van vóór het veld url hebben het adres op de laatste regel van de tekst. */
const bronURL = r => webadres(r.url) || (bronNr(r) && !r.bestand ? webadres(String(r.tekst || '').trim().split('\n').pop()) : '');
const bronPad = (r, i) => r.pad || (r.bestand && FILES[r.bestand] ? BRONMAP + bestandsNaam(r, i) : '');
const heeftDoel = r => !!(r && (bronURL(r) || r.pad || r.bestand));
/* webadres van een doel, of '' als er alleen een bestand is */
function doelURL(doel){
  if (typeof doel === 'string') return webadres(doel);
  const r = reports()[doel.i], u = r ? bronURL(r) : '';
  return u && doel.p && !u.includes('#') && /\.pdf$/i.test(u.split('?')[0]) ? u + '#page=' + doel.p : u;
}
const VERWIJZING = /\[(?:(?:[SB]\d+|bron \d+)(?:, [^\];]+)?(?:; )?)+\]|https?:\/\/[^\s<>"'|\]]+|(?<![\w/.])(?:doi:\s*)?10\.\d{4,9}\/[^\s<>"'|\]]+|(?<![\d.,])\d{2}[ .]?\d{3}(?:[ -][IVX]+)?, nr\. ?\d+/gi;
/* tekst -> [[stuk tekst, doel of null], ...] */
function stukjes(s){
  if (s == null) return [];
  if (s.doel) return [[String(s), s.doel]];
  s = String(s);
  const uit = [], zet = (t, d) => { if (t) uit.push([t, d || null]); };
  const opNummer = deel => {
    const m = deel.match(/^(?:([SB]\d+)|bron (\d+))/i); if (!m) return null;
    const i = m[1] ? reports().findIndex(r => bronNr(r) === m[1].toUpperCase()) : +m[2] - 1;
    return heeftDoel(reports()[i]) ? {i, p:+(deel.match(/\bp\. ?(\d+)/) || [])[1] || 0} : null;
  };
  const delen = t => t.split(/(; |, (?=[SB]\d))/).forEach((d, n) => zet(d, n % 2 ? null : opNummer(d)));
  if (/^[SB]\d+(, [SB]\d+)*$/.test(s)){ delen(s); return uit; }
  let op = 0;
  for (const m of s.matchAll(VERWIJZING)){
    let t = m[0]; zet(s.slice(op, m.index)); op = m.index + t.length;
    if (t[0] === '['){ zet('['); delen(t.slice(1, -1)); zet(']'); continue; }
    const k = t.match(/^(\d{2})[ .]?(\d{3})(?:[ -]([IVX]+))?, nr\. ?(\d+)$/i);
    if (k){ zet(t, `https://zoek.officielebekendmakingen.nl/kst-${k[1]}${k[2]}-${k[3] ? k[3].toUpperCase() + '-' : ''}${k[4]}.html`); continue; }
    let rest = (t.match(/[.,;:!?]+$/) || [''])[0]; t = t.slice(0, t.length - rest.length);
    if (t.endsWith(')') && !t.includes('(')){ t = t.slice(0, -1); rest = ')' + rest; }
    zet(t, webadres(t)); zet(rest);
  }
  zet(s.slice(op));
  return uit;
}
function linkHTML(t, doel){
  if (!doel) return esc(t);
  const u = doelURL(doel);
  if (u) return `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
  return typeof doel === 'object' ? `<button type="button" class="linkknop" data-act="openBron" data-i="${doel.i}" data-p="${doel.p || ''}">${esc(t)}</button>` : esc(t);
}
const escL = s => stukjes(s).map(([t, d]) => linkHTML(t, d)).join('');
/* In een invulvak kan een link niet; daarom staan de verwijzingen er klikbaar onder. */
function toonBronnen(el){
  if (!(el.tagName === 'TEXTAREA' || el.type === 'text') || el.readOnly) return;
  let vak = el.nextElementSibling; if (vak && !vak.classList.contains('bronregel')) vak = null;
  const gezien = new Map();
  stukjes(el.dataset.k.endsWith('.url') ? lnk('open', webadres(el.value)) : el.value).forEach(([t, d]) => { if (d) gezien.set(t, d); });
  if (!gezien.size){ if (vak) vak.remove(); return; }
  if (!vak){ vak = document.createElement('span'); vak.className = 'help bronregel'; el.after(vak); }
  vak.innerHTML = 'Bron: ' + [...gezien].slice(0, 12).map(([t, d]) => linkHTML(t, d)).join(' · ');
}

const lines = s => String(s ?? '').split('\n').map(x => x.trim()).filter(Boolean);
const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const fmtDate = d => d.toLocaleDateString('nl-NL', {day:'numeric', month:'short', year:'numeric'});

const KEY = 'bkwerkbank.v1';
const TOOLS = {};            // id -> definitie
const ORDER = ['startscan','actoren','sessie','verslag','oefengesprek','rapporten','kennisscan','probleem','claimcheck','doelen','gedrag','opties','jurist','uitvoeringslessen','extra','bundelen','doenvermogen','regeldruk','bron','consistentie','tegenspraak','taal','monitor','consultatie','adviezen','coach','geheugen']; // op nummer, 1 t/m 27

const emptyState = () => ({v:1, voorbeeld:false, gemaakt:false, d:{}, t:{}});
let S = emptyState();

function get(path){ return path.split('.').reduce((o,k) => o == null ? undefined : o[k], S); }
function set(path, val){
  const ks = path.split('.'); let o = S;
  for (let i = 0; i < ks.length - 1; i++){
    if (o[ks[i]] == null || typeof o[ks[i]] !== 'object') o[ks[i]] = /^\d+$/.test(ks[i+1]) ? [] : {};
    o = o[ks[i]];
  }
  o[ks[ks.length - 1]] = val;
}
function ensure(path, def){ if (get(path) === undefined) set(path, def); return get(path); }

let saveTimer = null;
function persist(clean){
  S.dirty = !clean;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(schrijfLokaal, 250);
  if (!clean){ S.mapAchter = S.wordAchter = true; wijziging++; planAuto(); }
}
function schrijfLokaal(){ clearTimeout(saveTimer); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) { /* opslag niet beschikbaar */ } }
function restore(){
  try { const raw = localStorage.getItem(KEY); if (raw){ const o = JSON.parse(raw); if (o && o.v === 1) return o; } } catch(e) {}
  return null;
}

let toastTimer = null;
function toast(msg, ms = 3800){ const t = $('#toast'); t.textContent = msg; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.textContent = '', ms); }

/* Opmaak mee naar Word: zet HTML én platte tekst op het klembord, meteen in de klik. */
function wordHTML(blocks){
  const t = s => stukjes(s).map(([d, doel]) => { const u = doel && doelURL(doel); return u ? `<a href="${esc(u)}">${esc(d)}</a>` : esc(d); }).join('').replace(/\[ONTBREEKT[^\]]*\]/g, m => '<span style="background:#ffff00;mso-highlight:yellow">' + m + '</span>').replace(/\n/g, '<br>');
  const kleur = 'color:#32234E;font-family:Verdana';
  return '<html><body style="font-family:Verdana;font-size:9pt">' + blocks.map(([k, v, extra]) => {
    if (k === 'h1') return `<h1 style="${kleur};font-size:15pt">${t(v)}</h1>`;
    if (k === 'h2') return `<h2 style="${kleur};font-size:11.5pt;border-bottom:1.5pt solid #F1AD3E">${t(v)}</h2>`;
    if (k === 'q') return `<p style="${kleur}"><b>${t(v)}</b></p>`;
    if (k === 'note') return `<p style="color:#5B546B;font-size:7.5pt"><i>${t(v)}</i></p>`;
    if (k === 'link') return `<p><a href="${esc(extra)}">${t(v)}</a></p>`;
    if (k === 'ul') return '<ul>' + v.map(i => `<li>${t(i)}</li>`).join('') + '</ul>';
    if (k === 'table') return '<table style="border-collapse:collapse;width:100%;font-size:8pt">' + v.map((r, i) => '<tr>' + r.map(c => `<td style="border:1px solid #999;padding:3px 6px;vertical-align:top${i ? '' : ';background:#FEF0D0;font-weight:bold'}">${t(c ?? '')}</td>`).join('') + '</tr>').join('') + '</table><p></p>';
    return `<p>${t(v)}</p>`;
  }).join('') + '</body></html>';
}
function kopieerVoorWord(blocks){
  const html = wordHTML(blocks), tekst = blocksToText(blocks);
  let gelukt = false;
  const zet = e => { e.clipboardData.setData('text/html', html); e.clipboardData.setData('text/plain', tekst); e.preventDefault(); gelukt = true; };
  document.addEventListener('copy', zet);
  try { document.execCommand('copy'); } catch(e) {}
  document.removeEventListener('copy', zet);
  if (gelukt) toast('Gekopieerd. Plak in Word met Ctrl+V.', 6000); else copyText(tekst, 'Tekst gekopieerd (zonder opmaak)');
}

async function copyText(text, okMsg = 'Gekopieerd'){
  try { await navigator.clipboard.writeText(text); toast(okMsg); return; } catch(e) {}
  const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch(e) {}
  ta.remove(); toast(ok ? okMsg : 'Kopiëren lukt hier niet. Selecteer de tekst en kopieer zelf.');
}

/* ---------- bestanden ---------- */
let downloadsP = null, DL = null, MAP = null;
const DOSSIERMAPPEN = Object.create(null); /* dossier-id -> map van dat dossier */
const OUDERMAPPEN = Object.create(null); /* dossier-id -> map waar dat dossier in staat, als dat niet de vaste map is */
const viewerDownloads = () => { if (!(window.claude && window.claude.use)) return null; downloadsP = downloadsP || window.claude.use('downloads').then(d => DL = d).catch(() => null); return downloadsP; };
/* geeft true terug als het bestand is aangeboden */
async function saveFile(filename, data){
  const viewer = viewerDownloads();
  if (viewer){
    /* Staat de downloadfunctie klaar, dan gaat save() nog binnen de klik: dat kan de bevestigingsvraag schelen. */
    const dl = DL || await viewer;
    if (!dl){ toast('Opslaan als bestand kan in deze weergave niet. Gebruik Kopieer voor Word.'); return false; }
    try {
      const klus = dl.save({filename, data});
      toast('Bezig met opslaan. Komt er een vraag van Claude, bevestig die dan.', 60000);
      await klus; toast('Aangeboden als download: ' + filename); return true;
    } catch(e){
      toast(e && e.code === 'declined' ? 'Niet opgeslagen.' : e && e.code === 'rate_limited' ? 'Er staat al een vraag open. Even wachten en opnieuw proberen.' : 'Opslaan lukte niet. Gebruik Kopieer voor Word.');
      return false;
    }
  }
  const blob = data instanceof Blob ? data : new Blob([data], {type:'text/plain;charset=utf-8'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 600000); /* ruim: een download kan minutenlang in een controle hangen */
  return true;
}
const slug = () => (S.d.naam || 'dossier').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40) || 'dossier';

function toCSV(rows){
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[";\n]/.test(s) ? '"' + s.replace(/"/g,'""') + '"' : s; };
  return '﻿' + rows.map(r => r.map(cell).join(';')).join('\r\n');
}

/* ---------- rapportblokken: scherm, tekst en Word ---------- */
function blocksToText(blocks){
  return blocks.map(([k, v, extra]) => {
    if (k === 'q' || k === 'note') return v;
    if (k === 'link') return v + ': ' + extra;
    if (k === 'h1') return '# ' + v;
    if (k === 'h2') return '## ' + v;
    if (k === 'p') return v;
    if (k === 'ul') return v.map(x => '- ' + x).join('\n');
    if (k === 'table') return v.map((r,i) => '| ' + r.map(c => String(c ?? '').replace(/\n/g,' ').replace(/\|/g,'/')).join(' | ') + ' |' + (i === 0 ? '\n|' + r.map(() => ' --- ').join('|') + '|' : '')).join('\n');
    return '';
  }).join('\n\n');
}
const markMissing = s => escL(s).replace(/\[ONTBREEKT[^\]]*\]/g, m => '<span class="missing">' + m + '</span>').replace(/\n/g,'<br>');
function blocksToHTML(blocks){
  return blocks.map(([k, v, extra]) => {
    if (k === 'q') return '<p style="margin:0"><strong>' + esc(v) + '</strong></p>';
    if (k === 'note') return '<p class="help" style="margin:0">' + escL(v) + '</p>';
    if (k === 'link') return '<p style="margin:0"><a href="' + esc(extra) + '" target="_blank" rel="noopener">' + esc(v) + ' ↗</a></p>';
    if (k === 'h1') return '<h2>' + esc(v) + '</h2>';
    if (k === 'h2') return '<h3>' + esc(v) + '</h3>';
    if (k === 'p') return '<p style="margin:0">' + markMissing(v) + '</p>';
    if (k === 'ul') return '<ul>' + v.map(x => '<li>' + markMissing(x) + '</li>').join('') + '</ul>';
    if (k === 'table') return '<div class="scroll"><table><tr>' + v[0].map(c => '<th>' + esc(c) + '</th>').join('') + '</tr>' + v.slice(1).map(r => '<tr>' + r.map(c => '<td>' + markMissing(c) + '</td>').join('') + '</tr>').join('') + '</table></div>';
    return '';
  }).join('');
}

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++){ let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
/* vast: zelfde inhoud geeft dezelfde bytes, zodat te zien is of een Word-bestand echt veranderd is. */
function zipBytes(files, vast = false){
  const enc = new TextEncoder(), parts = [], central = []; let offset = 0;
  const u16 = n => [n & 255, (n >> 8) & 255], u32 = n => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  const now = vast ? new Date(1980, 0, 1) : new Date(), time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1), date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  for (const [name, content] of files){
    const nm = enc.encode(name), data = typeof content === 'string' ? enc.encode(content) : content, crc = crc32(data);
    const local = new Uint8Array([...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(time), ...u16(date), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nm.length), ...u16(0)]);
    parts.push(local, nm, data);
    central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(time), ...u16(date), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nm.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), nm);
    offset += local.length + nm.length + data.length;
  }
  const cSize = central.reduce((s,a) => s + a.length, 0);
  const end = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cSize), ...u32(offset), ...u16(0)]);
  const all = [...parts, ...central, end], out = new Uint8Array(all.reduce((s,a) => s + a.length, 0)); let at = 0;
  for (const piece of all){ out.set(piece, at); at += piece.length; }
  return out;
}
const makeDocx = blocks => new Blob([docxBytes(blocks)], {type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
/* map: hoe je vanaf dit document bij de dossiermap komt ('' of '../'). Zonder map geen links naar eigen bestanden: die zouden niet werken. */
function docxBytes(blocks, map, metPad = true){
  const x = s => String(s ?? '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const piece = (t, b) => { const gap = t.startsWith('[ONTBREEKT'); return '<w:r>' + (b || gap ? '<w:rPr>' + (b ? '<w:b/>' : '') + (gap ? '<w:highlight w:val="yellow"/>' : '') + '</w:rPr>' : '') + '<w:t xml:space="preserve">' + x(t) + '</w:t></w:r>'; };
  const tekst = (t, b) => t.split('\n').map((l,i) => (i ? '<w:r><w:br/></w:r>' : '') + l.split(/(\[ONTBREEKT[^\]]*\])/).filter(Boolean).map(s => piece(s, b)).join('')).join('');
  const links = [];
  const adres = doel => {
    const u = doelURL(doel); if (u || typeof doel === 'string' || map === undefined) return u;
    const r = reports()[doel.i], pad = r && (metPad || !r.pad) ? bronPad(r, doel.i) : '';
    return pad ? map + pad.split('/').map(encodeURIComponent).join('/') : '';
  };
  const hyper = (t, u, b) => { links.push(u); return '<w:hyperlink r:id="rIdL' + links.length + '"><w:r><w:rPr>' + (b ? '<w:b/>' : '') + '<w:color w:val="1F6698"/><w:u w:val="single"/></w:rPr><w:t xml:space="preserve">' + x(t) + '</w:t></w:r></w:hyperlink>'; };
  /* eerst links, dan gele gaten; een gat waar een link in staat blijft gewoon leesbaar */
  const run = (t, b) => stukjes(t).reduce((uit, [s, doel]) => { const u = doel && adres(doel), v = uit[uit.length - 1]; if (u) uit.push([s, u]); else if (v && !v[1]) v[0] += s; else uit.push([s, '']); return uit; }, []).map(([s, u]) => u ? hyper(s, u, b) : tekst(s, b)).join('');
  const p = (t, style, b) => '<w:p>' + (style ? '<w:pPr><w:pStyle w:val="' + style + '"/></w:pPr>' : '') + run(t, b) + '</w:p>';
  const border = ['top','left','bottom','right','insideH','insideV'].map(s => '<w:' + s + ' w:val="single" w:sz="4" w:color="999999"/>').join('');
  const body = blocks.map(([k, v, widths]) => {
    if (k === 'q') return p(v, 'Vraag');
    if (k === 'note') return p(v, 'Noot');
    if (k === 'link')return '<w:p>' + hyper(v, widths) + '</w:p>';
    if (k === 'h1') return p(v, 'Heading1');
    if (k === 'h2') return p(v, 'Heading2');
    if (k === 'p') return p(v);
    if (k === 'ul') return v.map(i => p('• ' + i, 'Lijst')).join('');
    if (k === 'table'){
      const w = v[0].map((c,j) => widths ? Math.round(9600 * widths[j] / 100) : Math.floor(9600 / v[0].length));
      return '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>' + border + '</w:tblBorders></w:tblPr><w:tblGrid>' + w.map(n => '<w:gridCol w:w="' + n + '"/>').join('') + '</w:tblGrid>' +
        v.map((r,i) => '<w:tr>' + r.map((c,j) => '<w:tc><w:tcPr><w:tcW w:w="' + w[j] + '" w:type="dxa"/>' + (i === 0 ? '<w:shd w:val="clear" w:color="auto" w:fill="FEF0D0"/>' : '') + '</w:tcPr>' + p(c, 'Cel', i === 0) + '</w:tc>').join('') + '</w:tr>').join('') + '</w:tbl>' + p('');
    }
    return '';
  }).join('');
  const ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  const st = (id, name, size, extra = '', after = 120, rpr = '') => '<w:style w:type="paragraph" w:styleId="' + id + '"><w:name w:val="' + name + '"/>' + (id !== 'Normal' ? '<w:basedOn w:val="Normal"/>' : '') + '<w:pPr>' + (extra.match(VOORAAN) || []).join('') + '<w:spacing w:after="' + after + '"/>' + extra.replace(VOORAAN, '') + '</w:pPr><w:rPr>' + (id === 'Normal' ? '<w:rFonts w:ascii="Verdana" w:hAnsi="Verdana" w:cs="Verdana"/>' : '') + rpr + '<w:sz w:val="' + size + '"/></w:rPr></w:style>';
  const BLAUW = '<w:b/><w:color w:val="32234E"/>';
  const VOORAAN = /<w:keepNext\/>|<w:pBdr>.*?<\/w:pBdr>/g;
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  return zipBytes([
    ['[Content_Types].xml', head + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
    ['_rels/.rels', head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels', head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' + links.map((u,i) => '<Relationship Id="rIdL' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="' + x(u) + '" TargetMode="External"/>').join('') + '</Relationships>'],
    ['word/styles.xml', head + '<w:styles ' + ns + '>' + st('Normal','Normal',18) + st('Heading1','heading 1',30,'<w:outlineLvl w:val="0"/>',200,BLAUW) + st('Heading2','heading 2',23,'<w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="12" w:space="2" w:color="F1AD3E"/></w:pBdr><w:outlineLvl w:val="1"/>',120,BLAUW) + st('Vraag','Vraag',18,'<w:keepNext/>',40,BLAUW) + st('Noot','Noot',15,'',120,'<w:i/><w:color w:val="5B546B"/>') + st('Lijst','Lijst',18,'<w:ind w:left="360" w:hanging="200"/>',60) + st('Cel','Cel',16,'',0) + '</w:styles>'],
    ['word/document.xml', head + '<w:document ' + ns + ' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>' + body + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>']
  ], true);
}

/* ---------- formulierbouwstenen ---------- */
let uid = 0;
function fld(label, path, o = {}){
  const id = 'f' + (++uid);
  let c;
  if (o.type === 'textarea') c = `<textarea id="${id}" data-k="${path}" rows="${o.rows || 3}" placeholder="${esc(o.ph || '')}"></textarea>`;
  else if (o.type === 'select') c = `<select id="${id}" data-k="${path}">${o.options.map(v => { const [val, txt] = Array.isArray(v) ? v : [v, v]; return `<option value="${esc(val)}">${esc(txt)}</option>`; }).join('')}</select>`;
  else c = `<input id="${id}" data-k="${path}" type="${o.type || 'text'}" placeholder="${esc(o.ph || '')}">`;
  return `<div class="field"><label for="${id}">${esc(label)}</label>${o.help ? `<span class="help">${o.help}</span>` : ''}${c}</div>`;
}
function selectBare(path, options, label){
  return `<select data-k="${path}" aria-label="${esc(label)}">${options.map(v => { const [val, txt] = Array.isArray(v) ? v : [v, v]; return `<option value="${esc(val)}">${esc(txt)}</option>`; }).join('')}</select>`;
}
function hydrate(root){
  $$('[data-k]', root).forEach(el => {
    const v = get(el.dataset.k);
    if (el.type === 'radio') el.checked = v === el.value;
    else if (el.type === 'checkbox') el.checked = !!v;
    else if (el.tagName === 'SELECT'){ if (v !== undefined) el.value = v; else set(el.dataset.k, el.value); }
    else el.value = v ?? '';
    toonBronnen(el);
  });
  $$('[data-arr]', root).forEach(el => { el.checked = (get(el.dataset.arr) || []).includes(el.value); });
}
const checks = (path, values) => `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px">${values.map(v => `<label style="display:flex;gap:6px;align-items:flex-start;min-width:0"><input type="checkbox" data-arr="${path}" value="${esc(v)}"> <span style="min-width:0;overflow-wrap:anywhere">${esc(v)}</span></label>`).join('')}</div>`;
const flags = list => list.length ? '<ul class="flags">' + list.map(([cls, html]) => `<li class="${cls}">${html}</li>`).join('') + '</ul>' : '';
const doelMap = () => DOSSIERMAPPEN[S.id] || OUDERMAPPEN[S.id] || MAP;
const inMap = () => canPickFolder() && !!doelMap();
const exportButtons = (extra = '') => `<div class="btns"><button class="btn primary" data-act="docx">${inMap() ? 'Bewaar Word in je map' : 'Download Word'}</button><button class="btn" data-act="copyWord">Kopieer voor Word</button>${extra}</div>
  <span class="help">${inMap() ? 'Komt direct in de map van dit dossier.' : canPickFolder() ? 'Duurt downloaden lang? <button class="linkknop" data-act="kiesDossierMap">Kies waar dit dossier komt</button>, dan gaat Word er direct in.' : 'Duurt downloaden lang? Kopieer voor Word werkt meteen: plak met Ctrl+V in een leeg document.'}</span>
  <div class="bewaard" aria-live="polite"></div>`;

/* ---------- AI-opdracht ---------- */
const aiPanel = id => `<section class="ai-box">
  <h2>Opdracht voor je AI-tool</h2>
  <span class="help">De opdracht vult zich met wat je hierboven invult. Kopieer hem naar een goedgekeurde tool, bijvoorbeeld vlam-chat, en plak het antwoord eronder terug.</span>
  <textarea id="prompt-out" readonly aria-label="Opdracht voor de AI-tool"></textarea>
  <div id="pii"></div>
  <div class="btns"><button class="btn ai" data-act="copyPrompt">Kopieer opdracht</button></div>
  <div class="field"><label for="ai-answer">Antwoord van de AI-tool</label><textarea id="ai-answer" data-k="t.${id}.antwoord" rows="4" placeholder="Plak hier het antwoord. Het wordt bij je dossier bewaard."></textarea></div>
  <div class="md" id="ai-render"></div>
</section>`;
function sensitive(text){
  const out = [];
  const n = (re, label) => { const m = text.match(re); if (m) out.push(`${m.length}× ${label}`); };
  n(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi, 'e-mailadres');
  n(/(?<!\d|\d[.,])(?:\+31[ -]?|0)[1-9](?:[ -]?\d){8}(?!\d|[.,]\d)/g, 'telefoonnummer');
  n(/(?<![\d€]|\d[.,])\d{9}(?!\d|[.,]\d)/g, 'getal van 9 cijfers (mogelijk BSN)');
  n(/\b(vertrouwelijk|gerubriceerd|staatsgeheim)\w*/gi, 'woord dat op vertrouwelijkheid wijst');
  return out;
}
function mdLite(src){
  const L = String(src || '').split('\n'); let html = '', i = 0;
  const inl = s => escL(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  while (i < L.length){
    const l = L[i];
    if (/^\s*\|.*\|\s*$/.test(l)){
      const rows = [];
      while (i < L.length && /^\s*\|.*\|\s*$/.test(L[i])){ if (!/^\s*\|[\s:|-]+\|\s*$/.test(L[i])) rows.push(L[i].trim().slice(1,-1).split('|').map(c => c.trim())); i++; }
      if (rows.length) html += '<table>' + rows.map((r,j) => '<tr>' + r.map(c => j ? `<td>${inl(c)}</td>` : `<th>${inl(c)}</th>`).join('') + '</tr>').join('') + '</table>';
      continue;
    }
    if (/^#{1,6}\s/.test(l)) html += `<h3>${inl(l.replace(/^#+\s/,''))}</h3>`;
    else if (/^\s*([-*•]|\d+[.)])\s/.test(l)) html += `<div style="padding-left:1.2em;text-indent:-1em">${/^\s*\d/.test(l) ? inl(l.trim()) : '• ' + inl(l.replace(/^\s*[-*•]\s/,''))}</div>`;
    else if (l.trim()) html += `<p style="margin:6px 0">${inl(l)}</p>`;
    i++;
  }
  return html;
}

/* ---------- kompas (startscherm) ---------- */
/* eigen, eenvoudige pictogrammen (middelpunt 0,0) */
const ICON = {
  zoek:'<circle cx="-4" cy="-4" r="11" fill="#fff" stroke="#32234E" stroke-width="4.5"/><path d="M5 5L17 17" stroke="#32234E" stroke-width="6" stroke-linecap="round"/>',
  vlag:'<path d="M-11 18V-18" stroke="#32234E" stroke-width="4.5" stroke-linecap="round"/><path d="M-8 -18H17L10 -9L17 0H-8Z" fill="#F1AD3E"/>',
  splits:'<path d="M0 18V3L-13 -10M0 3L13 -10M0 3V-15" fill="none" stroke="#32234E" stroke-width="4.5" stroke-linecap="round"/><circle cx="-13" cy="-11" r="5.5" fill="#F1AD3E"/><circle cx="0" cy="-17" r="5.5" fill="#fff"/><circle cx="13" cy="-11" r="5.5" fill="#2373AC"/>',
  golf:'<circle r="5" fill="#32234E"/><circle r="12" fill="none" stroke="#fff" stroke-width="3.5"/><circle r="20" fill="none" stroke="#32234E" stroke-width="3.5"/>',
  vink:'<circle r="19" fill="#fff"/><path d="M-9 1L-3 8L10 -7" fill="none" stroke="#32234E" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  mensen:'<g fill="#32234E"><circle cx="0" cy="-11" r="8"/><path d="M-12 18v-4a12 12 0 0 1 24 0v4z"/></g><g fill="#fff"><circle cx="-18" cy="-4" r="6"/><path d="M-27 18v-3a9 9 0 0 1 13-8v11z"/><circle cx="18" cy="-4" r="6"/><path d="M27 18v-3a9 9 0 0 0-13-8v11z"/></g>'
};
const NODES = [
  {nr:'1', sec:'1', x:0, y:296, w:300, title:['Wat is het probleem?'], link:'v1', icon:'zoek', tools:['probleem','claimcheck']},
  {nr:'2', sec:'2', x:20, y:112, w:300, title:['Wat is het beoogde doel?'], link:'v2', icon:'vlag', tools:['doelen','gedrag'], extra:[['#probleem/doel','Doelenboom invullen']]},
  {nr:'3', sec:'3', x:350, y:8, w:300, title:['Wat zijn opties om het','doel te realiseren?'], link:'v3', icon:'splits', tools:['opties','jurist','uitvoeringslessen']},
  {nr:'4', sec:'4', x:680, y:112, w:300, title:['Wat zijn de gevolgen','van deze opties?'], link:'v4', icon:'golf', tools:['extra','bundelen','doenvermogen','regeldruk']},
  {nr:'5', sec:'5', x:700, y:340, w:300, title:['Wat is de voorkeursoptie?'], link:'v5', icon:'vink', tools:['bron','consistentie','tegenspraak','taal','monitor']}
];
function chip(x, y, w, href, num, label){
  return `<a href="${href}" class="k-chip" aria-label="${esc(label)}"><rect x="${x}" y="${y}" width="${w}" height="28" rx="2"/>${num ? `<text class="k-num" x="${x + 17}" y="${y + 19}" text-anchor="middle">${num}</text>` : ''}<text x="${x + (num ? 34 : 12)}" y="${y + 19}">${esc(label)}</text></a>`;
}
/* chips van een groep uit het menu, onder elkaar */
const chipRij = (x, y, ids) => ids.map((id, i) => chip(x, y + i * 33, 216, '#' + id, TOOLS[id].nr, TOOLS[id].kort)).join('');
const kcLink = (key, x, y, anchor = 'start') => `<a href="${L[key][1]}" target="_blank" rel="noopener" class="k-ext" aria-label="${esc(L[key][0])}: uitleg op kcbr.nl"><text x="${x}" y="${y}" text-anchor="${anchor}">Uitleg op kcbr.nl ↗</text></a>`;
/* vraagbalk: oranje nummerblok, aubergine balk, wit onderstreept met een oranje punt */
function vraagBalk(x, y, w, href, blok, title, label, goal){
  const ty = title.length > 1 ? y + 21 : y + 29;
  return `<a href="${href}" class="k-label${goal ? ' k-goal' : ''}" aria-label="${esc(label)}"><rect class="k-blok" x="${x}" y="${y}" width="46" height="48"/><rect class="k-balk" x="${x + 46}" y="${y}" width="${w - 46}" height="48"/>${blok}${title.map((t, i) => `<text class="k-q" x="${x + 60}" y="${ty + i * 18}">${t}</text>`).join('')}<path class="k-punt" d="M${x + w - 22} ${y + 17}l7 7l-7 7"/></a>`;
}
const blokTekst = (x, y, t) => `<text class="k-nr" x="${x + 23}" y="${y + 31}" text-anchor="middle">${t}</text>`;
const blokIcoon = (x, y, name, s) => `<g transform="translate(${x + 23} ${y + 24}) scale(${s})">${ICON[name]}</g>`;
function kompasSVG(){
  const spokes = NODES.map(n => `<path d="M500 310L${n.x + 40} ${n.y + 92}"/>`).join('');
  const nodes = NODES.map(n => {
    const items = n.tools.map(id => ['#' + id, TOOLS[id].nr, TOOLS[id].kort]).concat((n.extra || []).map(([h, l]) => [h, '', l]));
    const low = n.y + 56 + Math.max(items.length * 33, 74);
    return `<g>${vraagBalk(n.x, n.y, n.w, '#formulier/' + n.sec, blokTekst(n.x, n.y, n.nr), n.title, `Vraag ${n.nr}: ${n.title.join(' ')} Naar dit onderdeel van het formulier`)}
      <circle class="k-rond" cx="${n.x + 40}" cy="${n.y + 92}" r="36"/><g transform="translate(${n.x + 40} ${n.y + 92})" aria-hidden="true">${ICON[n.icon]}</g>
      ${items.map((it, i) => chip(n.x + 84, n.y + 56 + i * 33, n.w - 84, it[0], it[1], it[2])).join('')}
      ${kcLink(n.link, n.x + 84, low + 12)}</g>`;
  }).join('');
  return `<svg class="kompas" viewBox="-8 0 1016 806" role="group" aria-label="Het Beleidskompas: kies een vraag of een hulpmiddel">
  <rect x="-8" width="1016" height="806" fill="#FEF0D0"/><ellipse cx="500" cy="880" rx="800" ry="840" fill="#fff"/>
  <g class="k-spokes" aria-hidden="true">${spokes}</g>
  <g>${vraagBalk(345, 206, 310, '#formulier/b', blokIcoon(345, 206, 'mensen', .62), ['Wie zijn belanghebbenden','en waarom?'], 'Wie zijn belanghebbenden en waarom? Naar dit onderdeel van het formulier')}
    <circle cx="500" cy="308" r="44" fill="#F1AD3E"/><g transform="translate(500 306) scale(1.25)" aria-hidden="true">${ICON.mensen}</g>
    ${chipRij(392, 362, ['actoren','sessie','verslag','oefengesprek'])}
    ${kcLink('bel', 500, 507, 'middle')}
    <a href="${L.kennis[1]}" target="_blank" rel="noopener" class="k-label" aria-label="Hoe weet je dit? Uitleg op kcbr.nl"><rect class="k-balk" x="392" y="524" width="216" height="34"/><text class="k-q" x="500" y="546" text-anchor="middle">Hoe weet je dit? ↗</text></a>
    ${chipRij(392, 564, ['rapporten','kennisscan'])}
  </g>${nodes}
  <g>${vraagBalk(0, 500, 300, '#coach', blokIcoon(0, 500, 'zoek', .8), ['Door het hele traject'], 'Door het hele traject: kompascoach en dossiergeheugen')}
    ${chipRij(84, 556, ['coach','geheugen'])}</g>
  <g>${vraagBalk(0, 660, 300, '#startscan', `<path class="k-start" transform="translate(23 684)" d="M-7 -10L10 0L-7 10Z"/>`, ['Starten'], 'Starten: de startscan')}
    ${chipRij(84, 716, ['startscan'])}</g>
  <g>${vraagBalk(345, 660, 310, '#formulier', blokIcoon(345, 660, 'vink', .72), ['Beleidskompasformulier'], 'Het Beleidskompasformulier invullen', true)}
    ${chip(392, 716, 216, '#formulier', '', 'Vul het formulier in')}
    ${kcLink('formats', 500, 762, 'middle')}</g>
  <g>${vraagBalk(700, 660, 300, '#consultatie', blokIcoon(700, 660, 'mensen', .62), ['Consulteren en toetsen'], 'Consulteren en toetsen: consultatie en adviezen verwerken')}
    ${chipRij(784, 716, ['consultatie','adviezen'])}
    ${kcLink('toetsers', 784, 795)}</g>
  </svg>`;
}
function renderKompas(){
  const fresh = Object.values(get('t.startscan.q') || {}).every(v => v === 'onbekend');
  return `<style>
  .kompas{width:100%;height:auto;display:block}
  .kompas text{font:13px var(--body);fill:var(--ink)}
  .k-spokes path{stroke:#F1AD3E;stroke-width:4.5;stroke-linecap:round;stroke-dasharray:.1 11;fill:none}
  .k-rond{fill:#7EBED4}
  .k-blok{fill:#F1AD3E} .k-balk{fill:#32234E}
  .kompas .k-q{font:15px var(--body);fill:#fff;text-decoration:underline}
  .kompas .k-nr{font:700 17px var(--body);fill:#32234E}
  .k-punt{fill:none;stroke:#F1AD3E;stroke-width:4}
  .k-start{fill:#32234E}
  .k-label:hover .k-balk,.k-label:focus .k-balk{fill:#4a3670}
  .k-goal .k-balk{stroke:#F1AD3E;stroke-width:4} .kompas .k-goal .k-q{font-weight:700}
  .k-chip rect{fill:#fff;stroke:#2373AC;stroke-width:1.3}
  .k-chip:hover rect,.k-chip:focus rect{fill:#32234E;stroke:#32234E} .kompas .k-chip:hover text,.kompas .k-chip:focus text{fill:#fff}
  .kompas .k-num{font-weight:700;fill:#32234E}
  .kompas .k-ext text{font-size:12px;fill:#1f6698;text-decoration:underline}
  .toollist{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
  .toolcard{display:block;text-decoration:none;color:var(--ink);border:1px solid var(--line);border-top:5px solid var(--orange);padding:12px}
  .toolcard:hover{background:var(--accent-soft)} .toolcard strong{color:var(--accent);text-decoration:underline}
  .toolcard span{display:block;color:var(--muted);font-size:.8rem}
  .kompasklein{display:none;flex-direction:column;gap:8px}
  .kompasklein a{text-decoration:none;display:flex}
  .kompasklein .stap{flex:1} .kompasklein .staptekst{flex:1}
  @media (max-width:700px){.kompaswrap{display:none}.kompasklein{display:flex}}
  </style>
  <div class="toolhead"><h1>Waar zit je in het Beleidskompas?</h1><p>Klik op een vraag om die in het formulier te beantwoorden, op een hulpmiddel om eraan te werken, of op ‘Uitleg’ voor kcbr.nl.</p>
  <div class="btns">${fresh ? '<a class="btn primary" href="#startscan">Volgende stap: de startscan</a>' : ''}<a class="btn${fresh ? '' : ' primary'}" href="#formulier">Naar het Beleidskompasformulier</a><a class="btn" href="#opslaan">Sla op als Word-mappen</a></div>${dossierMapRegel()}</div>
  <div class="kompaswrap">${kompasSVG()}</div>
  <div class="kompasklein">${MENU.filter(g => /^[1-5]$|mensen/.test(g.nr)).map(g => `<a href="#formulier/${g.nr === 'mensen' ? 'b' : g.nr}">${stapLabel(g)}</a>`).join('')}</div>
  <h2 style="margin:22px 0 10px">Alle ${ORDER.length} hulpmiddelen</h2>
  <div class="toollist">${ORDER.map(id => `<a class="toolcard" href="#${id}"><span>${esc(TOOLS[id].stap)}</span><strong>${TOOLS[id].nr}. ${esc(TOOLS[id].titel)}</strong><span>${esc(TOOLS[id].uitleg)}</span></a>`).join('')}</div>
  <p class="help" style="margin:12px 0 0">De nummers komen uit de analyse “AI in het Beleidskompas” van 10 december 2026. Daarin staan ook nr. 28 (het formulier achteraf door AI laten invullen) en nr. 29 (AI cijfers laten bedenken). Die zijn afgeraden en daarom geen hulpmiddel.</p>`;
}

/* ---------- router ---------- */
let current = {id:'kompas'};
const PORTAAL = ['start','nieuw','openen','feedback'];
function go(hash, push = true){
  const [id, sub] = String(hash || '').replace(/^#/,'').split('/');
  const name = PORTAAL.includes(id) ? id : S.gemaakt && (TOOLS[id] || ['kompas','dossier','opslaan'].includes(id)) ? id : 'start';
  current = {id:name, sub};
  fbTel('pag', name);
  if (push){ try { history.replaceState(null, '', '#' + name); } catch(e) {} }
  render(); window.scrollTo(0, 0);
  const doel = name === 'formulier' && sub && document.getElementById('sec-' + sub);
  if (doel) doel.scrollIntoView();
}
const toonNaam = () => { $('#dossiernaam').textContent = S.d.naam || 'zonder naam'; };
function render(){
  const main = $('#main'), def = TOOLS[current.id];
  uid = 0;
  if (current.id === 'kompas') main.innerHTML = renderKompas();
  else if (current.id === 'dossier') main.innerHTML = renderDossier();
  else if (current.id === 'nieuw') main.innerHTML = renderNieuw();
  else if (current.id === 'start') main.innerHTML = renderStart();
  else if (current.id === 'openen') main.innerHTML = renderOpenen();
  else if (current.id === 'opslaan') main.innerHTML = renderOpslaan();
  else if (current.id === 'feedback') main.innerHTML = renderFeedback();
  else {
    if (!get('t.' + current.id)) set('t.' + current.id, {});
    def.init && def.init();
    main.innerHTML = `<div class="toolhead"><div>${huidigeGroep() ? stapLabel(huidigeGroep()) : `<span class="tag">${esc(def.stap)}</span>`}</div><h1>${def.nr ? def.nr + '. ' : ''}${esc(def.titel)}</h1><p>${esc(def.uitleg)}</p>${toolLinks(current.id)}</div>${def.view(current.sub)}${aiPanel(current.id)}`;
  }
  main.insertAdjacentHTML('beforeend', fbStrook(current.id));
  hydrate(main);
  update();
  toonNaam();
  const portaal = PORTAAL.includes(current.id);
  $('#dossiertitel').hidden = $('#strip').hidden = portaal;
  $('#layout').classList.toggle('solo', portaal);
  if (!portaal) renderMenu();
  if (current.id === 'openen') toonMap();
  renderCrumbs(); toonStand();
  $('#notice').innerHTML = S.voorbeeld && !portaal ? `<div class="notice"><span><strong>Je kijkt naar een verzonnen voorbeelddossier</strong> over batterijen in het restafval. Cijfers en adviezen zijn niet echt.</span><button class="btn primary" data-act="newDossier">Begin mijn eigen dossier</button></div>` : '';
}
function update(){
  const def = TOOLS[current.id];
  if (current.id === 'dossier') return;
  if (!def) return;
  def.update && def.update();
  toonVersies();
  const out = $('#prompt-out');
  if (out){
    out.value = def.prompt();
    const s = sensitive(out.value);
    $('#pii').innerHTML = s.length ? flags([['bad', `<strong>Controleer vóór je kopieert:</strong> ${s.map(esc).join(', ')}.`]]) : '';
    $('#ai-render').innerHTML = mdLite(get('t.' + current.id + '.antwoord'));
  }
}

/* ---------- dossier ---------- */
const DOSSIER = [
  ['Start', [['team','Directie of team'],['aanleidingType','Soort aanleiding'],['aanleiding','Aanleiding'],['weten','Wat we al weten']]],
  ['Belanghebbenden', [['belanghebbenden','Belanghebbenden'],['kennisdragers','Wie heeft kennis en ervaring'],['betrekken','Zo gaan we hen betrekken'],['betrokken','Zo zijn zij tot nu toe betrokken']]],
  ['1. Probleem', [['probleem','Centraal probleem'],['oorzaken','Oorzaken (één per regel)'],['gevolgenProbleem','Gevolgen van het probleem (één per regel)'],['omvang','Omvang, met bron'],['huidigBeleid','Huidig beleid en evaluatie'],['nuloptie','Wat gebeurt er als de overheid niets doet'],['publiekBelang','Publiek belang en reden voor ingrijpen']]],
  ['2. Doel', [['doelStrategisch','Strategisch doel'],['doelSpecifiek','Specifieke, meetbare doelen (één per regel)'],['sdg','SDG’s en brede welvaart'],['randvoorwaarden','Randvoorwaarden en criteria'],['doelgroepen','Van wie willen we ander gedrag'],['doelgedrag','Gewenst gedrag per doelgroep'],['huidigGedrag','Huidig of verwacht gedrag'],['gedragsfactoren','Gedragsbepalende factoren']]],
  ['3. Opties', [['aangrijpingspunten','Aangrijpingspunten'],['opties','Kansrijke beleidsopties'],['beleidstheorie','Beleidstheorie per optie'],['gedragStimuleren','Hoe de opties het gedrag stimuleren']]],
  ['4. Gevolgen', [['gevolgen','Gevolgen voor mens, maatschappij en milieu'],['eisen','Verplichte eisen en toetsen'],['toetsuitkomsten','Uitkomsten van de toetsen'],['analysemethode','Analysemethode om aannames te toetsen']]],
  ['5. Voorkeur', [['voorkeur','Voorkeursoptie'],['instrumenten','Beleidsinstrumenten'],['doeltreffendheid','Nagestreefde doeltreffendheid'],['doelmatigheid','Nagestreefde doelmatigheid'],['finRijk','Financiële gevolgen voor het Rijk'],['finSectoren','Financiële gevolgen voor maatschappelijke sectoren'],['uitvoering','Uitvoering'],['doenvermogen','Doenvermogen van de doelgroep'],['regeldruk','Regeldruk'],['toezicht','Toezicht en handhaving'],['maatschappelijk','Brede maatschappelijke impact'],['risicos','Risico\'s en onzekerheden'],['evaluatie','Monitoring en evaluatie']]],
  ['Consultatie en recht', [['consultatie','Advies en consultatie'],['hogerRecht','Verhouding tot hoger recht'],['nationaal','Verhouding tot nationale regelgeving'],['inwerking','Overgangsrecht en inwerkingtreding']]]
];
const DLABEL = Object.fromEntries(DOSSIER.flatMap(g => g[1]));
function renderDossier(){
  return `<div class="toolhead"><h1>Dossier</h1><p>Dit is de ene bron voor alle hulpmiddelen. Hulpmiddel 19 maakt hier consultatietekst, nota en toelichting van.</p></div>
  <div class="stack"><section class="panel">${fld('Naam van het dossier', 'd.naam')}</section>${DOSSIER.map(([g, f]) => `<section class="panel"><h2>${g}</h2>${f.map(([k,l]) => `<div id="d-${k}">${fld(l, 'd.' + k, {type:'textarea', rows:2})}</div>`).join('')}</section>`).join('')}</div>`;
}

/* ---------- acties ---------- */
const ACTIONS = {
  newDossier(){ go('#nieuw'); },
  copyPrompt(){ copyText($('#prompt-out').value, 'Opdracht gekopieerd'); },
  copyWord(){ kopieerVoorWord(toolDoc(current.id)); },
  openBron(b){ openBron(+b.dataset.i, b.dataset.p); },
  csv(){ saveFile(`${slug()}-${current.id}.csv`, toCSV(TOOLS[current.id].csv())); }
};
/* twee keer klikken bij wissen: dialogen werken niet in elke weergave */
let armedKey = null, armedTimer = null;
function armed(key, fn){
  if (armedKey === key || (S.voorbeeld && !S.edited)){ armedKey = null; fn(); return; }
  armedKey = key; toast('Klik nog een keer om te bevestigen. Sla je dossier eerst op als je het wilt bewaren.');
  clearTimeout(armedTimer); armedTimer = setTimeout(() => armedKey = null, 4000);
}

function boot(){
  const saved = restore();
  S = saved && !(saved.voorbeeld && !saved.edited) ? saved : emptyState();
  if (S === saved && S.gemaakt === undefined) S.gemaakt = !!(Object.keys(S.d).length || Object.keys(S.t).length);
  if (S.gemaakt) S.id = S.id || newId();
  viewerDownloads();
  /* Sommige werkplekken blokkeren de opslag in de browser. Zeg dat meteen, anders lijkt werk bewaard dat weg is. */
  let opslag = false; try { localStorage.setItem(KEY + ':test', '1'); localStorage.removeItem(KEY + ':test'); opslag = true; } catch(e) {}
  if (!opslag) setTimeout(() => toast('Deze browser bewaart hier niets. Bewaar je werk in een map of als werkbestand, anders is het weg als je de pagina sluit.', 20000), 500);
  const li = keys => keys.map(k => '<li>' + ext(k) + '</li>').join('');
  $('#footlinks').innerHTML = li(['kompas','bel','v1','v2','v3','v4','v5']);
  $('#footforms').innerHTML = li(['werkpdf','icdocx','formats','eisen','toetsers','kennis','hulp']);
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.k || el.dataset.arr) S.edited = true;
    if (el.dataset.k){
      if (el.type === 'radio') { if (el.checked) set(el.dataset.k, el.value); }
      else set(el.dataset.k, el.type === 'checkbox' ? el.checked : el.value);
      toonBronnen(el); persist(); update();
      if (el.dataset.k === 'd.naam') toonNaam();
    } else if (el.dataset.arr){
      const a = new Set(get(el.dataset.arr) || []); el.checked ? a.add(el.value) : a.delete(el.value);
      set(el.dataset.arr, [...a]); persist(); update();
    }
  });
  document.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (link){
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')){ e.preventDefault(); go(href); return; }
    }
    const b = e.target.closest('[data-act]');
    if (!b) return;
    if (!b.dataset.act.startsWith('fb')) fbTel('act', b.dataset.act);
    const fn = (TOOLS[current.id] && TOOLS[current.id].actions && TOOLS[current.id].actions[b.dataset.act]) || ACTIONS[b.dataset.act];
    if (fn) fn(b);
  });
  window.addEventListener('hashchange', () => { if (location.hash.slice(1).split('/')[0] !== current.id) go(location.hash, false); });
  document.addEventListener('keydown', e => { if (e.target.id === 'lbl-open' && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); $('#file-open').click(); } });
  $('#file-open').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const o = JSON.parse(await f.text()); if (!o || o.v !== 1 || !o.d || !o.t) throw new Error(); switchTo(losVanVerplaatst(o), false, () => { go('#kompas'); toast('Dossier geopend'); }); }
    catch(err){ toast('Dit is geen dossierbestand van de werkbank.'); }
    e.target.value = '';
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'new-naam') ACTIONS.create(); });
  go(location.hash, false);
  if (canPickFolder()) laadMap().then(async h => { if (h){ await raadPad(); herteken(); } if (S.mapAchter || S.wordAchter) planAuto(); });
}
