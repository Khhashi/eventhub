# Møteplass – Arkitektur

Dette dokumentet beskriver hvordan Møteplass er bygget, og hvorfor. Det er ment for utviklere som vil forstå systemet før de leser koden.

## Grensesnitt

Skjermbildene viser eksempeldata.

<table>
  <tr>
    <td width="50%"><img src="media/forside.png" alt="Forsiden med neste arrangement" /><br />Forside</td>
    <td width="50%"><img src="media/arrangementer.png" alt="Arrangementer som bildefliser" /><br />Arrangementer</td>
  </tr>
  <tr>
    <td width="50%"><img src="media/arrangementsdetaljer.png" alt="Detaljside med bilde og påmelding" /><br />Detaljer</td>
    <td width="50%"><img src="media/mobil-forside.png" alt="Forsiden på mobil" width="240" /><br />Mobil</td>
  </tr>
</table>

## 1. Kontekst og mål

Møteplass er et sted der folk kan finne arrangementer og samles. Arrangører lager arrangementer, og andre kan melde seg på. Endringer vises med en gang hos alle som har siden åpen.

**Mål**
- Endringer skal vises i sanntid uten at brukeren må laste siden på nytt.
- Bare den som har laget et arrangement, eller en admin, kan endre eller slette det.
- Innlogging skal være trygg og enkel, med Google eller e-post og passord.
- Systemet skal kunne driftes gratis.

**Utenfor omfang**
- Betaling for billetter.
- Chat mellom deltakere.

## 2. Krav

| Type | Krav |
|---|---|
| Funksjonelt | Alle kan se arrangementer og detaljer uten å logge inn |
| Funksjonelt | Arrangører og admin kan opprette arrangementer |
| Funksjonelt | Eier eller admin kan endre og slette et arrangement |
| Funksjonelt | Innloggede brukere kan melde seg på og av |
| Funksjonelt | Arrangører kan legge ved ett bilde per arrangement |
| Funksjonelt | Profilside med egne og påmeldte arrangementer, og profilbilde |
| Ikke-funksjonelt | Sanntidsoppdatering via WebSocket (Socket.IO) |
| Ikke-funksjonelt | Passord hashes med bcrypt, token lagres i httpOnly-cookie |
| Ikke-funksjonelt | Content-Security-Policy, andre sikkerhetsheadere og CORS med liste over tillatte domener |
| Ikke-funksjonelt | Alle funksjoner virker på mobil, med berøring og på skjermer ned til 320 piksler |
| Ikke-funksjonelt | Grenser for innloggingsforsøk og endringer |
| Ikke-funksjonelt | Ingen hemmeligheter i koden, kun miljøvariabler |

## 3. Systemkontekst

```mermaid
flowchart LR
    Bruker([Bruker]) -->|nettleser| App[Møteplass<br/>Express + React]
    App -->|Mongoose| DB[(MongoDB)]
    App -->|OAuth 2.0| Google[Google-innlogging]
    App <-->|Socket.IO| Bruker
    Bruker -->|adresseforslag, kart og stedsoppslag| Kartverket[Kartverket]
    Bruker -->|reserve for stedsoppslag| OSM[OpenStreetMap]
    Cron[cron-job.org] -->|ping| App
```

Express serverer både API-et (`/api/*`) og den bygde React-appen (`client/dist`) fra samme tjeneste. Alle andre stier returnerer `index.html`, slik at React Router tar over.

Klienten henter adresseforslag fra Kartverket. Kartet bruker Kartverkets topografiske gråtonekart i Norge og OpenStreetMap som bakgrunn for resten av verden. Arrangementssteder vises med blå markører med dato eller antall arrangementer, og infokortet viser arrangementene på valgt sted. OpenStreetMap/Nominatim finner steder i utlandet og steder Kartverket ikke har treff på. Disse forespørslene gjøres fra nettleseren, separat fra appens API.

## 4. Komponenter og lag

