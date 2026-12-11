<img src="docs/media/logo.svg" width="72" alt="Logoen til Møteplass: to mennesker som danner en m" />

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

Fullstack-applikasjon for å opprette, finne og delta på arrangementer. Bygget med React og Vite i frontend, Express og MongoDB i backend, innlogging med Google OAuth og sanntidsoppdateringer med Socket.IO.

**[Prøv demoen ↗](https://eventmeeting-f3eu.onrender.com/events)** | **[Arkitektur](docs/ARCHITECTURE.md)** | **[API-docs](docs/API.md)** | **[Bidrag](CONTRIBUTING.md)**

## Grensesnitt

<table>
  <tr>
    <td width="50%"><img src="docs/media/forside.png" width="100%" alt="Forsiden med neste arrangement i stort bilde" /><br />Forside</td>
    <td width="50%"><img src="docs/media/arrangementsoversikt-oppdatert.jpg" width="100%" alt="Oppdatert arrangementsoversikt med kompakt søk, filtre og arrangementskort" /><br />Arrangementsoversikt</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/media/arrangementsdetaljer-kart-oppdatert.jpg" width="100%" alt="Arrangementsdetalj med OpenStreetMap-kart, kartmarkør og veibeskrivelse" /><br />Detaljer med kart</td>
    <td width="50%"><img src="docs/media/opprett.png" width="100%" alt="Skjema for nytt arrangement med forhåndsvisning" /><br />Nytt arrangement</td>
  </tr>
</table>

### Se appen i bruk

Klikk på videoen for å åpne omvisningen.

<p align="center">
  <a href="docs/media/mobil-omvisning.mp4">
    <img src="docs/media/mobil-omvisning.gif" width="280" alt="Klikk for å se videoen av Møteplass på mobil" />
  </a>
</p>

Møteplass kan legges på hjemskjermen og åpnes som en app: velg **Legg til på Hjem-skjerm** i delemenyen i Safari, eller **Legg til på startsiden** i menyen i Chrome.

Skjermbildene viser eksempeldata.

## Funksjoner

**For alle**
- Se, søke i og filtrere arrangementer
- Se neste arrangement øverst, med nedtelling
- Se arrangementene på et lettlest OpenStreetMap-kart med tydelige markører
- Velg en kategori fra de samme kategoriene som brukes i oversikten
- Få adresseforslag som kan velges med tastatur
- Få veibeskrivelse, legge i kalender og dele

**Med innlogging**
- Melde seg på og av
- Opprette, redigere og slette arrangementer
- Legge ved eget bilde. Uten bilde vises et stemningsbilde som passer temaet
- Profil med egne arrangementer og påmeldinger
- Klokkeslett på arrangementer
- Sanntidsoppdateringer når noen melder seg på
- Antall plasser, med venteliste når det er fullt

## Teknologi

React, React Router, Vite, Leaflet · Node.js, Express 5 · MongoDB, Mongoose · Google OAuth 2.0, JWT · Socket.IO · Vitest, Testing Library, Supertest · GitHub Actions, CodeQL, Dependabot · Render

## Kjør lokalt

Krever Node.js 22, MongoDB og Google OAuth-klient.

### Med npm

```bash
npm install
npm install --prefix server
npm install --prefix client
```

Opprett `server/.env` fra [.env.example](server/.env.example):

```bash
cp server/.env.example server/.env
```

Rediger `server/.env` med dine Google OAuth-verdier, så start:

```bash
npm run dev
```

Frontend: `http://localhost:5173` | Backend: `http://localhost:3000`

### Tester

```bash
npm test                      # alt
npm test --prefix server      # bare serveren
npm test --prefix client      # bare klienten
npm run lint --prefix client
```

Servertestene laster ned MongoDB første gang de kjøres. GitHub Actions kjører testene på hver pull request.

### Med Docker

```bash
docker-compose up
```

Samme som over, men MongoDB kjører i container. Se [docker-compose.yml](docker-compose.yml).

Frontend: `http://localhost:5173` | Backend: `http://localhost:3000`

## Sikkerhet og arkitektur

- **JWT i httpOnly-cookie** – Tokenet kan ikke leses av JavaScript
- **Tilgangskontroll på serveren** – Bare arrangøren eller admin kan endre et arrangement
- **Vernet Google-innlogging** – Svaret fra Google godtas bare i nettleseren som startet innloggingen
- **Content-Security-Policy** – Nettleseren laster bare innhold fra kildene appen bruker
- **Grenser for forsøk** – Gjentatte mislykkede innlogginger og store mengder endringer stoppes
- **Validering** – Serveren sjekker alle felt, og at opplastede bilder faktisk er bilder
- **Automatiske sjekker** – CodeQL leter etter sårbarheter i koden, og sårbare pakker stopper i CI
- **Bilder uten skjulte data** – Bilder krympes i nettleseren, og GPS-posisjon fjernes

Les mer i [sikkerhetspolicyen](SECURITY.md).

Se [arkitekturdokumentet](docs/ARCHITECTURE.md) for UML-diagrammer og designbeslutninger.

## Ressurser

- **[API-dokumentasjon](docs/API.md)** – Alle endepunkter og eksempler
- **[Bidragsguide](CONTRIBUTING.md)** – Hvordan bidra til prosjektet
- **[Sikkerhetspolicy](SECURITY.md)** – Rapporter sårbarheter
- **[Endringslogg](CHANGELOG.md)** – Versjonhistorikk
- **[Lisens](LICENSE)** – MIT
- **[Stemningsbilder](client/src/assets/covers/README.md)** – CC0, laget med en bildemodell

Kartdata: © [OpenStreetMap-bidragsytere](https://www.openstreetmap.org/copyright)
