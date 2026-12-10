# Sikkerhetspolicy

## Melde fra om en sårbarhet

Ikke legg detaljer om sårbarheten i en offentlig issue.

1. Bruk **Report a vulnerability** under [Security](https://github.com/Khhashi/eventhub/security), hvis valget er tilgjengelig.
2. Ellers kan du åpne en issue der du ber om privat kontakt, uten å beskrive sårbarheten.

Ta med hva som kan skje, hvordan det gjenskapes og eventuelt forslag til løsning.

## Slik er appen sikret

### Innlogging og tilgang
- JWT lagres i en `httpOnly`-cookie med `SameSite=Lax`, og `Secure` i produksjon
- Bare tokener signert med HS256 godtas
- Google-innlogging bruker en engangsverdi (`state`), så svaret bare virker i nettleseren som startet innloggingen
- Roller og eierskap sjekkes på serveren og kan ikke settes av klienten
- Passord hashes med bcrypt
- Etter 10 mislykkede forsøk på en konto fra samme IP-adresse stoppes innlogging i opptil 15 minutter

### Data
- Type, lengde og dato sjekkes på serveren, og databasespørringer kan ikke sendes inn i innloggingen
- Opplastede bilder må være JPEG, PNG eller WebP, og innholdet kontrolleres
- Arrangementsbilder og profilbilder tegnes på nytt i nettleseren, så GPS-posisjon og andre skjulte data ikke følger med
- E-postadresser vises ikke i offentlige svar og skrives ikke til loggen
- Uventede feil gir en generell melding. Detaljene blir i serverloggen

### Nettleser og nettverk
- `Content-Security-Policy` tillater bare kildene i [`security.js`](server/src/middleware/security.js)
- `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` og `Strict-Transport-Security`
- CORS godtar bare kjente domener
- Høyst 300 endringer per IP-adresse på 15 minutter

### Avhengigheter
- `npm audit` kjøres på hver pull request og stopper ved alvorlige funn
- CodeQL leter etter sårbarheter i koden på hver pull request og hver uke
- Dependabot foreslår oppdateringer hver uke
- Actions er låst til en bestemt commit og har bare lesetilgang, bortsett fra CodeQL som kan levere funn

### Docker
- Appen kjører som en vanlig bruker, ikke administrator
- `.env`-filer er utelatt fra imaget

## Eksterne tjenester

| Tjeneste | Brukes til | Får se |
|---|---|---|
| Google | Innlogging og profilbilder | At brukeren logger inn |
| Kartverket | Kart, adresser og stedsnavn | IP-adresse og stedet det søkes etter |
| OpenStreetMap | Verdenskart og reserve for stedsoppslag | IP-adresse og stedet det søkes etter |
| Render og MongoDB | Drift og database | Appens data |

## Før produksjon

- Sett `JWT_SECRET` til en lang, tilfeldig verdi: `openssl rand -hex 32`
- Sett `NODE_ENV=production`
- Sett `TRUST_PROXY` til antall proxyer foran appen

## Versjoner

| Versjon | Status |
|---|---|
| 3.x | Får sikkerhetsoppdateringer |
| 2.x | Får ikke oppdateringer |
| 1.x | Får ikke oppdateringer |