```mermaid
flowchart TB
    subgraph Client[client – React + Vite]
        Pages[pages<br/>EventList, EventDetails, CreateEvent, EditEvent, Profile, Login]
        Comp[components<br/>EventsMap, EventCover, ImagePicker, Navbar]
        Hooks[hooks<br/>useAuth, useCoordinates]
        Api[api<br/>http, auth, events, places, socket]
        Pages --> Comp --> Hooks
        Pages --> Api
        Hooks --> Api
    end
    subgraph Server[server – Express]
        Routes[routes<br/>authRoutes, eventRoutes]
        MW[middleware<br/>security, protect, authorize, validateId, errorHandler]
        Ctrl[controllers<br/>authController, eventController]
        Models[models<br/>User, Event]
        Socket[socket.js]
        Routes --> MW --> Ctrl --> Models
        Ctrl --> Utils[utils<br/>validateEvent, image, oauthState]
        Ctrl -->|emit| Socket
    end
    Api -->|REST| Routes
    Api <-->|WebSocket| Socket
```

| Del | Ansvar |
|---|---|
| **routes** | Kobler URL og HTTP-metode til riktig middleware og controller |
| **middleware** | `protect` leser JWT fra Bearer-header eller cookie. `authorize` sjekker rolle. `security` setter sikkerhetsheadere og grenser. `validateId` avviser ugyldige ID-er. `errorHandler` gir felles feilsvar uten interne detaljer |
| **controllers** | Forretningslogikk: eiersjekk, påmelding og sending av sanntidshendelser |
| **models** | Mongoose-skjemaer, validering og passord-hashing |
| **socket.js** | Verifiserer JWT ved tilkobling og sender hendelser til klientene |
| **client/api** | All kommunikasjon med serveren er samlet her, så sidene ikke kjenner til URL-er |
| **client/components** | Gjenbrukbare grensesnittdeler, blant annet toppmeny, kart, bilder og adresseforslag |
| **client/utils/cover.js** | Velger stemningsbilde ut fra tittel og kategori |

## UML-diagrammer

Diagrammene er laget i Mermaid slik at de kan vises direkte på GitHub. De beskriver datamodellen og påmeldingsflyten, ikke alle komponentene. Bruk forstørrelsesknappen ved et diagram for å zoome inn.

### Klassediagram: bruker og arrangement

Mongoose lagrer referansen til arrangøren i `createdBy` og referanser til påmeldte brukere i `attendees`. En bruker kan arrangere og delta på flere arrangementer.

```mermaid
classDiagram
    direction LR
    class User {
        ObjectId _id
        String name
        String email
        String password
        String role
        String googleId
        String picture
        Date createdAt
        Date updatedAt
        matchPassword(enteredPassword)
    }
    class Event {
        ObjectId _id
        String title
        String description
        Date date
        String time
        String location
        String category
        Number capacity
        String image
        Date imageUpdatedAt
        ObjectId createdBy
        ObjectId[] attendees
        Date createdAt
        Date updatedAt
    }
    User "1" <-- "0..*" Event : createdBy
    User "0..*" <-- "0..*" Event : attendees
```

### Sekvensdiagram 1: påmelding til arrangement

Påmeldingen er delt i to diagrammer for å gjøre teksten lettere å lese. Først kontrolleres og lagres påmeldingen. Bare innloggede brukere kan melde seg på.

```mermaid
sequenceDiagram
    participant Klient as React
    participant API as Express
    participant DB as MongoDB

    Klient->>API: POST /api/events/:id/register (JWT)
    API->>API: Kontroller innlogging
    alt Manglende eller ugyldig innlogging
        API-->>Klient: 401 – logg inn
    else Innlogget
        API->>DB: Hent arrangement
        alt Arrangementet finnes ikke
            API-->>Klient: 404 – ikke funnet
        else Arrangementet er over
            API-->>Klient: 400 – over
        else Brukeren er allerede påmeldt
            API-->>Klient: 400 – allerede påmeldt
        else Gyldig påmelding
            API->>DB: Legg til bruker i attendees i én operasjon
            API->>DB: Hent oppdaterte brukerdata
            Note over API: Send sanntidsvarsel (se diagram 2)
            API-->>Klient: 200 – oppdatert arrangement
        end
    end
```

### Sekvensdiagram 2: sanntidsoppdatering

Når påmeldingen er lagret og Socket.IO er tilgjengelig, sender serveren et varsel før API-svaret. Tilkoblede, innloggede klienter som viser arrangementslisten, henter listen på nytt.

