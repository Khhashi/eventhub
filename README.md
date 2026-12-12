<img src="docs/media/logo.svg" width="72" alt="Møteplass-logo med to mennesker som møtes" />

# Møteplass

[![Release](https://img.shields.io/github/v/release/Khhashi/eventhub?include_prereleases)](https://github.com/Khhashi/eventhub/releases)
[![CI](https://github.com/Khhashi/eventhub/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Khhashi/eventhub/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Khhashi/eventhub/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/Khhashi/eventhub/actions/workflows/codeql.yml)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?logo=socketdotio&logoColor=white)

Møteplass lar deg finne arrangementer, opprette egne arrangementer og melde deg på. Nettsiden er laget med React og Vite. Serveren bruker Express og MongoDB. Du kan logge inn med Google, og endringer vises med en gang med Socket.IO.

**[Live demo ↗](https://eventmeeting-f3eu.onrender.com/events)** | **[Arkitektur](docs/ARCHITECTURE.md)** | **[API-dokumentasjon](docs/API.md)** | **[Bidra](CONTRIBUTING.md)**

## Se nettsiden

Forhåndsvisningene viser nettsiden på stor skjerm og mobil. Klikk på et bilde for å åpne hele MP4-videoen.

<table>
  <tr><th width="50%">Nett</th><th width="50%">Mobil</th></tr>
  <tr>
    <td align="center"><a href="docs/media/eventhub-nettside.mp4"><img src="docs/media/eventhub-nettside-preview.gif" alt="Møteplass på stor skjerm. Klikk for hele videoen." width="100%" /></a></td>
    <td align="center"><a href="docs/media/mobil-omvisning.mp4"><img src="docs/media/mobil-omvisning-preview.gif" alt="Møteplass på mobil. Klikk for hele videoen." width="240" /></a></td>
  </tr>
</table>

[Åpne live-demoen](https://eventmeeting-f3eu.onrender.com/events) for å prøve appen.

## Dette kan du gjøre

**Uten innlogging**
- Se, søke etter og filtrere arrangementer.
- Se neste arrangement og hvor lenge det er til det starter.
- Se arrangementene på et kart fra OpenStreetMap.
- Velge kategori og få forslag til adresser.
- Få veibeskrivelse, legge arrangementer i kalenderen og dele dem.

**Med innlogging**
- Melde deg på eller av et arrangement.
- Opprette, endre og slette egne arrangementer.
- Legge til et bilde. Appen viser et passende stemningsbilde hvis du ikke laster opp et.
- Se dine egne arrangementer og påmeldinger på profilsiden.
- Legge til starttid, angi maks antall plasser og bruke venteliste.
- Se påmeldinger oppdatert med en gang.

## Teknologi

React, React Router, Vite og Leaflet · Node.js og Express 5 · MongoDB og Mongoose · Google OAuth 2.0 og JWT · Socket.IO · Vitest, Testing Library og Supertest · GitHub Actions, CodeQL og Dependabot · Render

## Kjør appen på din maskin

Du trenger Node.js 22, MongoDB og en Google OAuth-klient.

### Installer og start

```bash
npm install
npm install --prefix server
npm install --prefix client
cp server/.env.example server/.env
npm run dev
```

Legg inn Google OAuth-verdiene i `server/.env` før du starter appen.

Frontend: `http://localhost:5173`  
Backend: `http://localhost:3000`

### Kjør testene

```bash
npm test
npm test --prefix server
npm test --prefix client
npm run lint --prefix client
```

Første gang du kjører servertestene, lastes MongoDB ned. GitHub Actions kjører testene på hver pull request.

### Bruk Docker

```bash
docker-compose up
```

Docker starter MongoDB sammen med appen. Se [docker-compose.yml](docker-compose.yml).

Frontend: `http://localhost:5173`  
Backend: `http://localhost:3000`

## Sikkerhet

- Innloggingstokenet ligger i en cookie som JavaScript ikke kan lese.
- Bare arrangøren eller en admin kan endre eller slette et arrangement.
- Google-innloggingen godtar bare svaret i nettleseren som startet innloggingen.
- Nettleseren kan bare laste innhold fra godkjente kilder.
- Appen begrenser gjentatte innloggingsforsøk og for mange endringer.
- Serveren sjekker feltene og bildefilene som lastes opp.
- Bilder endres i nettleseren slik at GPS-posisjon og andre skjulte data fjernes.
- CodeQL ser etter sikkerhetsfeil. CI stopper hvis den finner alvorlig sårbare pakker.

Se [sikkerhetspolicyen](SECURITY.md) for flere detaljer.

## Dokumentasjon

- [API-dokumentasjon](docs/API.md): tilgjengelige adresser og data
- [Arkitektur](docs/ARCHITECTURE.md): hvordan appen er bygget
- [Bidra til Møteplass](CONTRIBUTING.md)
- [Retningslinjer for god oppførsel](CODE_OF_CONDUCT.md)
- [Sikkerhetspolicy](SECURITY.md)
- [Endringslogg](CHANGELOG.md)
- [MIT-lisens på norsk](LICENSE) ([engelsk original](LICENSE.en.md))
- [Stemningsbilder](client/src/assets/covers/README.md): bilder laget med en bildemodell under CC0

Kartdata: © [OpenStreetMap-bidragsytere](https://www.openstreetmap.org/copyright)
