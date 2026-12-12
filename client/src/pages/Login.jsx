import { Link, useLocation } from "react-router-dom"
import { createElement } from "react"
import { loginWithGoogle } from "../api/auth"
import { PAGE_PHOTOS } from "../utils/cover"
import MessagePage from "../components/MessagePage"
import { CalendarDaysIcon, MapPinIcon, UserGroupIcon } from "@heroicons/react/24/outline"

const BENEFITS = [
  [UserGroupIcon, "Meld deg på og se hvem andre som kommer"],
  [CalendarDaysIcon, "Lag dine egne arrangementer"],
  [MapPinIcon, "Finn det som skjer i nærheten"],
]

export default function Login() {
  const location = useLocation()

  const handleGoogleLogin = () => {
    const from = location.state?.from
    if (from?.pathname?.startsWith("/") && !from.pathname.startsWith("//")) {
      const returnTo = `${from.pathname}${from.search || ""}${from.hash || ""}`
      sessionStorage.setItem("eventhub:returnTo", returnTo)
    }

    loginWithGoogle()
  }

  return (
    <MessagePage
      calm
      photos={PAGE_PHOTOS.login}
      title="Logg inn og bli med"
      text="Bruk Google-kontoen din. Første gang lager vi en profil til deg."
    >
      <button type="button" className="button-primary" onClick={handleGoogleLogin}>
        Logg inn med Google
      </button>
      <ul className="benefits">
        {BENEFITS.map(([icon, label]) => (
          <li key={label}>
            {createElement(icon, { "aria-hidden": true })}
            {label}
          </li>
        ))}
      </ul>
      <Link to="/events" className="text-button">Se arrangementene uten å logge inn</Link>
    </MessagePage>
  )
}