```mermaid
sequenceDiagram
    participant API as Express
    participant Socket as Socket.IO
    participant Klient as Innlogget klient
    participant DB as MongoDB

    API->>Socket: eventRegistrationUpdated
    Socket-->>Klient: eventRegistrationUpdated
    Klient->>API: GET /api/events
    API->>DB: Hent arrangementer
    DB-->>API: Arrangementsdata
    API-->>Klient: Oppdatert liste
```

## 5. Tilgangsstyring

| Handling | Krever |
|---|---|
| Se arrangementer | Ingenting |
| Opprette arrangement | Innlogget med rollen `organizer` eller `admin` |
| Endre eller slette | Innlogget og eier av arrangementet, eller `admin` |
| Melde seg på eller av | Innlogget |

Roller: `user`, `organizer` og `admin`. Nye brukere via Google får rollen `organizer`. Brukere som registrerer seg med e-post får rollen `user`.

Rollesjekken skjer i middleware (`authorize`). Eiersjekken skjer i controlleren, fordi den krever at arrangementet er hentet fra databasen først.

## 6. Innlogging og sanntidsflyt

**Innlogging med Google**

```mermaid
sequenceDiagram
    actor Bruker
    participant C as React
    participant S as Express
    participant G as Google
    participant DB as MongoDB

    Bruker->>C: Logg inn med Google
    C->>S: GET /api/auth/google
    S-->>Bruker: Sett engangsverdi (state) i cookie og redirect til Google
    Bruker->>G: Godkjenner
    G-->>S: /api/auth/google/callback?code=...&state=...
    S->>S: Sammenlign state med cookien
    S->>G: Bytt code mot token og verifiser id_token
    S->>DB: Finn eller opprett bruker
    S-->>Bruker: Sett httpOnly-cookie (JWT, 7 dager) og redirect til /events
```

**Sanntid når et arrangement endres**

```mermaid
sequenceDiagram
    actor A as Arrangør
    actor B as Annen bruker
    participant S as Express
    participant DB as MongoDB
    participant IO as Socket.IO

    B->>IO: Kobler til (JWT verifiseres)
    A->>S: PUT /api/events/:id
    S->>S: protect + eiersjekk
    S->>DB: Lagre endring
    S->>IO: emit("eventUpdated", arrangement)
    IO-->>B: eventUpdated
    B->>B: Oppdaterer listen uten ny innlasting
```

Serveren sender `eventCreated`, `eventUpdated`, `eventDeleted` og `eventRegistrationUpdated`.

## 7. Datamodell

```mermaid
erDiagram
    USER ||--o{ EVENT : "oppretter"
    USER }o--o{ EVENT : "melder seg på"
    USER {
        ObjectId _id
        string name
        string email "unik"
        string password "bcrypt, valgfri"
        string role "user | organizer | admin"
        string googleId
        string picture
        date createdAt
    }
    EVENT {
        ObjectId _id
        string title
        string description
        date date
        string time "lokal tid på stedet"
        string location
        string category
        number capacity
        string image "hentes ikke med i lister"
        date imageUpdatedAt
        ObjectId createdBy
        ObjectId[] attendees
        date createdAt
    }
```

Påmeldte lagres som en liste med bruker-ID-er direkte i arrangementet. Det gjør det raskt å vise antall og deltakere, siden alt hentes i ett oppslag.

## 8. Designbeslutninger

**ADR-1: Én tjeneste for API og frontend**
- *Valg:* Express serverer den bygde React-appen.
- *Alternativ:* Frontend og backend som to separate tjenester.
- *Hvorfor:* Én gratis tjeneste på Render i stedet for to. Samme domene gjør at cookies fungerer uten ekstra CORS-oppsett.

**ADR-2: JWT i httpOnly-cookie**
- *Valg:* Tokenet lagres i en cookie som JavaScript ikke kan lese.
- *Alternativ:* Token i localStorage.
- *Hvorfor:* Et XSS-angrep kan ikke stjele tokenet. Serveren godtar også Bearer-header, som gjør API-et enkelt å teste.

