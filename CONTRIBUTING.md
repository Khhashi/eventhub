# Bidra til Møteplass

Takk for at du vil bidra! Her finner du veiledning for å komme i gang.

## Kom i gang

1. Lag en fork av repoet på GitHub.
2. Klon din egen fork:
   ```bash
   git clone https://github.com/DITT-BRUKERNAVN/eventhub.git
   cd eventhub
   ```
3. Legg til prosjektets repo som en upstream-fjernkontroll:
   ```bash
   git remote add upstream https://github.com/Khhashi/eventhub.git
   ```

## Sett opp utviklingsmiljøet

Du trenger Node.js 22.

```bash
npm install
npm install --prefix server
npm install --prefix client
```

Opprett `server/.env` med `server/.env.example` som utgangspunkt, og start appen:

```bash
npm run dev
```

## Arbeidsflyt

1. Opprett en feature-gren:
   ```bash
   git checkout -b feature/kort-beskrivelse
   ```
2. Gjør endringene:
   - Skriv korte og tydelige commit-meldinger.
   - Følg kodestilen som allerede brukes.
   - Legg til tester for ny funksjonalitet.
3. Kjør testene lokalt:
   ```bash
   npm test
   npm run lint --prefix client
   npm run format
   ```
4. Push grenen til din fork:
   ```bash
   git push origin feature/kort-beskrivelse
   ```
5. Opprett en pull request som viser til relevante issues. Beskriv hva du har endret og hvorfor, og sørg for at testene består.

## Kodestil

- Bruk Prettier til formatering: `npm run format`.
- Følg reglene i ESLint.
- Bruk beskrivende navn på variabler og funksjoner.
- Kommenter komplisert logikk, ikke kode som allerede forklarer seg selv.

## Commit-meldinger

Skriv korte og beskrivende meldinger på norsk:

```
feat: filtrer arrangementer etter kategori
fix: rett kartvisning ved ukjent adresse
docs: oppdater oppstartsveiledningen
test: legg til tester for innlogging
```

## Tester

- **Backend:** `npm test --prefix server`
- **Frontend:** `npm test --prefix client`
- **Dekning:** `npm test -- --coverage`

Sørg for at alle testene består før du sender inn en pull request.

## Issues og feilrapporter

Sjekk om det allerede finnes en issue. Beskriv tydelig hva som skjedde, hva du forventet, hvordan feilen kan gjenskapes og hvilket miljø du brukte, inkludert operativsystem og Node-versjon.

## Behandling av pull requests

1. Oppdater README.md når det trengs.
2. Legg til tester for ny funksjonalitet.
3. Sørg for at GitHub Actions-kontrollene består.
4. Be vedlikeholderne om gjennomgang.
5. Følg opp tilbakemeldinger.

Du kan stille spørsmål i issues eller diskusjoner. Takk for at du bidrar til Møteplass!
