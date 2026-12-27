import { Link } from "react-router-dom"

// Kort og ærlig om hvilke opplysninger Møteplass lagrer. Oppdater siden når appen begynner å lagre noe nytt.
export default function Privacy() {
  return (
    <div className="page privacy">
      <h1>Personvern</h1>
      <p className="lead">Møteplass er et hobbyprosjekt. Her står hva vi lagrer om deg, og hvordan du sletter det.</p>

      <h2>Hva vi lagrer</h2>
      <ul>
        <li>Navn, e-postadresse og profilbilde fra Google-kontoen din når du logger inn.</li>
        <li>Profilbilde du laster opp selv.</li>
        <li>Arrangementer du lager, med bilde, sted og tid.</li>
        <li>Hvilke arrangementer du er påmeldt.</li>
      </ul>

      <h2>Hvem som ser det</h2>
      <p>
        Innloggede brukere ser navn og profilbilde til de som er påmeldt et arrangement, og hvem som har laget det.
        E-postadressen din vises bare for deg selv. Besøkende som ikke er logget inn ser bare hvor mange som kommer.
      </p>

      <h2>Hvorfor</h2>
      <p>Vi bruker opplysningene bare for å logge deg inn, vise arrangementene og holde orden på påmeldingene.</p>

      <h2>Andre tjenester</h2>
      <ul>
        <li>Google, for innlogging.</li>
        <li>Render, der appen og databasen kjører.</li>
        <li>OpenStreetMap og Kartverket, som får adressen du søker på når et sted vises på kart.</li>
      </ul>

      <h2>Cookies</h2>
      <p>Vi bruker bare én cookie for å holde deg innlogget, og en kortvarig cookie mens du logger inn med Google. Ingen sporing og ingen reklame.</p>

      <h2>Hvor lenge</h2>
      <p>Opplysningene lagres til du sletter kontoen. Logger du ut, slutter innloggingen å virke med en gang.</p>

      <h2>Slett dataene dine</h2>
      <p>
        Gå til <Link to="/profile">profilen din</Link> og velg «Slett konto». Da slettes kontoen, arrangementene du har laget og påmeldingene dine for godt.
      </p>
    </div>
  )
}
