import { createElement, useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import {
  CalendarDaysIcon,
  PlusIcon,
  UserCircleIcon,
  ArrowLeftOnRectangleIcon,
} from "@heroicons/react/24/outline"
import Logo from "./Logo"
import { roleLabel } from "../utils/events"

const MENU_HEIGHT = 84

// Menyen er gjennomsiktig oppå forsidebildet, og får bakgrunn når bildet er passert.
function usePastHero() {
  const [isPast, setIsPast] = useState(false)

  useEffect(() => {
    const update = () => {
      const hero = document.querySelector(".next-event")
      setIsPast(Boolean(hero) && hero.getBoundingClientRect().bottom < MENU_HEIGHT)
    }

    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  return isPast
}

export default function Navbar({ user, onLogout }) {
  const { pathname } = useLocation()
  const isPastHero = usePastHero()

  // Samme navn på alle skjermer. Bare plasseringen er forskjellig.
  const links = [
    { to: "/events", label: "Arrangementer", icon: CalendarDaysIcon },
    { to: "/profile", label: "Profil", icon: UserCircleIcon },
    !user && { to: "/login", label: "Logg inn", icon: ArrowLeftOnRectangleIcon },
    { to: "/create", label: "Opprett", icon: PlusIcon, create: true },
  ].filter(Boolean)

  return (
    <header className={`navbar${isPastHero ? " navbar--solid" : ""}`}>
      <div className="navbar__inner">
        <Link to="/events" className="brand" aria-label="Møteplass">
          <Logo />
          <span>møteplass</span>
        </Link>

        <nav className="navbar__links" aria-label="Hovedmeny">
          {links.map(({ to, label, icon, create }) => (
            <Link
              key={to}
              to={to}
              className={create ? "navbar__create" : undefined}
              aria-current={pathname === to ? "page" : undefined}
            >
              {createElement(icon, { className: "navbar__icon", "aria-hidden": true })}
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        {user && (
          <div className="navbar__user">
            <div className="navbar__identity">
              <strong>{user.name}</strong>
              <span>{roleLabel(user.role)}</span>
            </div>
            <button type="button" onClick={onLogout}>Logg ut</button>
          </div>
        )}
      </div>
    </header>
  )
}
