import { createElement, useEffect, useRef, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import {
  CalendarDaysIcon,
  PlusIcon,
  UserCircleIcon,
  ArrowLeftOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
} from "@heroicons/react/24/outline"
import Logo from "./Logo"
import { roleLabel } from "../utils/events"
import { LoginDrawer } from "../pages/Login"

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
  const location = useLocation()
  const { pathname } = location
  const isPastHero = usePastHero()
  const [loginOpen, setLoginOpen] = useState(false)
  const [loginFrom, setLoginFrom] = useState(null)
  const [loginFromMenu, setLoginFromMenu] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuClosing, setMenuClosing] = useState(false)
  const menuRef = useRef(null)
  const menuCloseTimerRef = useRef(null)

  useEffect(() => {
    const dialog = menuRef.current
    if (menuOpen && dialog && !dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal()
      else dialog.setAttribute("open", "")
    }
    if (!menuOpen && dialog?.open) {
      if (typeof dialog.close === "function") dialog.close()
      else dialog.removeAttribute("open")
    }
    return () => window.clearTimeout(menuCloseTimerRef.current)
  }, [menuOpen])

  const closeMenu = (afterClose) => {
    if (menuClosing) return
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    if (reduceMotion) {
      setMenuOpen(false)
      afterClose?.()
      return
    }
    setMenuClosing(true)
    menuCloseTimerRef.current = window.setTimeout(() => {
      setMenuOpen(false)
      setMenuClosing(false)
      afterClose?.()
    }, 220)
  }

  const openLoginFor = (from) => {
    setLoginFromMenu(true)
    setLoginFrom(from)
    closeMenu(() => setLoginOpen(true))
  }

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

        <div className="navbar__actions">
          {user ? (
            <Link to="/create" className="navbar__create-trigger">
              <PlusIcon aria-hidden="true" />
              <span>Opprett</span>
            </Link>
          ) : (
            <button
              type="button"
              className="navbar__create-trigger"
              onClick={() => {
                setLoginFromMenu(false)
                setLoginFrom({ pathname: "/create", search: "", hash: "" })
                setLoginOpen(true)
              }}
            >
              <PlusIcon aria-hidden="true" />
              <span>Opprett</span>
            </button>
          )}
          <button
            type="button"
            className="navbar__menu-trigger"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Bars3Icon aria-hidden="true" />
            <span>Meny</span>
          </button>
        </div>
      </div>
      <dialog
        ref={menuRef}
        className={`navigation-drawer${menuClosing ? " navigation-drawer--closing" : ""}`}
        aria-labelledby="navigation-drawer-title"
        onCancel={(event) => {
          event.preventDefault()
          closeMenu()
        }}
        onClick={(event) => {
          if (event.target === menuRef.current) closeMenu()
        }}
      >
        <div className="navigation-drawer__header">
          <div>
            <span className="navigation-drawer__eyebrow">Møteplass</span>
            <h2 id="navigation-drawer-title">Meny</h2>
          </div>
          <button type="button" className="navigation-drawer__close" aria-label="Lukk menyen" onClick={() => closeMenu()}>
            <XMarkIcon aria-hidden="true" />
          </button>
        </div>
        {user && (
          <div className="navigation-drawer__identity">
            <span className="navigation-drawer__avatar" aria-hidden="true">
              {(user.name || "M").trim().charAt(0).toLocaleUpperCase("nb-NO")}
            </span>
            <span><strong>{user.name}</strong><small>{roleLabel(user.role)}</small></span>
          </div>
        )}
        <nav className="navigation-drawer__links" aria-label="Hovedmeny">
          {links.map(({ to, label, icon }) => (
            <Link
              key={to}
              to={to}
              aria-current={pathname === to ? "page" : undefined}
              onClick={(event) => {
                if (to === "/login") {
                  event.preventDefault()
                  openLoginFor(location)
                  return
                }
                if (!user && (to === "/profile" || to === "/create")) {
                  event.preventDefault()
                  openLoginFor({ pathname: to, search: "", hash: "" })
                  return
                }
                closeMenu()
              }}
            >
              {createElement(icon, { "aria-hidden": true })}
              <span>{label}</span>
              <span className="navigation-drawer__arrow" aria-hidden="true">›</span>
            </Link>
          ))}
        </nav>
        {user && (
          <button className="navigation-drawer__logout" type="button" onClick={() => {
            closeMenu(onLogout)
          }}>
            <ArrowLeftOnRectangleIcon aria-hidden="true" />
            Logg ut
          </button>
        )}
      </dialog>
      {loginOpen && !user && (
        <LoginDrawer
          from={loginFrom || location}
          backLabel={loginFromMenu ? "Tilbake til meny" : "Tilbake"}
          onBack={() => {
            setLoginOpen(false)
            setLoginFrom(null)
            if (loginFromMenu) setMenuOpen(true)
            setLoginFromMenu(false)
          }}
          onClose={() => {
            setLoginOpen(false)
            setLoginFrom(null)
            setLoginFromMenu(false)
          }}
        />
      )}
    </header>
  )
}
