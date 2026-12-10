# API-dokumentasjon

Base-URL: `https://eventmeeting-f3eu.onrender.com/api` (produksjon) eller `http://localhost:3000/api` (lokalt)

Forespørsler og svar er JSON. Datoer er i ISO 8601-format (UTC).

## Status

`GET /health` svarer `{ "status": "ok" }` når appen kjører.

## Innlogging

Innlogging gir et JWT som varer i 7 dager. Nettleseren får det i en `httpOnly`-cookie etter Google-innlogging. API-et godtar også `Authorization: Bearer <token>`.

| Metode | Sti | Innlogging | Beskrivelse |
|---|---|---|---|
| GET | `/auth/google` | Nei | Sender brukeren til Google |
| GET | `/auth/google/callback` | Nei | Tar imot svaret fra Google. Krever `state` fra samme nettleser |
| POST | `/auth/register` | Nei | `{ name, email, password }`. Passordet må ha minst 8 tegn |
| POST | `/auth/login` | Nei | `{ email, password }` |
| POST | `/auth/logout` | Nei | Sletter cookien. Svarer `204` |
| GET | `/auth/me` | Ja | Innlogget bruker: `_id`, `name`, `email`, `role`, `picture` |
| GET | `/auth/profile` | Ja | `{ user, createdEvents, registeredEvents }` |
| PUT | `/auth/profile/picture` | Ja | `{ picture }`, se [Bilder](#bilder) |
| DELETE | `/auth/profile/picture` | Ja | Fjerner profilbildet. Svarer `204` |

`register` og `login` svarer med `_id`, `name`, `email`, `role`, `picture` og `token`.

## Arrangementer

| Metode | Sti | Krever | Beskrivelse |
|---|---|---|---|
| GET | `/events` | Ingenting | Liste med alle arrangementer, sortert på dato |
| GET | `/events/:id` | Ingenting | Ett arrangement |
| GET | `/events/:id/image` | Ingenting | Bildefilen, eller `404` når arrangementet ikke har bilde |
| POST | `/events` | `organizer` eller `admin` | Oppretter. Svarer `201` |
| PUT | `/events/:id` | Arrangøren eller `admin` | Endrer feltene som sendes inn |
| DELETE | `/events/:id` | Arrangøren eller `admin` | Sletter |
| POST | `/events/:id/register` | Innlogging | Melder på. Svarer `400` hvis brukeren allerede er påmeldt eller arrangementet er over |
| POST | `/events/:id/unregister` | Innlogging | Melder av |

### Eksempel på et arrangement

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "Fellestur i marka",
  "description": "Ta med niste og gode sko.",
  "date": "2026-12-14T00:00:00.000Z",
  "time": "18:00",
  "location": "Karl Johans gate 1, 0154 Oslo",
  "category": "Friluft",
  "imageUpdatedAt": "2026-12-09T22:42:04.823Z",
  "createdBy": { "_id": "...", "name": "Arrangør", "picture": "..." },
  "attendees": [{ "_id": "...", "name": "Deltaker", "picture": "..." }],
  "createdAt": "2026-12-09T22:42:04.823Z",
  "updatedAt": "2026-12-09T22:42:04.823Z"
}
```

`imageUpdatedAt` finnes bare når arrangementet har bilde. Legg tidspunktet til adressen, for eksempel `/events/:id/image?v=1796856124823`, så hentes et nytt bilde når det er byttet.

`attendees` er i påmeldt rekkefølge. Har arrangementet `capacity`, får de første plass, og resten står på venteliste. Når noen melder seg av, rykker den neste opp.

### Felter ved opprettelse og endring

| Felt | Krav |
|---|---|
| `title` | Tekst, maks 120 tegn. Må være unik ved opprettelse |
| `description` | Tekst, maks 5000 tegn |
| `date` | Gyldig dato |
| `time` | Valgfritt. Klokkeslett på stedet, `TT:MM`. Send tom tekst for å fjerne det |
| `location` | Tekst, maks 200 tegn |
| `capacity` | Valgfritt. Helt tall fra 1 til 10000. `null` betyr plass til alle |
| `category` | Tekst, maks 60 tegn. Appen bruker `Music`, `Tech`, `Sports` eller egen tekst |
| `image` | Valgfritt. Ved endring: utelat feltet for å beholde bildet, send `null` for å fjerne det |

### Bilder

Bilder sendes som data-URL: `data:image/jpeg;base64,...`. JPEG, PNG og WebP godtas, opptil 2 MB. Serveren sjekker at innholdet stemmer med filtypen.

## Feil

Alle feil har formen `{ "message": "..." }`.

| Status | Betyr |
|---|---|
| 400 | Noe i forespørselen er ugyldig |
| 401 | Ikke innlogget, eller innloggingen er utløpt |
| 403 | Mangler tilgang, eller forespørselen kommer fra et ukjent nettsted |
| 404 | Finnes ikke |
| 429 | For mange forespørsler |
| 500 | Uventet feil på serveren |

## Grenser

Grensene gjelder per 15 minutter:

- 10 mislykkede innlogginger per IP-adresse og e-post
- 300 endringer (`POST`, `PUT`, `DELETE`) per IP-adresse

Lesing er ikke begrenset.

## Sanntid

Socket.IO krever innlogging. Serveren sender disse hendelsene til alle tilkoblede:

| Hendelse | Innhold |
|---|---|
| `eventCreated` | Arrangementet |
| `eventUpdated` | Arrangementet |
| `eventDeleted` | ID-en til arrangementet |
| `eventRegistrationUpdated` | Arrangementet med påmeldte |
