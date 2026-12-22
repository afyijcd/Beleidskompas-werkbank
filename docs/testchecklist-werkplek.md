# Testchecklist rijkswerkplek

Voor een test op een echte Windows- of rijkswerkplek. Duurt ongeveer 20 minuten. Gebruik alleen het verzonnen voorbeelddossier of een testdossier zonder echte stukken.

Noteer per regel: ✅ werkt, ❌ werkt niet (met foutmelding of schermafdruk), of ⏱ met de gemeten tijd.

**Stand 22 december 2026:** stap 1 tot en met 3 zijn per stap bevestigd. Voor de rest meldt de gebruiker in het algemeen dat het werkt; er zijn geen uitkomsten per stap, tijden of versienummers genoteerd.

## Voorbereiden

| # | Stap | Verwacht | Uitkomst |
|---|---|---|---|
| 1 | Noteer Windows-versie, browser en versie (Edge: `edge://version`, Chrome: `chrome://version`). | Edge of Chrome 120 of nieuwer. | ✅ 22-12-2026 |
| 2 | Sla `beleidskompas-werkbank.html` op in een lokale map, bijvoorbeeld Documenten. Open het niet vanuit Outlook, Teams of een zip. | Bestand staat lokaal. | ✅ 22-12-2026 |
| 3 | Dubbelklik het bestand. | Opent in Edge of Chrome, niet in een voorbeeldvenster. Startscherm met twee keuzes. | ✅ 22-12-2026 |

## Map en dossier

| # | Stap | Verwacht | Uitkomst |
|---|---|---|---|
| 4 | Maak in Documenten een map `beleidskompas`. Kies **Begin een nieuw dossier**, typ `Test werkplek`, kies **Maak dossier**. | De verkenner opent. | |
| 5 | Kies de map `beleidskompas` en geef toestemming. | Melding "mappen aangemaakt". In Verkenner staat `beleidskompas\Test werkplek` met mappen 01 t/m 07 en `werkbestand.json`. | |
| 6 | Staat Documenten in OneDrive? Kijk of de nieuwe mappen een synchronisatie-icoon krijgen. | Mappen synchroniseren zonder fout. | |
| 7 | Lukt stap 4 of 5 niet? Noteer de melding letterlijk. | Bij een blokkade zegt de werkbank "Je werkplek laat geen map kiezen" en werkt verder in de browser. | |

## Word opslaan

| # | Stap | Verwacht | Uitkomst |
|---|---|---|---|
| 8 | Ga naar de startscan, vul iets in, klik **Bewaar Word in je map**. | Melding met de tijd in seconden en het pad. | ⏱ |
| 9 | Klik nog een keer. | Overschrijft hetzelfde bestand, ook snel. | ⏱ |
| 10 | Open het Word-bestand, pas iets aan, sla op, sluit Word. Klik weer **Bewaar Word in je map**. | Jouw versie blijft staan; de nieuwe komt ernaast met " 2" in de naam. | |
| 11 | Ga naar het startscherm en kies **Eerst rondkijken in een verzonnen voorbeelddossier**. Ga naar de startscan en klik **Download Word**. Meet met een stopwatch tot het bestand in Downloads staat (Ctrl+J). | De werkbank meldt "klaargezet in … ms". | ⏱ |
| 12 | Duurt stap 11 langer dan 5 seconden? Kijk in het downloadpaneel (Ctrl+J) wat er staat, bijvoorbeeld "Scannen" of een SmartScreen-melding. | Noteer de tekst. Dit is de controle van de werkplek, niet de werkbank. | |
| 13 | Open het gedownloade Word-bestand. | Opent, eventueel eerst in Beveiligde weergave (gele balk). Noteer of dat zo is. | |
| 14 | Klik **Kopieer voor Word** en plak in een leeg Word-document. | Kopjes, tabellen en gele markering komen mee. | |

## Bronnen en opslag

