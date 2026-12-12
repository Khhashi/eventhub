# Slik bruker du API-et

API-et lar nettsiden hente og endre informasjon i Møteplass.

**Adresse:** `https://eventmeeting-f3eu.onrender.com/api` i produksjon eller `http://localhost:3000/api` lokalt.  
Forespørsler og svar bruker JSON. Datoer følger ISO 8601 i UTC.

## Sjekk om appen kjører

`GET /health` svarer med `{ "status": "ok" }` når appen kjører.

## Innlogging

Etter innlogging får du et JWT som varer i 7 dager. Etter Google-innlogging lagres det i en `httpOnly`-cookie som JavaScript ikke kan lese. API-et godtar også en token i `Authorization: Bearer <token>`.

| Metode | Adresse | Krever innlogging | Hva den gjør |
|---|---|---|---|
| GET | `/auth/google` | Nei | Starter Google-innlogging |
| GET | `/auth/google/callback` | Nei | Tar imot svaret fra Google. Svaret må komme fra samme nettleser som startet innloggingen |
| POST | `/auth/register` | Nei | Lager konto med `name`, `email` og `password`. Passordet må ha minst 8 tegn |
| POST | `/auth/login` | Nei | Logger inn med `email` og `password` |
| POST | `/auth/logout` | Nei | Sletter innloggings-cookien. Svarer `204` |
| GET | `/auth/me` | Ja | Viser `_id`, `name`, `email`, `role` og `picture` for den som er logget inn |
| GET | `/auth/profile` | Ja | Viser brukeren, arrangementer brukeren har laget og arrangementer brukeren er meldt på |
| PUT | `/auth/profile/picture` | Ja | Legger til eller endrer profilbilde. Se [Bilder](#bilder) |
| DELETE | `/auth/profile/picture` | Ja | Fjerner profilbildet. Svarer `204` |

`register` og `login` svarer med `_id`, `name`, `email`, `role`, `picture` og `token`.

## Arrangementer

| Metode | Adresse | Hvem kan bruke den | Hva den gjør |
|---|---|---|---|
| GET | `/events` | Alle | Viser alle arrangementer sortert etter dato |
| GET | `/events/:id` | Alle | Viser ett arrangement |
| GET | `/events/:id/image` | Alle | Henter bildet. Svarer `404` hvis arrangementet ikke har bilde |
| POST | `/events` | Arrangør eller admin | Lager et arrangement. Svarer `201` |
| PUT | `/events/:id` | Arrangøren eller admin | Endrer feltene du sender inn |
| DELETE | `/events/:id` | Arrangøren eller admin | Sletter arrangementet |
| POST | `/events/:id/register` | Innlogget bruker | Melder brukeren på. Svarer `400` hvis brukeren allerede er påmeldt eller arrangementet er over |
| POST | `/events/:id/unregister` | Innlogget bruker | Melder brukeren av |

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

`imageUpdatedAt` finnes bare hvis arrangementet har et bilde. Legg tidspunktet til bildeadressen, for eksempel `/events/:id/image?v=1796856124823`, for å hente et nytt bilde etter at det er byttet.

`attendees` viser påmeldte i riktig rekkefølge. Hvis arrangementet har `capacity`, får de første plass. Resten står på venteliste. Når noen melder seg av, får neste person plass.

### Felter når du lager eller endrer et arrangement

| Felt | Krav |
|---|---|
| `title` | Tekst på maks 120 tegn. Må være unik når arrangementet lages |
| `description` | Tekst på maks 5000 tegn |
| `date` | Må være en gyldig dato |
| `time` | Valgfritt. Lokal tid i formatet `TT:MM`. Send tom tekst for å fjerne den |
| `location` | Tekst på maks 200 tegn |
| `capacity` | Valgfritt helt tall fra 1 til 10000. `null` betyr at det ikke er noen grense |
| `category` | Tekst på maks 60 tegn. Bruk `Music`, `Tech`, `Sports` eller en egen kategori |
| `image` | Valgfritt. Når du endrer: utelat feltet for å beholde bildet, eller send `null` for å fjerne det |

### Bilder

Send bilder som en data-URL, for eksempel `data:image/jpeg;base64,...`. JPEG, PNG og WebP godtas. Maks størrelse er 2 MB. Serveren sjekker at innholdet stemmer med filtypen.

## Feilsvar

Feilmeldinger har formen `{ "message": "..." }`.

| Status | Betyr |
|---|---|
| 400 | Ugyldige data i forespørselen |
| 401 | Du er ikke logget inn, eller innloggingen har gått ut |
| 403 | Du mangler tilgang, eller forespørselen kommer fra et ukjent nettsted |
| 404 | Innholdet finnes ikke |
| 429 | Du har sendt for mange forespørsler |
| 500 | Det skjedde en uventet feil på serveren |

## Grenser for forespørsler

Grensene gjelder for hver 15-minuttersperiode:

- Høyst 10 mislykkede innlogginger per IP-adresse og e-postadresse.
- Høyst 300 endringer (`POST`, `PUT`, `DELETE`) per IP-adresse.

Forespørsler som bare leser data, har ingen grense.

## Oppdateringer med en gang

Socket.IO krever innlogging. Serveren sender disse hendelsene til alle som er koblet til:

| Hendelse | Innhold |
|---|---|
| `eventCreated` | Det nye arrangementet |
| `eventUpdated` | Det endrede arrangementet |
| `eventDeleted` | ID-en til arrangementet som ble slettet |
| `eventRegistrationUpdated` | Arrangementet med oppdatert liste over påmeldte |
