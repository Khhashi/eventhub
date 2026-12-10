import { useLocation } from "react-router-dom"
import { loginWithGoogle } from "../api/auth"
import { PAGE_PHOTOS } from "../utils/cover"
import MessagePage from "../components/MessagePage"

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
      photo={PAGE_PHOTOS.login}
      title="Logg inn for å delta"
      text="Når du er logget inn, kan du melde deg på arrangementer og lage dine egne."
    >
      <button type="button" className="button-primary" onClick={handleGoogleLogin}>
        Logg inn med Google
      </button>
    </MessagePage>
  )
}