| # | Stap | Verwacht | Uitkomst |
|---|---|---|---|
| 15 | Sleep bij **Rapporten vergelijken** een pdf en een Word-bestand in de werkbank. | Beide worden gelezen, met aantal pagina's of woorden. | |
| 16 | Sluit de browser helemaal en open het bestand opnieuw. | "Je was bezig met Test werkplek". Zo niet: de werkplek wist browsergegevens bij afsluiten. Kies dan **Open bestaand dossier** en de map. | |
| 17 | Kies **Open bestaand dossier** en wijs de map `Test werkplek` aan. | Het dossier komt terug uit `werkbestand.json`. | |
| 18 | Zet de schermschaal op 150% (Instellingen > Beeldscherm) en kijk naar de startscan. | Geen zijwaarts scrollen, alles leesbaar. | |

## Map veranderen

| # | Stap | Verwacht | Uitkomst |
|---|---|---|---|
| 19 | Sluit de browser, open de werkbank opnieuw en ga verder met `Test werkplek`. Klik op het overzicht op **Verander map** en kies een andere map, bijvoorbeeld op een netwerkschijf of in OneDrive. | De browser vraagt eventueel eerst om toestemming; klik dan nog een keer. Daarna staat het hele dossier in de nieuwe map, ook het Word-bestand uit stap 10. De oude map staat er nog. | ⏱ |
| 20 | Kies op het startscherm **Kies een andere map** en maak een nieuw dossier. | Het nieuwe dossier komt in de gekozen map, zonder dat de verkenner opent. | |
| 21 | Typ iets in de startscan en wacht vijf seconden. | Bovenaan staat "Automatisch opgeslagen" met map en tijd. In Verkenner heeft `werkbestand.json` die tijd. | |
| 22 | Bewaar een Word-document, laat het open staan in Word, typ iets in de werkbank en wacht een halve minuut. | Het geopende document verandert niet en er komt geen kopie bij. Word geeft geen foutmelding. | |

## Eindproducten openen en versies

| # | Stap | Verwacht | Uitkomst |
|---|---|---|---|
| 23 | Ga naar **19. Eén bron, veel formats**, kies Beslisnota en klik **Bewaar Word in je map**. Klik op de naam van het document. Klik in het venster rechts op het bestand en kies **Openen**. | Het venster opent in de map `06 Voorkeursoptie`. Word opent het bestand uit die map (kijk bij Bestand > Info naar de locatie). | Deels, 22 dec 2026: het venster opent. Rechtsklik en **Openen** nog niet bevestigd. |
| 24 | Pas iets aan, sla op en sluit Word. Klik na een minuut weer **Bewaar Word in je map**. | Er staat een tweede bestand met een nieuwe datum en tijd. Je aangepaste versie is niet veranderd. | |
| 25 | Klik weer op de naam en dubbelklik nu op het bestand. | Er komt een kopie in Downloads, met een melding dat het een kopie is. | ✅ 22 dec 2026: aanklikken geeft een download ("op zich niet slecht"). |

## Dossier inlezen

| # | Stap | Verwacht | Uitkomst |
|---|---|---|---|
| 26 | Zet een testdossier als zip en werkbestand.json in Downloads. Kies **Open bestaand dossier**, **Kies de bestanden** en selecteer ze allebei. | In je map staat een nieuwe map met het werkbestand, de zip en de Word-documenten. | |
| 27 | Klik **Verwijder de originelen** en geef toestemming. | Beide bestanden zijn weg uit Downloads. De kopieën in je map staan er nog. Vraagt de werkbank om nog een klik, noteer dat. | |

## Alle nummers van 1 tot en met 27

| # | Stap | Verwacht | Uitkomst |
|---|---|---|---|
| 28 | Open een bestaand dossier en ga naar **Overzicht**. | Onder de plaat staan 27 tegels, zonder gaten in de nummers. Je eerdere invoer staat er nog. | |
| 29 | Vul bij **2. Actorenkaart** twee groepen in en klik **Zet in dossier**. | De groepen staan in het formulier bij "Wie zijn belanghebbenden". Stond daar al tekst, dan vraagt de werkbank om een tweede klik. | |

## Terugmelden

Stuur de ingevulde tabel terug, met de browserversie uit stap 1 en de schermafdrukken bij ❌. De tijden uit stap 8, 9 en 11 laten zien of trage downloads aan de werkplek liggen.
