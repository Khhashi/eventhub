import {
  Routes,
  Route,
  useNavigate,
  useLocation,
  useNavigationType,
  Navigate,
} from "react-router-dom"
import { useCallback, useEffect, useLayoutEffect, useState } from "react"
import EventList from "./pages/EventList"
import CreateEvent from "./pages/CreateEvent"
import EditEvent from "./pages/EditEvent"
import EventDetails from "./pages/EventDetails"
import Login from "./pages/Login"
import Profile from "./pages/Profile"
import Privacy from "./pages/Privacy"
import NotFound from "./pages/NotFound"
import { getMe } from "./api/auth"
import Navbar from "./components/Navbar"

function ProtectedRoute({ user, authLoading, children }) {
  const location = useLocation()

  if (authLoading) {
    return <div className="page" role="status">Kontrollerer innlogging...</div>
  }

  return user ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: location }} replace />
  )
}

export default function App() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  // Huskes her, så oversikten vises med en gang når man går tilbake til den.
  const [events, setEvents] = useState(null)

  // Nye sider ruller rolig til toppen. Tilbakeknappen beholder plasseringen.
  useLayoutEffect(() => {
    if (navigationType === "POP") return

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    if (reduceMotion) {
      document.documentElement.scrollTop = 0
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }, [navigationType, pathname])

  const checkAuth = useCallback(async () => {
    try {
      const me = await getMe()
      setUser(me)
    } catch {
      setUser(null)
    } finally {
      setAuthLoading(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(checkAuth)
  }, [checkAuth])

  useEffect(() => {
    if (authLoading || !user) return

    const returnTo = sessionStorage.getItem("eventhub:returnTo")
    sessionStorage.removeItem("eventhub:returnTo")

    if (returnTo?.startsWith("/") && !returnTo.startsWith("//")) {
      navigate(returnTo, { replace: true })
    }
  }, [authLoading, navigate, user])

  const handleLogout = () => {
    localStorage.removeItem("token")
    fetch("/api/auth/logout", { method: "POST", credentials: "include" })
    setUser(null)
    navigate("/events")
  }

  return (
    <div className="app-layout">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/events" replace />} />
          <Route path="/events" element={<EventList initialEvents={events} onLoad={setEvents} />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route
            path="/events/:id/edit"
            element={<ProtectedRoute user={user} authLoading={authLoading}><EditEvent /></ProtectedRoute>}
          />
          <Route
            path="/create"
            element={<ProtectedRoute user={user} authLoading={authLoading}><CreateEvent /></ProtectedRoute>}
          />
          <Route path="/login" element={<Login />} />
          <Route path="/personvern" element={<Privacy />} />
          <Route
            path="/profile"
            element={
              <Profile
                onAccountDeleted={() => {
                  setUser(null)
                  navigate("/events")
                }}
              />
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}
