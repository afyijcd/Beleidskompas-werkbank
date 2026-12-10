# Beleidskompas-werkbank

Eén HTML-bestand met hulpmiddelen rond het [Beleidskompas van KCBR](https://www.kcbr.nl/ontwikkelen-beleid-en-regelgeving/beleidskompas): van startscan tot Beleidskompasformulier.

Dit is een eigen hulpmiddel, **geen officieel product van KCBR of de Rijksoverheid**.

## Gebruiken

1. Download `dist/beleidskompas-werkbank.html`.
2. Open het bestand in Edge of Chrome.
3. Kies **Begin een nieuw dossier** en wijs in de verkenner een map aan (bijvoorbeeld `beleidskompas`).

De werkbank maakt de mappenstructuur aan en bewaart je stukken als Word-documenten.

## Wat je moet weten

- De stukken blijven in je eigen omgeving. De werkbank roept zelf geen AI aan: zij stelt opdrachten op die je in je eigen AI-hulpmiddel plakt.
- Controleer vóór het plakken of er geen persoonsgegevens of vertrouwelijke informatie in staan.
- De standaardweken in de startscan zijn grotendeels schattingen, geen norm.
- Getest met een nagebootste verkenner en nagebootste werkplekbeperkingen in Chromium, nog niet op een echte Windows-rijkswerkplek. Gebruik daarvoor [de testchecklist](docs/testchecklist-werkplek.md).

## Bouwen

```bash
python3 build.py        # src/ + vendor/ -> dist/beleidskompas-werkbank.html
```

De nieuwste versie staat altijd in `dist/beleidskompas-werkbank.html`. Verandert er iets, dan zet `build.py` de vorige versie eerst in `dist/archief/` met datum en tijd in de naam. Het archief houdt de laatste 10 versies.

Pas de bestanden in `src/` aan, niet het bestand in `dist/`.

| Map of bestand | Inhoud |
|---|---|
| `src/page.html` | opmaak en geraamte van de pagina |
| `src/core.js` | basis: opslag, navigatie, Word-export, Beleidskompas-plaat |
| `src/tools1.js` t/m `tools3.js`, `bronnen.js` | de hulpmiddelen |
| `src/form.js` | Beleidskompasformulier |
| `src/dossier.js`, `src/start.js` | dossiers, mappen en startschermen |
| `src/example.js` | verzonnen voorbeelddossier en opstarten |
| `vendor/` | pdf.js, gebundeld (`npm ci && npm run bundle`) |

## Testen

```bash
pip install playwright && playwright install chromium
python3 build.py
python3 tests/test_dossier.py
python3 tests/test_planning.py
python3 tests/test_download.py
python3 tests/test_werkplek.py
```

## Software van derden

[pdf.js](https://github.com/mozilla/pdf.js) van Mozilla, Apache-licentie 2.0 (zie `vendor/LICENSE-pdfjs`).

## Feedback

Onder elke pagina staat een klein balkje met 👍/👎 en een opmerking; de pagina "Feedback" (link onderaan) toont een cijfer van 1 tot 5, de anonieme gebruikstellers en precies wat er verstuurd wordt. Alles blijft in de browser tot de gebruiker zelf verstuurt, en er gaat geen inhoud van dossiers mee. Versturen kan als issue in de openbare repo `afyijcd/Beleidskompas-feedback` (met GitHub-account) of via "Kopieer". Zonder account versturen: zie `relay/README.md`.
