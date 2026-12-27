# Endringslogg

Her står viktige endringer i Møteplass. Versjonene følger [semantisk versjonering](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Lagt til
- Personvernside som sier hva som lagres, hvem som ser det og hvordan du sletter det.
- Du kan slette kontoen din fra profilen. Arrangementene du har laget og påmeldingene dine slettes også.

### Endret
- Utlogging gjør alle tokens brukeren har fått ugyldige, også kopier.
- Serveren har ikke lenger ruter for registrering og innlogging med passord. Innlogging skjer bare med Google.
- Navn og bilde til deltakerne vises bare til innloggede. Andre ser bare hvor mange som kommer.
- Bruker OpenStreetMap som ett gratis kartlag for hele verden.
- Viser kartet mens arrangementsstedene slås opp, og reduserer kartets høyde på desktop og mobil.

### Sikkerhet
- Utlogging og sletting av konto lukker åpne Socket.IO-forbindelser.
- Lokale adresser er ikke lenger godkjent opprinnelse i produksjon.
- En ødelagt cookie stopper ikke lenger utlogging.
- Gitleaks leter etter nøkler i git-historikken. Se [sikkerhetsgjennomgangen](docs/SECURITY-REVIEW.md).

## [3.4.0] - 2026-12-10

### Lagt til
- Antall plasser på arrangementer, med venteliste når det er fullt

## [3.3.0] - 2026-12-10

### Lagt til
- Klokkeslett på arrangementer, også i kalenderfilen

### Sikkerhet
- Docker-imaget bruker Node.js 22 igjen, siden Node.js 25 ikke får oppdateringer

## [3.2.3] - 2026-12-10

### Endret
- Forsiden åpner med et marked i stedet for en konsert

## [3.2.2] - 2026-12-10

### Endret
- Forsiden og innloggingen viser folk som møtes
- Konserter, kurs og frokostmøter får bilder med flere folk

## [3.2.1] - 2026-12-10

### Endret
- Nytt bilde på forsiden når ingen arrangementer er på vei. Det følger årstiden

## [3.2.0] - 2026-12-10

### Lagt til
- Kartet dekker hele verden med OpenStreetMap. Norge vises fortsatt med Kartverkets kart
- Arrangementer i utlandet vises på kartet

## [3.1.1] - 2026-12-10

### Lagt til
- Knapper for å bla mellom stedene på kartet
- Lenke til Kartverkets Norgeskart

### Endret
- Kartet åpner i nærområdet, der Kartverket viser gater, terreng og stedsnavn

### Rettet
- Teksten på «Opprett» er alltid lesbar når man blar

## [3.1.0] - 2026-12-10

### Lagt til
- Arrangementsbildene vises som markører på kartet, og infokortet viser bilder
- Målestokk på kartet
- Forhåndsvisning i skjemaene også på mobil
- Animasjon når man filtrerer, åpner et arrangement og bytter side

### Endret
- Kartet er Kartverkets detaljerte norgeskart i farger
- Forsidebildet viser samme motiv på mobil og PC
- Menyen har de samme navnene på alle skjermer
- Ny innloggingsside med store bilder. 404 og utlogget profil har samme oppsett
- Detaljsiden samler dato, sted og påmelding i ett kort, og henter farge fra bildet

### Fjernet
- Den ekstra opprett-knappen på forsiden

## [3.0.0] - 2026-12-10

### Lagt til
- Nytt design på alle sidene, med toppmeny og neste arrangement øverst
- Eget bilde på arrangementer
- Stemningsbilder som velges ut fra tittel og kategori
- Ett kart i full bredde med alle arrangementene i listen
- Forsidebilde i full bredde, bildekort og kategoriknapper
- Bildet glir over til detaljsiden når et arrangement åpnes
- Ny logo og nytt faneikon
- Rolige, lyse flater med blått på det som kan trykkes på, og korall på den viktigste knappen
- Kortene viser hvem som kommer, og påmelding feires med konfetti
- Filter for de neste 7 dagene
- Animasjoner som respekterer innstillingen for mindre bevegelse
- Beskjeder som er synlige uansett hvor på siden man er
- Menyen følger med på PC, og påmeldingen er alltid synlig på mobil
- Kan legges på hjemskjermen på mobil og åpnes som en app
- På mobil blar én finger på siden, og to fingre flytter kartet
- `/api/health` for å sjekke at appen svarer

### Endret
- Kart, adresser og stedsnavn hentes fra Kartverket
- Påmeldingsknappen vises ikke for arrangementer som er over
- Nye passord må ha minst 8 tegn
- Krever Node.js 22
- Kalenderfilen legger inn arrangementet som heldagshendelse
- Profilbilder krympes før opplasting, så grensen på 2 MB for filen er borte
- API-dokumentasjonen beskriver nå de faktiske endepunktene

### Rettet
- Nye sider åpnes øverst
- Tilbakeknappen går tilbake til samme sted i oversikten
- Ugyldige ID-er gir 404 i stedet for serverfeil
- Påmeldinger går ikke tapt når flere melder seg på samtidig
- Serveren avviser påmelding til arrangementer som er over
- Åpne faner henter ny versjon når appen er oppdatert
- Docker-imaget viser nettsiden og svarer på helsesjekk

### Sikkerhet
- Content-Security-Policy er slått på
- Google-innlogging er vernet med `state`
- Grenser for mislykkede innlogginger og endringer
- Strengere validering av felter og bilder
- Pakker med kjente sårbarheter er oppdatert
- Funnene fra den første CodeQL-analysen er rettet
- Docker-imaget kjører uten administratorrettigheter og uten lokale `.env`-filer

### Drift
- GitHub Actions tester server, klient og Docker-image
- CodeQL, `npm audit` og Dependabot

## [2.0.0] - 2026-11-17

### Lagt til
- Ny versjon med fokus på stabilitet og tilgjengelighet
- 44 automatiske tester for server og klient
- Bedre tilgjengelighet med ARIA-tekster og tastaturnavigasjon
- Brukeren kan endre tema på profilsiden
- Bedre håndtering av feil. Appen viser det den kan selv om en del ikke virker
- Endringer vises med en gang via Socket.IO. Tilkoblingen krever innlogging

### Rettet
- 30 issues lukket. Rapporterte feil og forslag er fulgt opp
- Sikkerhet: JWT-token lagres nå i en cookie som JavaScript ikke kan lese
- Tilgang: Brukeren kan ikke endre sin egen rolle
- Serveren kontrollerer tilgang for alle handlinger
- Kartet viser en reservevisning når adressen ikke kan finnes
- Beskyttelse mot XSS og kontroll av data som sendes inn

### Sikkerhet
- JWT-innlogging med cookies som JavaScript ikke kan lese
- Serveren kontrollerer hvem som har tilgang
- Tilgang etter rolle: arrangør eller admin
- Socket.IO krever innlogging
- Passord sikres med bcrypt

### Drift
- GitHub Actions tester og bygger appen
- Testene kjøres automatisk på pull requests og ved push
- Appen publiseres på Render
- Database: MongoDB med Mongoose

## [1.0.0] - 2026-10-01

### Lagt til
- Første versjon
- Opprette, søke etter og melde seg på arrangementer
- Innlogging med Google OAuth
- Endringer vises med en gang med Socket.IO
- Appen tilpasser seg mobil
- Arrangementssider med kart