**ADR-3: Socket.IO for sanntid**
- *Valg:* Serveren sender hendelser når data endres.
- *Alternativ:* At klienten spør serveren med jevne mellomrom (polling).
- *Hvorfor:* Endringer vises med en gang, og det blir færre unødvendige forespørsler.

**ADR-4: MongoDB med innebygde lister**
- *Valg:* Deltakere lagres som en liste i arrangementet.
- *Alternativ:* Egen samling for påmeldinger.
- *Hvorfor:* Enkelt og raskt å lese. Det passer så lenge arrangementene ikke har tusenvis av deltakere.

**ADR-5: cron-job.org mot kaldstart**
- *Valg:* Pinge appen hvert 10. minutt på hverdager kl. 07–20.
- *Alternativ:* Betalt plan hos Render.
- *Hvorfor:* Render sin gratisplan sover etter 15 minutter. Pingen holder appen våken når den mest sannsynlig besøkes.

**ADR-6: Bilder i eget endepunkt**
- *Valg:* Arrangementsbildet lagres i MongoDB, men hentes fra `/api/events/:id/image`.
- *Alternativ:* Sende bildet med i listen, eller bruke en fillagringstjeneste.
- *Hvorfor:* Listen forblir liten, og nettleseren kan mellomlagre bildene. Det krever ingen ny tjeneste.

**ADR-7: Kart fra Kartverket**
- *Valg:* Kartverkets gråtonekart vises i Norge, med OpenStreetMap som kartbakgrunn for resten av verden. Adresser og stedsnavn hentes fra Kartverket; OpenStreetMap/Nominatim brukes som reserve.
- *Alternativ:* Kartverkets fargekart, OpenStreetMap til alt eller en betalt karttjeneste.
- *Hvorfor:* Gråtonene lar de blå arrangementsmarkørene synes tydeligere, samtidig som Kartverkets detaljerte norske kart og OpenStreetMaps globale dekning beholdes. Tjenestene krever ingen API-nøkkel.

**ADR-8: Stemningsbilder i appen**
- *Valg:* Et utvalg CC0-bilder følger med appen og velges ut fra tema.
- *Alternativ:* Hente bilder fra en bildetjeneste.
- *Hvorfor:* Ingen nøkler, ingen sporing og ingen ekstern tjeneste som kan falle ut.

**ADR-9: Installerbar nettside i stedet for egen mobilapp**
- *Valg:* Nettsiden har et manifest og ikoner, så den kan legges på hjemskjermen.
- *Alternativ:* Egne apper for iOS og Android.
- *Hvorfor:* Én kodebase og samme funksjoner overalt. Appen krever nett, siden påmeldinger må være oppdatert.

**ADR-10: Én liste for påmeldte og venteliste**
- *Valg:* Påmeldingene lagres i rekkefølge, og de første opp til `capacity` har plass.
- *Alternativ:* Egen liste for dem som venter.
- *Hvorfor:* Den neste rykker opp av seg selv når noen melder seg av, og to som melder seg på samtidig kan ikke få samme plass.

## 9. Testing

- **Server:** Vitest og Supertest mot en MongoDB i minnet (`mongodb-memory-server`). Testene dekker innlogging, arrangementer, bilder, profil, tilgang og sikkerhetsreglene. Google etterlignes i testene.
- **Klient:** Vitest og Testing Library. Testene dekker sider, skjemaer, kart, stedsoppslag, bildevalg, kalenderfil og `useAuth`.
- **GitHub Actions:** [`ci.yml`](../.github/workflows/ci.yml) kjører testene, lint, bygg og `npm audit`, og starter Docker-imaget mot MongoDB. [`codeql.yml`](../.github/workflows/codeql.yml) leter etter sårbarheter.

## 10. Begrensninger og videre arbeid

- **Sanntid til alle:** Hendelser sendes til alle tilkoblede. Rommene `event:<id>` opprettes, men brukes ikke ennå. Neste steg er å sende bare til dem som ser på arrangementet.
- **Bilder i databasen:** Bildene lagres som base64 i MongoDB (maks 2 MB). En fillagringstjeneste ville vært bedre ved flere brukere.
- **Store deltakerlister:** Innebygde lister blir tunge ved svært mange påmeldte.
- **Kaldstart:** Utenom hverdager 07–20 kan første besøk ta opptil ett minutt.
