<img src="docs/media/logo.svg" width="72" alt="Møteplass-logo med to mennesker som møtes" />

# Møteplass

[![Release](https://img.shields.io/github/v/release/Khhashi/eventhub?include_prereleases)](https://github.com/Khhashi/eventhub/releases)
[![CI](https://github.com/Khhashi/eventhub/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Khhashi/eventhub/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Khhashi/eventhub/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/Khhashi/eventhub/actions/workflows/codeql.yml)

Finn arrangementer, opprett dine egne og meld deg på. Påmeldinger oppdateres med en gang for alle, og arrangementene vises på kart. Laget med React, Express og MongoDB.

**[Live demo ↗](https://eventmeeting-f3eu.onrender.com/events)** | **[Funksjoner](docs/FEATURES.md)** | **[Kom i gang](docs/DEVELOPMENT.md)** | **[Arkitektur](docs/ARCHITECTURE.md)**

<table>
  <tr><th width="50%">Nett</th><th width="50%">Mobil</th></tr>
  <tr>
    <td align="center"><a href="docs/media/eventhub-nettside.mp4"><img src="docs/media/eventhub-nettside-preview.gif" alt="Møteplass på stor skjerm. Klikk for hele videoen." width="100%" /></a></td>
    <td align="center"><a href="docs/media/mobil-omvisning.mp4"><img src="docs/media/mobil-omvisning-preview.gif" alt="Møteplass på mobil. Klikk for hele videoen." width="240" /></a></td>
  </tr>
</table>

Klikk på en forhåndsvisning for å se hele videoen.

## Hvorfor jeg laget Møteplass

Lokale arrangementer er ofte spredt på mange forskjellige sider og grupper. Jeg ville lage ett enkelt sted å finne dem og melde seg på. Samtidig ville jeg bygge en fullstack-app fra bunnen, med egen server, database, innlogging og oppdateringer i sanntid, og ta personvern på alvor.

## Høydepunkter

- Google-innlogging med token i en sikker cookie.
- Påmeldinger og ledige plasser oppdateres med en gang for alle med Socket.IO.
- Kart, venteliste, maks antall plasser og eksport til kalender.
- Bilder renses for GPS-data før de lastes opp.
- [Sikkerhetsgjennomgang](docs/SECURITY-REVIEW.md): fant og rettet tre svakheter, med tester for hver av dem.

**Teknologi:** React, Vite, Leaflet · Node.js, Express 5 · MongoDB · Socket.IO · Vitest, Supertest · Render

## Dokumentasjon

- [Funksjoner og sikkerhet](docs/FEATURES.md)
- [Kjør appen på din maskin](docs/DEVELOPMENT.md)
- [Arkitektur](docs/ARCHITECTURE.md) · [API-dokumentasjon](docs/API.md)
- [Bidra](CONTRIBUTING.md) · [Sikkerhetspolicy](SECURITY.md) · [Sikkerhetsgjennomgang](docs/SECURITY-REVIEW.md) · [Endringslogg](CHANGELOG.md) · [Stemningsbilder](client/src/assets/covers/README.md)

Kartdata: © [OpenStreetMap-bidragsytere](https://www.openstreetmap.org/copyright) · [MIT-lisens](LICENSE) ([engelsk original](LICENSE.en.md))
