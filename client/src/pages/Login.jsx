import { Link, useLocation } from "react-router-dom"
import { createElement, useEffect, useRef, useState } from "react"
import { loginWithGoogle } from "../api/auth"
import { PAGE_PHOTOS } from "../utils/cover"
import MessagePage from "../components/MessagePage"
import { ArrowLeftIcon, CalendarDaysIcon, MapPinIcon, UserGroupIcon } from "@heroicons/react/24/outline"

const BENEFITS = [
  [UserGroupIcon, "Meld deg på og se hvem andre som kommer"],
  [CalendarDaysIcon, "Lag dine egne arrangementer"],
  [MapPinIcon, "Finn det som skjer i nærheten"],
]

export default function Login() {
  const location = useLocation()
  return <LoginPage from={location.state?.from} />
}

function LoginPage({ from }) {
  return (
    <MessagePage
      calm
      photos={PAGE_PHOTOS.login}
      title="Logg inn og bli med"
      text="Bruk Google-kontoen din. Første gang lager vi en profil til deg."
    >
      <LoginOptions from={from} />
    </MessagePage>
  )
}

function LoginOptions({ from, compact = false }) {
  const handleGoogleLogin = () => {
    if (from?.pathname?.startsWith("/") && !from.pathname.startsWith("//")) {
      const returnTo = `${from.pathname}${from.search || ""}${from.hash || ""}`
      sessionStorage.setItem("eventhub:returnTo", returnTo)
    }

    loginWithGoogle()
  }

  return (
    <>
      <button type="button" className="button-primary" onClick={handleGoogleLogin}>
        Logg inn med Google
      </button>
      <ul className={`benefits${compact ? " benefits--compact" : ""}`}>
        {BENEFITS.map(([icon, label]) => (
          <li key={label}>
            {createElement(icon, { "aria-hidden": true })}
            {label}
          </li>
        ))}
      </ul>
      {!compact && <Link to="/events" className="text-button">Se arrangementene uten å logge inn</Link>}
      <Link to="/personvern" className="text-button">Slik bruker vi opplysningene dine</Link>
    </>
  )
}

export function LoginDrawer({ from, onClose, onBack, backLabel = "Tilbake" }) {
  const dialogRef = useRef(null)
  const closeTimerRef = useRef(null)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal()
      else dialog.setAttribute("open", "")
    }
    return () => {
      window.clearTimeout(closeTimerRef.current)
      if (dialog?.open) {
        if (typeof dialog.close === "function") dialog.close()
        else dialog.removeAttribute("open")
      }
    }
  }, [])

  const close = (afterClose = onClose) => {
    if (closing) return
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    if (reduceMotion) {
      afterClose?.()
      return
    }
    setClosing(true)
    closeTimerRef.current = window.setTimeout(afterClose, 240)
  }

  return (
    <dialog
      ref={dialogRef}
      className={`login-drawer${closing ? " login-drawer--closing" : ""}`}
      aria-labelledby="login-drawer-title"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) close()
      }}
    >
      <div className="login-drawer__header">
        <div>
          <span className="login-drawer__eyebrow">Møteplass</span>
          <h2 id="login-drawer-title">Logg inn</h2>
        </div>
        <button className="login-drawer__close" type="button" onClick={close} aria-label="Lukk innloggingen">
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="login-drawer__body">
        <button
          className="login-drawer__back"
          type="button"
          onClick={() => close(onBack || onClose)}
        >
          <ArrowLeftIcon aria-hidden="true" />
          <span>{backLabel}</span>
        </button>
        <div className="login-drawer__intro">
          <div className="login-drawer__mark" aria-hidden="true"><span>m</span></div>
          <h3>Finn folk å gjøre ting med</h3>
          <p>Logg inn med Google for å bli med på arrangementer eller lage et eget.</p>
        </div>
        <LoginOptions from={from} compact />
      </div>
      <div className="login-drawer__footer">
        <span>Du kan også utforske arrangementene uten å logge inn.</span>
        <button className="login-drawer__continue" type="button" onClick={close}>Fortsett uten innlogging</button>
      </div>
    </dialog>
  )
}
