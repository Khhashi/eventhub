import { createElement } from "react"
import { Link, useLocation } from "react-router-dom"
import {
  CalendarDaysIcon,
  PlusIcon,
  UserCircleIcon,
  ArrowLeftOnRectangleIcon,
} from "@heroicons/react/24/outline"
import { roleLabel } from "../utils/events"

export default function Navbar({ user, onLogout }) {
  const { pathname } = useLocation()

  const links = [
    { to: "/events", label: "Arrangementer", compact: "Arrangement", icon: CalendarDaysIcon },
    { to: "/profile", label: "Profil", compact: "Profil", icon: UserCircleIcon },
    !user && { to: "/login", label: "Logg inn", compact: "Logg inn", icon: ArrowLeftOnRectangleIcon },
    { to: "/create", label: "Opprett arrangement", compact: "Nytt arrangement", icon: PlusIcon, create: true },
  ].filter(Boolean)

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/events" className="brand" aria-label="Møteplass">
          <img src="/favicon.svg" alt="" width="36" height="36" />
          <span>Møteplass</span>
        </Link>

        <nav className="navbar__links" aria-label="Hovedmeny">
          {links.map(({ to, label, compact, icon, create }) => (
            <Link
              key={to}
              to={to}
              className={create ? "navbar__create" : undefined}
              aria-label={label}
              aria-current={pathname === to ? "page" : undefined}
            >
              {createElement(icon, { className: "navbar__icon", "aria-hidden": true })}
              <span className="navbar__label">{label}</span>
              <span className="navbar__label-compact" aria-hidden="true">{compact}</span>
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
