import React, { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  fetchEvents,
  registerForEvent,
  unregisterFromEvent,
  deleteEvent,
} from "../api/events"
import { getMe } from "../api/auth"
import MapPreview from "../components/MapPreview.jsx"
import EventCover from "../components/EventCover"
import NextEvent from "../components/NextEvent"
import useMediaQuery from "../hooks/useMediaQuery"
import {
  attendeeLabel,
  categoryLabel,
  eventImageUrl,
  formatLongDate,
  formatShortDate,
  isAttending,
  isPast,
  sortEvents,
} from "../utils/events"
import { createSocket } from "../api/socket"

const DATE_FILTERS = [
  { value: "all", label: "Alle" },
  { value: "upcoming", label: "Kommende" },
  { value: "past", label: "Tidligere" },
]

export default function EventList() {
  const [events, setEvents] = useState([])
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [message, setMessage] = useState(null)
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("all")
  const [dateFilter, setDateFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [pendingActions, setPendingActions] = useState(new Set())
  const [mapEventId, setMapEventId] = useState(null)
  const showMap = useMediaQuery("(min-width: 1080px)")
  const pageSize = 8

  const loadEvents = useCallback(async (isInitialLoad = true) => {
    if (isInitialLoad) {
      setLoading(true)
    }

    try {
      const data = await fetchEvents()
      setEvents(data || [])
      setLoadError("")
    } catch (err) {
      console.error("Kunne ikke hente arrangementer", err)
      setLoadError("Arrangementene kunne ikke oppdateres akkurat nå. Viser tidligere data.")
    }

    if (isInitialLoad) {
      setLoading(false)
    }
  }, [])

  const loadUser = useCallback(async () => {
    try {
      const me = await getMe()
      setUser(me)
    } catch {
      setUser(null)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => Promise.all([loadEvents(), loadUser()]))
  }, [loadEvents, loadUser])

  useEffect(() => {
    if (!user) return undefined

    const socket = createSocket()
    const refreshEvents = () => void loadEvents(false)

    socket.on("eventCreated", refreshEvents)
    socket.on("eventUpdated", refreshEvents)
    socket.on("eventDeleted", refreshEvents)
    socket.on("eventRegistrationUpdated", refreshEvents)

    return () => {
      socket.off("eventCreated", refreshEvents)
      socket.off("eventUpdated", refreshEvents)
      socket.off("eventDeleted", refreshEvents)
      socket.off("eventRegistrationUpdated", refreshEvents)
      socket.disconnect()
    }
  }, [loadEvents, user])

  const handleRegisterToggle = async (ev) => {
    if (pendingActions.has(ev._id)) return

    setPendingActions((prev) => new Set([...prev, ev._id]))

    try {
      if (isAttending(ev, user)) {
        await unregisterFromEvent(ev._id)
        setMessage({ type: "success", text: `Du er meldt av ${ev.title}.` })
      } else {
        await registerForEvent(ev._id)
        setMessage({ type: "success", text: `Du er påmeldt ${ev.title}.` })
      }

      await loadEvents(false)
    } catch (err) {
      console.error("Registrering feilet", err)
      setMessage({ type: "error", text: "Noe gikk galt. Prøv igjen." })
      setLoadError("Kunne ikke lagre endringen. Viser tidligere data.")
    } finally {
      setPendingActions((prev) => {
        const next = new Set(prev)
        next.delete(ev._id)
        return next
      })
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Er du sikker på at du vil slette dette arrangementet?")) {
      return
    }

    if (pendingActions.has(id)) return

    setPendingActions((prev) => new Set([...prev, id]))

    try {
      await deleteEvent(id)
      setMessage({ type: "success", text: "Arrangementet er slettet" })
      await loadEvents(false)
    } catch (err) {
      console.error("Sletting feilet", err)
      setMessage({ type: "error", text: "Kunne ikke slette arrangementet. Prøv igjen." })
      setLoadError("Kunne ikke lagre endringen. Viser tidligere data.")
    } finally {
      setPendingActions((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }

  const categories = [...new Set(events.map((event) => event.category).filter(Boolean))]
  const sortedEvents = sortEvents(events)
  const nextEvent = sortedEvents.find((event) => !isPast(event))
  const visibleEvents = sortedEvents.filter((event) => {
    const matchesSearch = `${event.title} ${event.description} ${event.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
    const matchesCategory = category === "all" || event.category === category
    const matchesDate =
      dateFilter === "all" || (dateFilter === "past") === isPast(event)

    return matchesSearch && matchesCategory && matchesDate
  })
  const hasFilters = search !== "" || category !== "all" || dateFilter !== "all"

  const resetFilters = () => {
    setSearch("")
    setCategory("all")
    setDateFilter("all")
    setPage(1)
  }

  const pageCount = Math.max(1, Math.ceil(visibleEvents.length / pageSize))
  const paginatedEvents = visibleEvents.slice(
    (page - 1) * pageSize,
    page * pageSize
  )

  // Auto-adjust page if it becomes empty after filtering or deletion
  if (page > pageCount) {
    setPage(pageCount)
  }

  const mapEvent =
    paginatedEvents.find((event) => event._id === mapEventId) || paginatedEvents[0]
  const sections = [
    { title: "Kommende", events: paginatedEvents.filter((event) => !isPast(event)) },
    { title: "Tidligere", events: paginatedEvents.filter(isPast) },
  ].filter((section) => section.events.length > 0)

  if (loading) {
    return (
      <div className="page" role="status" aria-label="Laster arrangementer">
        <div className="skeleton skeleton--title" />
        <div className="skeleton skeleton--block" />
        <div className="skeleton skeleton--block" />
      </div>
    )
  }

  const renderEvent = (ev) => {
    const isRegistered = isAttending(ev, user)
    const ownerId = ev.createdBy?._id || ev.createdBy
    const canManage = Boolean(user && (user.role === "admin" || ownerId === user._id))
    const isPending = pendingActions.has(ev._id)
    const canRegister = Boolean(user) && !isPast(ev)
    const isOnMap = showMap && mapEvent?._id === ev._id

    return (
      <li key={ev._id} className="event-tile">
        <EventCover seed={ev.title} image={eventImageUrl(ev)} muted={isPast(ev)}>
          <span className="cover__date" aria-hidden="true">{formatShortDate(ev.date)}</span>
        </EventCover>
        <h3 className="event-tile__title"><Link to={`/events/${ev._id}`}>{ev.title}</Link></h3>
        <p>{formatLongDate(ev.date)}</p>
        <p>{ev.location}</p>
        <p className="event-tile__description">{ev.description}</p>
        <p className="event-tile__facts">
          <span>{categoryLabel(ev.category)}</span>
          <span>{attendeeLabel(ev)}</span>
        </p>

        {(showMap || canRegister || canManage) && (
          <div className="event-tile__actions">
            {canRegister && (
              <button
                type="button"
                className={isRegistered ? "button-secondary" : "button-primary"}
                onClick={() => handleRegisterToggle(ev)}
                disabled={isPending}
              >
                {isPending ? "Lagrer..." : isRegistered ? "Meld deg av" : "Meld deg på"}
              </button>
            )}
            {showMap && (
              <button
                type="button"
                className="text-button"
                onClick={() => setMapEventId(ev._id)}
                aria-pressed={isOnMap}
              >
                {isOnMap ? "Vises på kartet" : "Vis på kartet"}
              </button>
            )}
            {canManage && (
              <>
                <Link to={`/events/${ev._id}/edit`} className="text-button">Rediger</Link>
                <button
                  type="button"
                  className="text-button text-button--danger"
                  onClick={() => handleDelete(ev._id)}
                  disabled={isPending}
                >
                  Slett
                </button>
              </>
            )}
          </div>
        )}
      </li>
    )
  }

  return (
    <div className="page">
      {(!loadError || events.length > 0) && <NextEvent event={nextEvent} />}

      <div className="list-heading">
        <h1>Arrangementer</h1>
        <div className="segmented" role="group" aria-label="Filtrer på dato">
          {DATE_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={dateFilter === value}
              onClick={() => {
                setDateFilter(value)
                setPage(1)
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="filters" role="search" aria-label="Filtrer arrangementer">
        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
          placeholder="Søk på navn eller sted"
          aria-label="Søk etter arrangement"
        />
        <select
          value={category}
          onChange={(event) => {
            setCategory(event.target.value)
            setPage(1)
          }}
          aria-label="Filtrer på kategori"
        >
          <option value="all">Alle kategorier</option>
          {categories.map((eventCategory) => (
            <option key={eventCategory} value={eventCategory}>
              {categoryLabel(eventCategory)}
            </option>
          ))}
        </select>
      </div>

      <div className="results-bar">
        <p aria-live="polite">
          Viser {visibleEvents.length} av {events.length} arrangementer
        </p>
        {hasFilters && (
          <button type="button" className="text-button" onClick={resetFilters}>
            Nullstill
          </button>
        )}
        <button type="button" className="text-button" onClick={() => loadEvents(false)}>
          Oppdater
        </button>
      </div>

      {message && (
        <div className={`message message--${message.type}`} role="status" aria-live="polite">
          {message.text}
        </div>
      )}

      {loadError && (
        <div className="message message--error" role="status" aria-live="polite">
          {loadError}
        </div>
      )}

      {!loadError && events.length > 0 && visibleEvents.length === 0 && (
        <div className="empty">
          <h2>Ingen treff</h2>
          <p>Prøv et annet søk, eller nullstill filtrene.</p>
        </div>
      )}

      {paginatedEvents.length > 0 && (
        <div className="events-layout">
          <div>
            {sections.map((section) => (
              <section key={section.title} className="event-section">
                <h2>{section.title}</h2>
                <ul className="event-grid">{section.events.map(renderEvent)}</ul>
              </section>
            ))}

            {pageCount > 1 && (
              <nav className="pagination" aria-label="Sideinndeling for arrangementer">
                <button
                  type="button"
                  className="button-secondary"
                  disabled={page === 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Forrige
                </button>
                <span>Side {page} av {pageCount}</span>
                <button
                  type="button"
                  className="button-secondary"
                  disabled={page === pageCount}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Neste
                </button>
              </nav>
            )}
          </div>

          {showMap && (
            <aside className="events-map" aria-label={`Kart for ${mapEvent.title}`}>
              <MapPreview location={mapEvent.location} />
            </aside>
          )}
        </div>
      )}
    </div>
  )
}
