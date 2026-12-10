# Feedback zonder GitHub-account

De werkbank kan feedback ook versturen voor mensen zonder GitHub-account. Dat gaat via een kleine doorgeefdienst (`worker.js`) die het issue aanmaakt. Het token staat in die dienst, niet in het HTML-bestand.

Zolang `FB_RELAY` in `src/feedback.js` leeg is, staat die knop uit en hebben gebruikers alleen "Verstuur via GitHub" en "Kopieer".

## Aanzetten (eenmalig, ongeveer 10 minuten)

1. Maak een fine-grained token op https://github.com/settings/personal-access-tokens/new: alleen de repo `Beleidskompas-feedback`, recht **Issues: Read and write**, verder niets. Kies een vervaldatum.
2. Maak een gratis account op https://dash.cloudflare.com en kies **Workers & Pages → Create → Hello World**. Plak de inhoud van `worker.js` en klik **Deploy**.
3. Bij de Worker: **Settings → Variables and Secrets → Add**, type *Secret*, naam `GITHUB_TOKEN`, waarde het token.
4. Zet het adres van de Worker (eindigt op `.workers.dev`) in `FB_RELAY` in `src/feedback.js` en bouw opnieuw.

## Let op

- Dit is verkeer naar een externe dienst (Cloudflare). Alleen de tekst die de gebruiker in het voorbeeld ziet gaat mee, en pas na een klik.
- Een rijkswerkplek kan `*.workers.dev` blokkeren. De app valt dan terug op "Kopieer".
- Iedereen met het adres kan issues maken. De dienst beperkt dat (5 per uur per IP, max 6000 tekens, titel moet met "Feedback" beginnen). Misbruik kun je stoppen door het token in te trekken.
