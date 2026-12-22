"""Reserve voor omgevingen zonder Node: controleert invulling.json en maakt werkbestand.json.

    python3 maak_werkbestand.py invulling.json werkbestand.json

Word-documenten maakt dit script niet: open het werkbestand in de werkbank en kies "Opslaan als Word".
De controle is beperkter dan die van maak_dossier. Alleen de standaardbibliotheek van Python is nodig."""
import json, pathlib, re, sys, time

hier = pathlib.Path(__file__).resolve().parent
K = json.loads(next(p for p in (hier / '../references/keuzes.json', hier / 'keuzes.json') if p.exists()).read_text(encoding='utf-8'))
SOORT = {'peerreviewed': 'Peer-reviewed onderzoek', 'review': 'Systematische review of meta-analyse', 'kennisinstelling': 'Rapport van een kennisinstituut', 'statistiek': 'Officiële statistiek', 'beleid': 'Officieel beleidsstuk (geen onderzoek)'}
GELEZEN = {'volledig': 'hele tekst', 'deels': 'deel van de tekst', 'samenvatting': 'alleen de samenvatting'}
LABEL = re.compile(r'\[((?:[SB]\d+(?:, [^\];]+)?(?:; )?)+|aanname|keuze)\]')
PREPRINT = re.compile(r'10\.(1101|64898|31234|21203|2139|48550|20944)/')
fouten = []

def inhoud(v):
    if isinstance(v, str): return bool(v.strip())
    if isinstance(v, dict): return any(k != 'antwoord' and inhoud(x) for k, x in v.items())
    return any(map(inhoud, v)) if isinstance(v, list) else v is not None

def lege_stappen(inv):
    """[(id, naam, reden)] van elke genummerde stap die niet is ingevuld."""
    t, over = inv.get('t', {}), inv.get('overgeslagen', {})
    leeg = [i for i in K['hulpmiddelen'] if i not in ('rapporten', 'bron') and not inhoud(t.get(i, {}).get('list') if i in K['lijsten'] else t.get(i))]
    return [(i, 'Nr. {} {}'.format(*K['stappen'][i]), str(over.get(i) or '').strip() or K['magLeeg'].get(i, '')) for i in sorted(leeg, key=lambda i: K['stappen'][i][0])]

