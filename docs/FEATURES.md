# Funksjoner og sikkerhet

**[README](../README.md)** | **[Kom i gang](DEVELOPMENT.md)** | **[Arkitektur](ARCHITECTURE.md)** | **[API](API.md)**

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

## Sikkerhet

- Innloggingstokenet ligger i en cookie som JavaScript ikke kan lese.
- Bare arrangøren eller en admin kan endre eller slette et arrangement.
- Google-innloggingen godtar bare svaret i nettleseren som startet innloggingen.
- Nettleseren kan bare laste innhold fra godkjente kilder.
- Utlogging stopper alle brukerens tokens og åpne forbindelser.
- Appen begrenser hvor mange endringer som kan gjøres fra samme IP-adresse.
- Serveren sjekker feltene og bildefilene som lastes opp.
- Bilder endres i nettleseren slik at GPS-posisjon og andre skjulte data fjernes.
- CodeQL ser etter sikkerhetsfeil. CI stopper hvis den finner alvorlig sårbare pakker.

Les [sikkerhetsgjennomgangen](SECURITY-REVIEW.md) for å se hva som er funnet og rettet. Se [sikkerhetspolicyen](../SECURITY.md) for hvordan du melder fra om sikkerhetsfeil.
