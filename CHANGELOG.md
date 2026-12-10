# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed
- Bruker OpenStreetMap som ett gratis kartlag for hele verden.
- Viser kartet mens arrangementsstedene slås opp, og reduserer kartets høyde på desktop og mobil.

## [3.4.0] - 2026-12-10

### Added
- Antall plasser på arrangementer, med venteliste når det er fullt

## [3.3.0] - 2026-12-10

### Added
- Klokkeslett på arrangementer, også i kalenderfilen

### Security
- Docker-imaget bruker Node.js 22 igjen, siden Node.js 25 ikke får oppdateringer

## [3.2.3] - 2026-12-10

### Changed
- Forsiden åpner med et marked i stedet for en konsert

## [3.2.2] - 2026-12-10

### Changed
- Forsiden og innloggingen viser folk som møtes
- Konserter, kurs og frokostmøter får bilder med flere folk

## [3.2.1] - 2026-12-10

### Changed
- Nytt bilde på forsiden når ingen arrangementer er på vei. Det følger årstiden

## [3.2.0] - 2026-12-10

### Added
- Kartet dekker hele verden med OpenStreetMap. Norge vises fortsatt med Kartverkets kart
- Arrangementer i utlandet vises på kartet

## [3.1.1] - 2026-12-10

### Added
- Knapper for å bla mellom stedene på kartet
- Lenke til Kartverkets Norgeskart

### Changed
- Kartet åpner i nærområdet, der Kartverket viser gater, terreng og stedsnavn

### Fixed
- Teksten på «Opprett» er alltid lesbar når man blar

## [3.1.0] - 2026-12-10

### Added
- Arrangementsbildene vises som markører på kartet, og infokortet viser bilder
- Målestokk på kartet
- Forhåndsvisning i skjemaene også på mobil
- Animasjon når man filtrerer, åpner et arrangement og bytter side

### Changed
- Kartet er Kartverkets detaljerte norgeskart i farger
- Forsidebildet viser samme motiv på mobil og PC
- Menyen har de samme navnene på alle skjermer
- Ny innloggingsside med store bilder. 404 og utlogget profil har samme oppsett
- Detaljsiden samler dato, sted og påmelding i ett kort, og henter farge fra bildet

### Removed
- Den ekstra opprett-knappen på forsiden

## [3.0.0] - 2026-12-10

### Added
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

### Changed
- Kart, adresser og stedsnavn hentes fra Kartverket
- Påmeldingsknappen vises ikke for arrangementer som er over
- Nye passord må ha minst 8 tegn
- Krever Node.js 22
- Kalenderfilen legger inn arrangementet som heldagshendelse
- Profilbilder krympes før opplasting, så grensen på 2 MB for filen er borte
- API-dokumentasjonen beskriver nå de faktiske endepunktene

### Fixed
- Nye sider åpnes øverst
- Tilbakeknappen går tilbake til samme sted i oversikten
- Ugyldige ID-er gir 404 i stedet for serverfeil
- Påmeldinger går ikke tapt når flere melder seg på samtidig
- Serveren avviser påmelding til arrangementer som er over
- Åpne faner henter ny versjon når appen er oppdatert
- Docker-imaget viser nettsiden og svarer på helsesjekk

### Security
- Content-Security-Policy er slått på
- Google-innlogging er vernet med `state`
- Grenser for mislykkede innlogginger og endringer
- Strengere validering av felter og bilder
- Pakker med kjente sårbarheter er oppdatert
- Funnene fra den første CodeQL-analysen er rettet
- Docker-imaget kjører uten administratorrettigheter og uten lokale `.env`-filer

### Infrastructure
- GitHub Actions tester server, klient og Docker-image
- CodeQL, `npm audit` og Dependabot

## [2.0.0] - 2026-11-17

### Added
- v2.0.0 release with focus on stability and accessibility
- 44 automated tests covering backend and frontend
- Enhanced ARIA labels and keyboard navigation for accessibility
- Theme customization in user profile
- Improved error handling with graceful degradation
- Real-time updates via Socket.IO with authentication

### Fixed
- 30 issues closed - all reported bugs and improvements implemented
- Security: JWT tokens now stored in httpOnly cookies
- Access control: role cannot be overridden by client
- Server-side validation for all permission checks
- Robust map display with graceful fallback for unknown addresses
- XSS protection and input validation

### Security
- JWT authentication with httpOnly cookies
- Server-side authorization checks
- Role-based access control (organizer, admin)
- Socket.IO authentication required
- Secure password handling with bcrypt

### Infrastructure
- GitHub Actions CI/CD pipeline
- Automated test execution on PR and push
- Deployment to Render
- Database: MongoDB with Mongoose

## [1.0.0] - 2026-10-01

### Added
- Initial release
- Event creation, search, and registration
- User authentication with Google OAuth
- Real-time updates with Socket.IO
- Mobile-responsive design
- Event details with maps integration
