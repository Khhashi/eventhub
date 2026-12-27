# Sikkerhet

## Meld fra om en sikkerhetsfeil

Ikke legg detaljer om feilen i en offentlig issue.

1. Hvis du kan, bruk **Report a vulnerability** under [Security](https://github.com/Khhashi/eventhub/security).
2. Hvis valget ikke vises, opprett en issue og be om privat kontakt. Ikke beskriv feilen der.

Fortell hva som kan skje, hvordan feilen kan gjenskapes, og gjerne hvordan den kan løses.

## Slik beskytter appen dataene

### Innlogging og tilgang
- Innloggingstokenet ligger i en `httpOnly`-cookie med `SameSite=Lax`. I produksjon er også `Secure` slått på.
- Bare token signert med HS256 godtas.
- Google-innlogging bruker en engangsverdi (`state`). Svaret virker bare i nettleseren som startet innloggingen.
- Serveren sjekker roller og eierskap. Brukeren kan ikke velge sin egen rolle.
- Innlogging skjer bare med Google. Appen tar ikke imot passord.
- Utlogging gjør alle brukerens tokens ugyldige og lukker åpne Socket.IO-forbindelser. Det samme skjer når kontoen slettes.

### Data og bilder
- Serveren sjekker type, lengde og dato i alle felt. Innloggingen kan ikke brukes til å sende databasespørringer.
- Bilder må være JPEG, PNG eller WebP. Appen sjekker at filene faktisk er bilder.
- Appen lager nye versjoner av arrangements- og profilbilder. Da følger ikke GPS-posisjon eller andre skjulte data med.
- E-postadresser vises ikke offentlig og skrives ikke i loggen.
- Uventede feil gir en generell melding. Detaljene blir i serverloggen.

### Nettleser og nettverk
- `Content-Security-Policy` tillater bare kildene i [security.js](server/src/middleware/security.js).
- Appen bruker også `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` og `Strict-Transport-Security`.
- CORS tillater bare kjente domener. Lokale adresser godtas bare under utvikling.
- Fra én IP-adresse kan det gjøres høyst 300 endringer på 15 minutter.

### Pakker og bygging
- `npm audit` kjøres på hver pull request og stopper ved alvorlige funn.
- Gitleaks leter etter nøkler i hele git-historikken på hver pull request.
- CodeQL leter etter sikkerhetsfeil ved hver pull request og hver uke.
- Gitleaks leter etter hemmeligheter i hele historikken til `main` og i hver pull request.
- Semgrep stopper pull requests som legger til kjente usikre mønstre.
- Dependabot foreslår oppdateringer hver uke.
- GitHub Actions bruker faste versjoner og har bare lesetilgang, bortsett fra CodeQL som kan sende inn funn.

### Docker
- Appen kjører som en vanlig bruker, ikke som administrator.
- `.env`-filer er ikke med i Docker-imaget.

## Tjenester som brukes

| Tjeneste | Bruk | Hvilke data tjenesten får |
|---|---|---|
| Google | Innlogging og profilbilder | At en bruker logger inn |
| Kartverket / Geonorge | Norske adresser og steder | IP-adresse og søket |
| OpenStreetMap | Kart og reserve for stedsoppslag | IP-adresse og søket |
| Render og MongoDB | Drift og database | Appens data |

## Før produksjon

- Lag en lang, tilfeldig `JWT_SECRET` med `openssl rand -hex 32`.
- Sett `NODE_ENV=production`.
- Sett `TRUST_PROXY` til antall proxyer foran appen.

## Versjoner

| Versjon | Status |
|---|---|
| 3.x | Får sikkerhetsoppdateringer |
| 2.x | Får ikke oppdateringer |
| 1.x | Får ikke oppdateringer |
