# Sikkerhetsgjennomgang

**[README](../README.md)** | **[Sikkerhetspolicy](../SECURITY.md)** | **[Arkitektur](ARCHITECTURE.md)**

Gjennomgått 27. desember 2026 ved å lese koden, kjøre tester og søke i git-historikken. Den kjørende nettsiden er ikke angrepet, og dette er ikke en uavhengig sikkerhetstest.

## Funnet og rettet

| Funn | Hva kunne skje | Løsning |
|---|---|---|
| Socket.IO-forbindelser levde videre etter utlogging og sletting av konto | En åpen fane eller en kopiert token fikk fortsatt oppdateringer med navn på deltakere | Serveren lukker brukerens forbindelser med en gang |
| `localhost` var godkjent opprinnelse også i produksjon | Et program på brukerens egen maskin fikk et unntak det ikke trengte | Lokale adresser godtas bare under utvikling |
| En ødelagt cookie ga serverfeil ved utlogging | Brukeren kunne ikke logge ut, og tokenet virket videre | Ødelagte cookies stopper ikke lenger forespørselen |

Testene for funnene ligger i `socket.test.js`, `security.test.js` og `profile.test.js`.

## Hva som er sjekket

| Tema | Resultat |
|---|---|
| Tilgang | Serveren sjekker eier eller admin før endring og sletting. Å bytte ID i adressen gir ikke tilgang |
| Databasespørringer (NoSQL) | Felt må være tekst, tall eller dato før de brukes. ID-er må ha riktig format |
| Skript i tekstfelt (XSS) | React viser teksten som tekst. CSP stopper fremmede skript |
| API | Endringer er begrenset per IP-adresse. E-post vises ikke til andre |
| Cookies og HTTPS | `httpOnly`, `SameSite=Lax` og `Secure` i produksjon |
| Nøkler i git | Ingen ekte nøkler funnet, bare eksempelverdier. Gitleaks sjekker nå hele historikken i CI |
| KI | Appen bruker ikke KI |

## Gjenstår

- Lesing av arrangementer har ingen grense per IP-adresse.
- Hendelser sendes til alle innloggede, ikke bare dem som ser på arrangementet.

## Kilder

- [OWASP API Security Top 10](https://owasp.org/API-Security/)
- [PortSwigger Web Security Academy](https://portswigger.net/web-security): gratis øvelser for de fleste angrepene i tabellen
- [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/): en øvingsbutikk det er lov å angripe
- [Gitleaks](https://github.com/gitleaks/gitleaks): leter etter nøkler i git-historikken
- Videoer: «Vibe Coding Has a Security Problem» (Chris Raroque), «Broken Access Control» (Rana Khalil), «SQL Injection» (Computerphile), «XSS Explained» (PwnFunction), «Securing Systems» (Harvard CS50)

Test bare dine egne prosjekter.