def controle(inv):
    d, t, stukken, bronnen = inv.get('d', {}), inv.get('t', {}), inv.get('stukken', []), inv.get('bronnen', [])
    nrs = [x.get('nr', '') for x in stukken + bronnen]
    if len(set(nrs)) != len(nrs): fouten.append('Een nummer van een stuk of bron komt dubbel voor.')
    def labels(s, waar):
        uit = []
        for m in LABEL.finditer(str(s or '')):
            if m[1] in ('aanname', 'keuze'): uit.append(m[1]); continue
            for nr in re.findall(r'(?:^|; )([SB]\d+)', m[1]):
                if nr not in nrs: fouten.append(f'{waar}: verwijst naar {nr}, maar dat staat niet in stukken of bronnen.')
                uit.append(nr)
        return uit
    def herkomst(s, waar):
        for r in filter(None, (x.strip() for x in str(s or '').split('\n'))):
            if not labels(r, waar) and not re.search(r'\[ONTBREEKT: [^\]]+\]', r): fouten.append(f'{waar}: geen herkomst bij "{r[:70]}".')
    def mag(v, lijst, waar):
        if v is not None and v not in lijst: fouten.append(f'{waar}: "{v}" bestaat niet. Kies uit: ' + ' | '.join(x or '(leeg)' for x in lijst))
    for s in stukken:
        if not re.fullmatch(r'S\d+', s.get('nr', '')) or not s.get('titel') or not s.get('kern'): fouten.append(f"Stuk {s.get('nr')}: nr (S1, S2, …), titel en kern zijn nodig.")
    for b in bronnen:
        w, c, doi = b.get('nr') or b.get('titel'), b.get('controle') or {}, b.get('doi') or ''
        if not re.fullmatch(r'B\d+', b.get('nr', '')): fouten.append(f'{w}: nr moet B1, B2, … zijn.')
        for k in ('titel', 'auteurs', 'jaar', 'uitgave', 'kern', 'beperking'):
            if not str(b.get(k) or '').strip(): fouten.append(f'{w}: {k} ontbreekt.')
        mag(b.get('soort') or '', list(SOORT), f'{w}.soort'); mag(b.get('gelezen') or '', list(GELEZEN), f'{w}.gelezen')
        if b.get('soort') in ('peerreviewed', 'review') and not re.fullmatch(r'10\.\d{4,9}/\S+', doi): fouten.append(f'{w}: wetenschappelijke bron zonder geldige DOI.')
        if not doi and not str(b.get('url') or '').startswith('https://'): fouten.append(f'{w}: DOI of https-adres ontbreekt.')
        if PREPRINT.match(doi): fouten.append(f'{w}: dit is een preprint. Zet hem bij afgevallen.')
        if not str(c.get('via') or '').startswith('https://') or not re.fullmatch(r'\d{4}-\d\d-\d\d', str(c.get('datum') or '')) or c.get('klopt') is not True or not c.get('intrekking'): fouten.append(f'{w}: controle is niet volledig (via, datum, klopt, intrekking).')
    if not str(d.get('naam') or '').strip(): fouten.append('d.naam ontbreekt.')
    for k, v in d.items():
        if k != 'naam' and k not in K['velden']: fouten.append(f'd.{k} bestaat niet in de werkbank.')
        elif not isinstance(v, str): fouten.append(f'd.{k} moet tekst zijn.')
        elif k not in ('naam', 'team', 'aanleidingType'): herkomst(v, 'd.' + k)
    for k in t:
        if k not in K['hulpmiddelen'] + ['formulier']: fouten.append(f't.{k} bestaat niet in de werkbank.')
    scan, sessie = t.get('startscan', {}), t.get('sessie', {})
    for k, v in scan.get('q', {}).items(): mag(k, list(K['vragen']), 't.startscan.q'); mag(v, ['ja', 'nee', 'onbekend'], 't.startscan.q.' + k)
    mag(scan.get('soort'), K['soorten'], 't.startscan.soort'); mag(sessie.get('type'), K['sessies'], 't.sessie.type'); mag(sessie.get('duur'), ['60', '90', '120', '180'], 't.sessie.duur')
    for a in sessie.get('actoren', []): mag(a, K['actoren'], 't.sessie.actoren')
    rap = t.get('rapporten', {}); vragen = [x for x in rap.get('vragen', '').split('\n') if x.strip()]
    for k in rap.get('cel', {}):
        m = re.fullmatch(r'(\d+)_([SB]\d+)', k)
        if not m or int(m[1]) >= len(vragen) or m[2] not in nrs: fouten.append(f't.rapporten.cel.{k}: gebruik vraagnummer (vanaf 0) en nummer, zoals 0_S1.')
    for i, o in enumerate(t.get('opties', {}).get('list', [])):
        w = f't.opties.list.{i}'; mag(o.get('soort') or '', K['instrumenten'], w + '.soort'); herkomst(o.get('theorie'), w + '.theorie')
        for l in K['lenzen']: mag(o.get(l), K['scores'], f'{w}.{l}')
    for i, c in enumerate(t.get('claimcheck', {}).get('items', [])):
        w = f't.claimcheck.items.{i}'; mag(c.get('k') or '', K['claim'], w + '.k'); l = labels(c.get('bron'), w)
        if c.get('k') == 'bron' and not any(x[0] in 'SB' for x in l): fouten.append(w + ': onderbouwd met bron, maar zonder [S..] of [B..].')
    for i, e in enumerate(t.get('bundelen', {}).get('list', [])):
        w = f't.bundelen.list.{i}'
        if e.get('code') not in ('Stukken', 'Literatuur') and e.get('uit') not in [s.get('nr') for s in stukken]: fouten.append(f"{w}: \"{e.get('code')}\" lijkt een deskundige. Verzin geen inbreng.")
        for j, x in enumerate(e.get('items', [])): mag(x.get('th') or '', list(K['themas']), f'{w}.{j}.th'); mag(x.get('r') or '', K['richting'], f'{w}.{j}.r'); mag(x.get('z') or '', K['zeker'], f'{w}.{j}.z'); herkomst(x.get('t'), f'{w}.{j}')
    for x in t.get('extra', {}).get('items', []):
        if x.get('o'): fouten.append('t.extra.items: laat het oordeel (o) leeg.')
    for s in t.get('doenvermogen', {}).get('list', []): mag(s.get('kanaal'), K['kanaal'], 't.doenvermogen.kanaal'); mag(s.get('mis'), list(K['misgaat']), 't.doenvermogen.mis')
    for k, v in t.get('tegenspraak', {}).get('a', {}).items():
        mag(k, list(K['tegenspraak']), 't.tegenspraak.a'); mag(v.get('s'), K['stand'], f't.tegenspraak.a.{k}.s')
        if v.get('s') == 'ja': herkomst(v.get('t') or '(leeg)', 't.tegenspraak.a.' + k)
    for p in t.get('adviezen', {}).get('list', []):
        if p.get('uit') not in [s.get('nr') for s in stukken] or p.get('b'): fouten.append('t.adviezen: elk advies heeft uit (S..) nodig en geen besluit (b). Verzin geen adviezen.')

    for id, velden in K['lijsten'].items():
        for n, r in enumerate(t.get(id, {}).get('list', [])):
            w = f't.{id}.list.{n}'; l = []
            for k, v in r.items():
                s = velden.get(k, 'tekst' if k == 'uit' and id in ('verslag', 'consultatie') else None)
                if s is None: fouten.append(f'{w}.{k} bestaat niet in de werkbank.')
                elif isinstance(s, list): mag(v, s, f'{w}.{k}')
                elif s == 'tekst' and k != 'uit': l += labels(v, f'{w}.{k}') + (['gat'] if '[ONTBREEKT: ' in str(v) else [])
            uit_stuk = lambda v: any(x[0] in 'SB' for x in labels(v, w))
            if id in ('verslag', 'consultatie'):
                if r.get('uit') not in [s.get('nr') for s in stukken]: fouten.append(w + ': uit moet het stuk (S..) zijn waarin dit staat. Verzin geen inbreng.')
            elif id != 'oefengesprek' and not l: fouten.append(w + ': geen herkomst. Zet in minstens één veld een label.')
            if id == 'jurist' and r.get('antwoord') and not uit_stuk(r['antwoord']): fouten.append(w + '.antwoord: alleen wat een jurist echt heeft gezegd, met [S..].')
            if id == 'regeldruk' and any(str(r.get(k, '')) != '' for k in ('aantal', 'keer', 'minuten', 'tarief', 'extra')) and not uit_stuk(r.get('bron')): fouten.append(w + ': getallen zonder [S..] of [B..] in bron.')

    oefen, taal = t.get('oefengesprek', {}), t.get('taal', {})
    mag(oefen.get('rol') or '', [''] + K['rollen'], 't.oefengesprek.rol')
    if any(r.get('les') for r in oefen.get('list', [])): fouten.append('t.oefengesprek: laat les leeg; die vult de gebruiker in na het oefenen.')
    if taal.get('oud') or taal.get('nieuw'):
        a, b = (set(re.findall(r'\d+(?:[.,]\d+)*', taal.get(k) or '')) for k in ('oud', 'nieuw'))
        if not taal.get('oud') or not taal.get('nieuw'): fouten.append('t.taal: vul oud en nieuw allebei in.')
        elif a != b: fouten.append('t.taal: deze getallen staan maar in één van de twee teksten: ' + ', '.join(sorted(a ^ b)) + '.')
        if not labels(taal.get('antwoord'), 't.taal.antwoord'): fouten.append('t.taal.antwoord: schrijf welke tekst dit is, met herkomst.')
    leeg = lege_stappen(inv)
    for i, reden in inv.get('overgeslagen', {}).items():
        mag(i, K['hulpmiddelen'], 'overgeslagen'); labels(reden, 'overgeslagen.' + i)
        if i in K['hulpmiddelen'] and i not in [x[0] for x in leeg]: fouten.append(f'overgeslagen.{i}: deze stap is wel ingevuld. Haal de reden weg.')
    for i, naam, reden in leeg:
        if not reden: fouten.append(f'{naam} (t.{i}) is leeg. Vul de stap in, of zet de reden in "overgeslagen": {{"{i}": "…"}}.')

