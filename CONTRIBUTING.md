# Bidra til Møteplass

Takk for at du vil bidra. Slik kommer du i gang.

## Kom i gang

1. Lag en fork av repoet på GitHub.
2. Klon din egen fork:

   ```bash
   git clone https://github.com/DITT-BRUKERNAVN/eventhub.git
   cd eventhub
   ```

3. Koble til hovedrepoet:

   ```bash
   git remote add upstream https://github.com/Khhashi/eventhub.git
   ```

## Sett opp appen

Du trenger Node.js 22.

```bash
npm install
npm install --prefix server
npm install --prefix client
```

Lag `server/.env` fra `server/.env.example`. Legg inn Google OAuth-verdiene, og start appen:

```bash
cp server/.env.example server/.env
npm run dev
```

## Gjør en endring

1. Lag en ny gren:

   ```bash
   git checkout -b feature/kort-beskrivelse
   ```

2. Gjør endringen. Følg kodestilen, skriv en kort commit-melding og legg til tester for ny funksjonalitet.
3. Kjør testene og kontrollene:

   ```bash
   npm test
   npm run lint --prefix client
   npm run format
   ```

4. Send grenen til din fork:

   ```bash
   git push origin feature/kort-beskrivelse
   ```

5. Åpne en pull request. Forklar hva du endret og hvorfor, og vis til relevante issues. Sørg for at testene består.

## Kodestil

- Bruk Prettier til formatering: `npm run format`.
- Følg reglene i ESLint.
- Bruk navn som forklarer hva variabler og funksjoner gjør.
- Kommenter komplisert logikk, ikke kode som allerede er tydelig.

## Commit-meldinger

Skriv korte meldinger på norsk. Start med en av disse typene:

```
feat: filtrer arrangementer etter kategori
fix: rett kartvisning ved ukjent adresse
docs: oppdater oppstartsveiledningen
test: legg til tester for innlogging
```

## Tester

- Server: `npm test --prefix server`
- Klient: `npm test --prefix client`
- Testdekning: `npm test -- --coverage`

Alle testene skal bestå før du åpner en pull request.

## Feil og pull requests

Før du melder fra om en feil, sjekk om noen allerede har laget en issue. Ta med hva som skjedde, hva du ventet, hvordan feilen kan gjenskapes, operativsystem og Node-versjon.

Oppdater README ved behov, legg til tester og sørg for at GitHub Actions-sjekkene består. Be om en gjennomgang, og følg opp tilbakemeldingene.
