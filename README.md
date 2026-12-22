# Beleidskompas-werkbank

Eén HTML-bestand met hulpmiddelen rond het [Beleidskompas van KCBR](https://www.kcbr.nl/ontwikkelen-beleid-en-regelgeving/beleidskompas): van startscan tot Beleidskompasformulier. Voor beleidsmedewerkers die een traject volgens het Beleidskompas doorlopen.

Dit is een eigen hulpmiddel, **geen officieel product van KCBR of de Rijksoverheid**. Bij verschil gaat de tekst van KCBR voor.

## Instructiefilm (2,5 minuut)

[![Instructiefilm: klik om de film te bekijken](docs/film/instructiefilm.gif)](docs/film/instructiefilm.mp4)

Klik op het plaatje voor [de hele film](docs/film/instructiefilm.mp4) (mp4, met Nederlandse ondertitels in beeld, zonder geluid). Alles in de film is verzonnen, en de verkenner van Windows is in de film nagebootst.

## Inhoud

1. [Openen](#1-openen)
2. [Een nieuw dossier beginnen](#2-een-nieuw-dossier-beginnen)
3. [Verder met een bestaand dossier](#3-verder-met-een-bestaand-dossier)
4. [Het overzicht en de hulpmiddelen](#4-het-overzicht-en-de-hulpmiddelen)
5. [Werken met je eigen AI-tool](#5-werken-met-je-eigen-ai-tool)
6. [Opslaan als Word](#6-opslaan-als-word)
7. [Planning: officieel of schatting](#7-planning-officieel-of-schatting)
8. [Privacy: je stukken blijven bij jou](#8-privacy-je-stukken-blijven-bij-jou)
9. [Feedback geven](#9-feedback-geven)
10. [Problemen en vragen](#10-problemen-en-vragen)

## 1. Openen

1. Ga naar [`dist/beleidskompas-werkbank.html`](dist/beleidskompas-werkbank.html) en klik rechtsboven op het downloadpijltje (**Download raw file**).
2. Zet het bestand op een vaste plek, bijvoorbeeld in Documenten.
3. Open het bestand in **Microsoft Edge** of **Google Chrome** (rechtsklik › Openen met). Er hoeft niets geïnstalleerd te worden en er is geen internet nodig om te werken.

Andere browsers (Firefox, Safari) kunnen de verkenner niet openen. Daar werkt de werkbank wel, maar dan sla je op als zip.

Wil je eerst rondkijken? Klik op het startscherm op **Eerst rondkijken in een verzonnen voorbeelddossier**.

## 2. Een nieuw dossier beginnen

Tip: maak eerst in Documenten (of op je projectschijf) een map **beleidskompas**. Daar komen al je dossiers in.

1. Klik op **Begin een nieuw dossier**.
2. Typ de naam van het traject en klik op **Maak dossier**.
3. De eerste keer opent de verkenner. Kies je map **beleidskompas** en klik op **Map selecteren**. Daarna onthoudt de werkbank die map en komen nieuwe dossiers daar vanzelf in.
4. De werkbank maakt in die map een map met de naam van je dossier, met daarin een map per vraag van het Beleidskompas.

Inhoudelijke vragen komen pas bij de startscan. Laat je werkplek geen map kiezen, dan staat het dossier alleen in de browser. Je kunt dan later opslaan als zip (zie [Opslaan als Word](#6-opslaan-als-word)).

### De map kiezen of veranderen

Dit kan in het losse bestand in Edge of Chrome.

- **Voor nieuwe dossiers**: op het startscherm staat bij **Waar je dossiers staan** welke map in gebruik is. Klik op **Kies een andere map** om hem te veranderen. Dossiers die al ergens staan, blijven daar.
- **Voor één dossier**: open het dossier en klik op het overzicht (of bij Opslaan als Word) op **Verander map**. De werkbank kopieert alles naar de nieuwe map, ook wat je in Word hebt aangepast en wat je zelf in de map hebt gezet. Pas als alles over is, werkt ze verder in de nieuwe map.

De oude map blijft staan en wordt niet meer bijgewerkt. Kijk of de nieuwe klopt en gooi de oude daarna zelf weg. Bestaat er in de nieuwe map al een map met dezelfde naam, dan komt er een nummer achter; er wordt niets overschreven.

### Automatisch opslaan

Heeft je dossier een map, dan slaat de werkbank vanzelf op. Bovenaan staat waar en hoe laat dat voor het laatst is gebeurd.

- **Je invoer** (`werkbestand.json`) gaat enkele seconden na het typen naar de map.
- **Werkdocumenten in Word die je al eerder hebt bewaard** (dus niet de eindproducten) worden na ongeveer 20 seconden rust bijgewerkt. Heb je een document in Word aangepast, staat het open of heb je het weggegooid, dan blijft de werkbank ervan af.
- **Een nieuw Word-document** maak je zelf, met **Bewaar Word in je map** of **Opslaan als Word**.
- Heeft iemand anders het dossier in de map bijgewerkt, dan stopt het automatisch opslaan en kies jij wat er gebeurt. Er wordt niets overschreven.
- Na een herstart van de browser kan die opnieuw om toestemming vragen. Dan staat bovenaan een knop. Tot die tijd staat je werk in de browser.

Goed om te weten: de browser geeft alleen de naam van een map door, niet het hele pad.

## 3. Verder met een bestaand dossier

Klik op het startscherm op **Open bestaand dossier**. Je ziet:

- **Uit een map op je computer**: de dossiers in je map beleidskompas. Kies **Open**, of **Kies een andere map** om een dossiermap aan te wijzen.
- **In deze browser**: het dossier waar je het laatst mee bezig was.
- **Uit een werkbestand of zip**: voor een dossier dat je van een collega of van de agent krijgt (zie hieronder).

### Een dossier inlezen en netjes wegzetten

Heb je een `werkbestand.json`, een zip van een dossier, of allebei? In Edge of Chrome zet de werkbank ze bij elkaar in je eigen map.

1. Kies **Open bestaand dossier** en dan **Kies de bestanden**. Selecteer het werkbestand en de zip samen (Ctrl ingedrukt houden). Alleen de zip kan ook: het werkbestand zit erin.
2. De werkbank maakt in je map een nieuwe map met de naam van het dossier. Daarin komen het werkbestand, de zip en de uitgepakte documenten. Bestaat die naam al, dan komt er een nummer achter; er wordt niets overschreven.
3. Kloppen de kopieën, dan verschijnt de knop **Verwijder de originelen**. Pas na die klik verdwijnen de bestanden van hun oude plek, bijvoorbeeld uit Downloads. De browser vraagt daarvoor toestemming en de bestanden gaan niet naar de prullenbak.

Lees je hetzelfde bestand nog eens in, dan opent de werkbank het dossier dat er al staat. In andere browsers opent het dossier alleen in de browser.

## 4. Het overzicht en de hulpmiddelen

Na het aanmaken zie je het **overzicht**: de plaat van het Beleidskompas met de vijf vragen. Klik op een vraag om die in het Beleidskompasformulier te beantwoorden, op een hulpmiddel om ermee te werken, of op **Uitleg op kcbr.nl**. Links staat het menu met alle onderdelen. Je dossiernaam staat rechtsboven.

| Nr | Hulpmiddel | Wat je ermee doet |
|---|---|---|
| 1 | Startscan | Ja/nee/weet niet beantwoorden. Je ziet welke eisen en toetsen kunnen spelen, wie kan helpen en wanneer je uiterlijk moet beginnen. |
| 2 | Actorenkaart | Alle groepen van het Beleidskompas langslopen: wie heeft belang, wie heeft kennis, wie ontbreekt. |
| 3 | Sessievoorbereiding | Draaiboek met tijden en vragen, een uitnodiging en wie er nog ontbreekt. |
| 4 | Sessieverslag | Aantekeningen in punten knippen en indelen. Verslag en actielijst volgen; gevolgen gaan door naar nr. 16. Zet geen opname om in tekst. |
| 5 | Oefengesprek | Je vragen testen op sturend, gesloten of dubbel. Je AI-tool speelt de gesprekspartner. Telt niet als participatie. |
| 6 | Rapporten vergelijken | Sleep een stapel documenten erin. De werkbank zoekt passages bij je vragen en pakt alles als zip in voor je AI-tool. |
| 7 | Kennisscan met bronnen | Per kennisvraag: wat is bekend, uit welke bron, en waar zit het gat. Met vindplaatsen; de werkbank zoekt niet zelf. |
| 8 | Probleemsparring en doelenboom | Probleemboom bouwen; de tool wijst op verkapte oplossingen en vage hoeveelheden. Daarna de doelenboom. |
| 9 | Claimcheck | Elke zin wordt een bewering die jij beoordeelt: bron, aanname of keuze. |
| 10 | Doelen aanscherpen | Doelen op drie niveaus, met indicator, nulmeting, streefwaarde en jaar. |
| 11 | Gedragsvoorzet | De vier gedragsvragen per doelgroep, als agenda voor de gedragsdeskundige. |
| 12 | Opties verbreden | Minstens zes opties naast elkaar, inclusief niets doen en schrappen, met vier toetsvragen. |
| 13 | Vragen voor de jurist | Vragen per onderwerp van rechtmatigheid. Het oordeel is aan de jurist, niet aan AI. |
| 14 | Uitvoeringslessen | Knelpunten uit eerdere uitvoeringstoetsen en evaluaties verzamelen en vertalen naar je voorstel. |
| 15 | Extra deskundige | Pas na de deskundigen vraag je de AI wat niemand noemde. |
| 16 | Expertinbreng bundelen | Formulieren van deskundigen samenvoegen: wie noemt wat, waar botst het, agenda voor de denksessie. |
| 17 | Doenvermogencheck | De route van een burger in handelingen: waar haken mensen af? Voorbereiding, niet de toets zelf. |
| 18 | Regeldrukvoorzet | Verplichtingen uit je tekst halen en de kosten uitrekenen met jouw getallen. Invoer voor de toets, niet de toets zelf. |
| 19 | Eén bron, veel formats | Dossier één keer vullen, daarna concepten (zoals beslisnota) met zichtbare gaten. |
| 20 | Consistentiecheck | Bedragen, percentages en jaartallen in meerdere stukken naast elkaar. |
| 21 | Tegenspraak vooraf | De lastige vragen van zes lezers beantwoorden voordat zij ze stellen. |
| 22 | Begrijpelijke taal | Oude en nieuwe tekst naast elkaar: elke wijziging zichtbaar, en een melding als een cijfer verandert. |
| 23 | Monitorplan | Per doel: indicator, nulmeting, databron, meetmoment en eigenaar. |
| 24 | Consultatie-analyse | Reacties nummeren, kopieën herkennen en op argument ordenen. Haal eerst persoonsgegevens weg. |
| 25 | Adviezen verwerken | Een advies in punten knippen; per punt kiezen wat je ermee doet. |
| 26 | Kompascoach | Wegwijzer: welke invulkaart, welke eis, wie bel je. Geen chat. |
| 27 | Dossiergeheugen | Logboek van besluiten en afspraken, met zoeken door het hele dossier. |

De nummers komen uit de analyse "AI in het Beleidskompas" van 10 december 2026. Nr. 28 (het formulier achteraf door AI laten invullen) en nr. 29 (AI cijfers laten bedenken) zijn daar afgeraden en dus geen hulpmiddel.

Daarnaast: het **Beleidskompasformulier** (de vragen van het Beleidskompas, met links naar de hulpmiddelen per vraag) en **Alle gegevens** van het dossier.

### Bronnen die je kunt aanklikken

Verwijs in je tekst naar een bron met `[bron 2]` of `[bron 2, p. 5]` (het nummer uit **Rapporten vergelijken**), of met de labels van de agent, zoals `[S1]` en `[B3, p. 4]`. Onder het vak staat dan een link; in de werkdocumenten in Word is de verwijzing zelf een link. Ook webadressen, DOI's en Kamerstuknummers (`32 011, nr. 138`) worden links.

- Vul bij **Rapporten vergelijken** het webadres of de DOI van een bron in.
- In de **eindproducten** (het formulier, het consultatieformulier, de beslisnota, Beleidskeuzes uitgelegd en de memorie van toelichting) staan bronverwijzingen, `[aanname]` en `[keuze]` niet. Je ziet ze in de werkbank, in het dossieroverzicht en in de werkdocumenten per stap. Gele gaten blijven wel staan, en ook een webadres of Kamerstuknummer dat deel is van een zin.
- Heeft een eigen stuk geen webadres, dan opent de link het bestand zelf. In Word werkt dat zolang het document in de dossiermap staat (pak een zip eerst uit).

## 5. Werken met je eigen AI-tool

De werkbank roept zelf **geen AI** aan. Bij veel hulpmiddelen staat onderaan een blok **Opdracht voor je AI-tool**:

1. De opdracht vult zich met wat je hierboven invult.
2. Klik op **Kopieer opdracht** en plak hem in een goedgekeurde AI-tool van je organisatie.
3. Plak het antwoord terug in het vak **Antwoord van de AI-tool**. Het wordt bij je dossier bewaard.

Controleer vóór het plakken of er geen persoonsgegevens of vertrouwelijke informatie in staan. De werkbank waarschuwt als hij iets herkent, maar ziet niet alles.

### Of laat een agent het hele dossier voorbereiden

Met de skill **beleidskompas-agent** in je AI-tool upload je een aanleiding (zoals een Kamermotie) en je stukken. De agent leest ze, zoekt gecontroleerde wetenschappelijke bronnen en levert een zip met alle Word-documenten en een `werkbestand.json` dat je in de werkbank opent. Bij elke regel staat waar die vandaan komt: jouw stuk, een bron, een aanname of een keuze. Wat ontbreekt, is geel. In de eindproducten staan die labels niet.

Let op: hierbij gaan je stukken **wel** naar de AI-tool. Gebruik een tool die je organisatie heeft goedgekeurd en deel alleen wat daar mag. De werkbank zelf blijft zonder AI werken. De skill werkt ook in ChatGPT, Microsoft 365 Copilot, Gemini en Mistral: zie [uploaden per tool](docs/skill-per-tool.md). Een ingevuld voorbeeld met openbare stukken staat in [`agent/voorbeeld`](agent/voorbeeld/invulling.json).

## 6. Opslaan als Word

Kies in het menu **Opslaan als Word** (of op het overzicht **Sla op als Word-mappen**).

- **Bewaar in de map van dit dossier** zet alle Word-documenten in de dossiermap, één map per vraag. Rechts zie je wat erin komt.
- Wat nog ontbreekt, staat in Word **geel** gemarkeerd.
- **Eindproducten** krijgen datum en tijd in de naam, zoals `Beslisnota 20261222-14-05.docx`. Elke keer dat je bewaart, komt er een versie bij; een eerdere wordt nooit overschreven of bijgewerkt. Is er niets veranderd, dan maakt Opslaan als Word geen nieuwe versie.
- Heb je een ander document al in Word aangepast? Dan blijft jouw versie staan en komt de nieuwe versie ernaast. Wijzigingen in Word komen niet terug in de werkbank.
- **Download als zip** gebruik je als je werkplek geen map laat kiezen.
- Per hulpmiddel kun je ook direct één document bewaren met **Bewaar Word in je map**, of **Kopieer voor Word** en plakken met Ctrl+V.

### Een document openen vanuit de werkbank

Klik na het bewaren op de naam van het document. Er gaat een verkennervenster open in de map waar het staat. Klik **rechts** op het bestand en kies **Openen**: dan opent het echte bestand in Word en komen je wijzigingen in de map. Sluit het venster daarna met Annuleren. Klik je op de map in de groene regel **Automatisch opgeslagen in …**, dan opent hetzelfde venster in de map van het dossier.

Dubbelklik je op het bestand, dan geeft de browser het aan de werkbank en krijg je een kopie in Downloads. Wat je in een kopie wijzigt, komt niet vanzelf in de map. Een webpagina mag een bestand op je computer niet rechtstreeks in Word openen.

Duurt het opslaan of downloaden lang? Dan controleert de beveiliging van je werkplek het bestand. De werkbank zelf is binnen een fractie van een seconde klaar. Wacht even, of gebruik Kopieer voor Word.

## 7. Planning: officieel of schatting

De startscan rekent terug vanaf de gewenste datum van het besluit in de ministerraad. Bij elke stap staat een label:

- **officieel**: de termijn staat in een regel of aanwijzing.
- **schatting**: een eigen inschatting of een gemiddelde uit cijfers. Pas de weken aan voor jouw traject en laat ze toetsen door je wetgevingsjurist.

| Stap | Weken in de werkbank | Soort |
|---|---|---|
| Vraag 1 t/m 5 van het Beleidskompas | 2 + 2 + 3 + 2 | schatting |
| Vraag 4: verplichte toetsen uitvoeren | volgt uit je antwoorden | schatting |
| Internetconsultatie | 4 | **officieel**: minimaal 4 weken |
| Uitvoeringstoets | 6 | schatting (vraag de uitvoerder naar zijn termijn) |
| Toetsingsinstanties (zoals ATR) | 4 | schatting |
| Reacties en toetsen verwerken | 3 | schatting |
| Ambtelijk voorportaal en ministerraad | 3 | schatting |

Het totaal volgt je antwoorden in de startscan en staat boven de vragen. Alleen **ja** telt mee; bij **weet niet** zie je hoeveel weken het worden als het toch speelt. Voor de verplichte toetsen telt de langste helemaal en elke andere een halve week, omdat je ze grotendeels tegelijk doet. De weken per toets kun je aanpassen onder **Weken per toets**.

Consultatie, uitvoeringstoets en toetsing lopen tegelijk. Zonder regeling, uitvoerder of toetsen kom je op **12 weken**; met een regeling en een uitvoerder op **22 weken**. Dat is een krappe streefplanning, geen norm. Recessen en feestdagen tellen niet mee.

**Na de ministerraad** (Raad van State, nader rapport, Tweede en Eerste Kamer, bekendmaking) zijn alle weken **schattingen** op basis van gemiddelden en medianen; er gelden daar geen wettelijke termijnen. Een voorhang bij de Kamers is officieel als de wet hem eist; de termijn staat dan in die wet. De **inwerkingtreding** volgt Aanwijzing 4.17 (vaste verandermomenten en een minimale invoeringstermijn van 2 maanden, of 3 maanden als medeoverheden het moeten uitvoeren): **officieel**.

## 8. Privacy: je stukken blijven bij jou

- De werkbank verstuurt niets van je stukken. Er is geen server.
- Wat je invult, staat in deze browser en in de mappen die je zelf kiest.
- Alleen wat je zelf in een AI-tool plakt of uploadt, verlaat je omgeving. Dan gelden de regels van die tool.
- Feedback gaat alleen weg als je zelf op versturen klikt, en bevat geen inhoud van je dossier (zie hieronder).

## 9. Feedback geven

- Onder elke pagina staat **Was deze pagina nuttig?** met 👍/👎 en **Opmerking**.
- Via **Stuur feedback** (onderaan elke pagina) geef je een cijfer van 1 tot 5 en zie je precies wat er verstuurd wordt: paginanamen, tellers, je duimpjes en wat je zelf typt. Geen inhoud van je dossier.
- Klik op **Verstuur via GitHub**. Je reactie komt als issue in de openbare lijst [Beleidskompas-feedback](https://github.com/afyijcd/Beleidskompas-feedback/issues). Zet er geen namen of vertrouwelijke informatie in.
- **Geen GitHub-account?** Maak er gratis een aan: klik op Verstuur via GitHub, kies **Sign up**, vul e-mailadres, wachtwoord en gebruikersnaam in en de code die je per mail krijgt. Dat duurt ongeveer twee minuten. Daarna kom je terug bij het ingevulde formulier en klik je op **Create**.

## 10. Problemen en vragen

| Wat je ziet | Wat je kunt doen |
|---|---|
| “Je werkplek laat geen map kiezen” | Werk gewoon door; het dossier staat in de browser. Sla op met **Download als zip**. |
| De verkenner opent niet | Gebruik Edge of Chrome en open het losse bestand, niet een voorbeeldweergave. |
| “Zonder toegang tot de map …” | De browser vraagt na een herstart opnieuw om toestemming. Klik nog een keer en kies **Toestaan**. |
| “In de map staat een andere versie” | Iemand anders, of jij op een andere computer, heeft het dossier bijgewerkt. Bewaar jouw versie (de andere blijft ernaast staan) of open de versie uit de map. |
| “Overzetten is niet gelukt” | Je dossier staat nog op de oude plek. Sluit Word en probeer het opnieuw, of kies een andere map. |
| De map van het dossier is verplaatst of weg | Kies opnieuw een map; de werkbank maakt de mappen weer aan. |
| Je dossier is weg na het wissen van de browsergeschiedenis | Open het via **Open bestaand dossier** uit je map of uit `werkbestand.json`. |
| Een klik op een document opent Word niet | De map gaat open. Klik rechts op het bestand en kies **Openen**. |
| Downloaden duurt lang | Dat is de scan van je werkplek. Wacht even of gebruik Kopieer voor Word. |

De werkbank is getest met een nagebootste verkenner en nagebootste werkplekbeperkingen, nog niet op een echte Windows-rijkswerkplek. Help je mee testen? Gebruik [de testchecklist](docs/testchecklist-werkplek.md) en stuur je bevindingen via Feedback.

---

## Voor beheerders

### Bouwen

```bash
python3 build.py        # src/ + vendor/ -> dist/beleidskompas-werkbank.html
```

De nieuwste versie staat altijd in `dist/beleidskompas-werkbank.html`. Verandert er iets, dan zet `build.py` de vorige versie eerst in `dist/archief/` met datum en tijd in de naam. Het archief houdt de laatste 10 versies.

Pas de bestanden in `src/` aan, niet het bestand in `dist/`.

| Map of bestand | Inhoud |
|---|---|
| `src/page.html` | opmaak en geraamte van de pagina |
| `src/core.js` | basis: opslag, navigatie, Word-export, Beleidskompas-plaat |
| `src/tools1.js` t/m `tools4.js`, `bronnen.js` | de hulpmiddelen |
| `src/form.js` | Beleidskompasformulier |
| `src/dossier.js`, `src/start.js` | dossiers, mappen en startschermen |
| `src/autosave.js` | automatisch opslaan in de map van het dossier |
| `src/inlezen.js` | een dossier inlezen van werkbestand en zip, met een eigen map |
| `src/example.js` | verzonnen voorbeelddossier en opstarten |
| `agent/maak_dossier.mjs` | controleert de invulling van de agent en maakt er een dossier van, met de code uit `dist/` |
| `.claude/skills/beleidskompas-agent/` | de instructie voor de agent |
| `agent/maak_werkbestand.py` | reserve zonder Node: controleert en maakt alleen `werkbestand.json` |
| `agent/maak_pakket.py` | maakt de uploadbare pakketten in `dist/skill/` (draait mee met `build.py`) |
| `vendor/` | pdf.js, gebundeld (`npm ci && npm run bundle`) |

### Testen

```bash
pip install playwright && playwright install chromium
python3 build.py
python3 tests/test_dossier.py
python3 tests/test_planning.py
python3 tests/test_links.py       # Node nodig
python3 tests/test_download.py
python3 tests/test_versies.py
python3 tests/test_werkplek.py
python3 tests/test_agent.py       # Node nodig
python3 tests/test_pakket.py      # Node nodig
```

### Software van derden

[pdf.js](https://github.com/mozilla/pdf.js) van Mozilla, Apache-licentie 2.0 (zie `vendor/LICENSE-pdfjs`).

### Instructiefilm opnieuw maken

```bash
python3 build.py
python3 docs/film/maak_film.py   # -> docs/film/instructiefilm.mp4, .gif en voorbeeld.png (ffmpeg nodig)
```

De film wordt met Playwright opgenomen van de echte werkbank in `dist/`. Ondertitels, tekstkaarten en de verkenner staan in het script. Verandert de werkbank, neem de film dan opnieuw op.

### Feedback

Versturen gaat als issue in de openbare repo `afyijcd/Beleidskompas-feedback`. Alles blijft in de browser tot de gebruiker zelf verstuurt. Een doorgeefdienst zonder account staat klaar in `relay/` maar is uitgeschakeld.