def tabel(rijen):
    cel = lambda x: re.sub(r'\s*\n\s*', ' ', str(x or '')).replace('|', '/')
    r = ['| ' + ' | '.join(map(cel, x)) + ' |' for x in rijen]
    return '\n'.join([r[0], '|' + '---|' * len(rijen[0])] + r[1:])

def bouw(inv):
    t, stukken, bronnen, weg = json.loads(json.dumps(inv.get('t', {}))), inv.get('stukken', []), inv.get('bronnen', []), inv.get('afgevallen', [])
    alles = stukken + bronnen; plek = {x['nr']: i for i, x in enumerate(alles)}; rap = t.get('rapporten', {})
    link = lambda x: 'https://doi.org/' + x['doi'] if x.get('doi') else x.get('url') or ''
    vragen = rap.get('vragen') or 'Wat is het probleem en hoe groot is het?'
    cel = {f'{v}_{i}': 'Geen bevinding genoteerd.' for v in range(len([x for x in vragen.split('\n') if x.strip()])) for i in range(len(alles))}
    cel.update({k.split('_')[0] + '_' + str(plek[k.split('_')[1]]): v for k, v in rap.get('cel', {}).items()})
    delen = [rap.get('antwoord'), '## Stukken', tabel([['Nr', 'Stuk', 'Jaar', 'Vindplaats']] + [[s['nr'], s['titel'], s.get('jaar'), pathlib.Path(s['bestand']).name if s.get('bestand') else s.get('url')] for s in stukken]),
        '## Bronnen', tabel([['Nr', 'Bron', 'Soort', 'Gelezen', 'Beperking', 'Gecontroleerd']] + [[b['nr'], f"{b['auteurs']} ({b['jaar']}). {b['titel']}. {b['uitgave']}. {link(b)}", SOORT[b['soort']], GELEZEN[b['gelezen']], b['beperking'], b['controle']['datum'] + ': ' + b['controle']['intrekking']] for b in bronnen])]
    if weg: delen += ['## Gevonden, maar niet gebruikt\n' + tabel([['Bron', 'Waarom niet gebruikt']] + [[a['titel'] + (' ' + a['url'] if a.get('url') else ''), a['reden']] for a in weg])]
    # maak_dossier zet ook 'pad' (eigen stuk in de dossiermap); hier niet, want dit script maakt geen map
    t['rapporten'] = {**rap, 'vragen': vragen, 'cel': cel, 'antwoord': '\n\n'.join(filter(None, delen)),
        'list': [{'titel': f"[{x['nr']}] {x['titel']}", 'jaar': str(x.get('jaar') or ''), 'url': link(x), 'tekst': x['kern'] + ('\n' + link(x) if link(x) else '')} for x in alles]}
    for id, (sleutel, namen) in K['vasteRijen'].items():
        if id in t:
            l = t[id].setdefault('list', []); l += [{**dict.fromkeys(K['lijsten'][id], ''), sleutel: n} for n in namen if n not in [r.get(sleutel) for r in l]]
            l.sort(key=lambda r: namen.index(r[sleutel]) if r.get(sleutel) in namen else len(namen))
    for i, r in enumerate(t.get('consultatie', {}).get('list', [])): r['nr'] = i + 1
    nota = [kop + '\n' + '\n'.join('- ' + x for x in l) for kop, l in (('## Controleer dit eerst', inv.get('aandacht', [])), ('## Stappen die leeg zijn gelaten', [f'{n}: {r}' for _, n, r in lege_stappen(inv)])) if l]
    if nota: t['formulier'] = {**t.get('formulier', {}), 'antwoord': '\n\n'.join(nota)}
    if t.get('bundelen'): t['extra'] = {'genoemd': list(dict.fromkeys(i['th'] for e in t['bundelen'].get('list', []) for i in e.get('items', []))), **t.get('extra', {})}
    return {'v': 1, 'voorbeeld': False, 'gemaakt': True, 'edited': True, 'dirty': False, 'id': f'd{int(time.time() * 1000):x}agent', 'd': inv['d'], 't': t}

if __name__ == '__main__':
    if len(sys.argv) != 3: sys.exit('Gebruik: python3 maak_werkbestand.py invulling.json werkbestand.json')
    inv = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')); controle(inv)
    for f in fouten: print('FOUT    ' + f)
    if fouten: sys.exit(f'\n{len(fouten)} fout(en). Er is niets gemaakt.')
    uit = pathlib.Path(sys.argv[2])
    if uit.exists(): sys.exit(f'{uit} bestaat al; er wordt niets overschreven.')
    uit.write_text(json.dumps(bouw(inv), ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'Controle in orde. {uit} gemaakt.')
    print('Leeg gebleven: ' + '; '.join(l for k, l in K['velden'].items() if not inv['d'].get(k)) + '\nOpties, beleidstheorie, gevolgen, eisen en doenvermogen vul je in de werkbank aan met de knop "Vul lege vakken uit de hulpmiddelen".')
