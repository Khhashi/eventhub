import React, { Fragment, useCallback, useEffect, useRef, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline"
import {
  fetchEvents,
  registerForEvent,
  unregisterFromEvent,
  deleteEvent,
} from "../api/events"
import { getMe } from "../api/auth"
import Avatars from "../components/Avatars"
import EventsMap from "../components/EventsMap"
import EventCover from "../components/EventCover"
import EventLink from "../components/EventLink"
import NextEvent from "../components/NextEvent"
import Toast from "../components/Toast"
import animateUpdate from "../utils/animateUpdate"
import {
  attendeeLabel,
  categoryLabel,
  daysUntil,
  formatWhen,
  isAttending,
  isPast,
  isWaiting,
  registerLabel,
  splitAttendees,
  sortEvents,
} from "../utils/events"
import { createSocket } from "../api/socket"

const DATE_FILTERS = [
  { value: "all", label: "Alle" },
  { value: "week", label: "7 dager", description: "Neste 7 dager" },
  { value: "upcoming", label: "Kommende" },
  { value: "past", label: "Tidligere" },
]

export default function EventList({ initialEvents = null, onLoad }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedPage = Number.parseInt(searchParams.get("page") || "1", 10)
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const mapEventId = searchParams.get("mapEvent")
  const search = searchParams.get("q") || ""
  const requestedCategory = searchParams.get("category") || "all"
  const requestedDateFilter = searchParams.get("date") || "all"
  const dateFilter = DATE_FILTERS.some(({ value }) => value === requestedDateFilter)
    ? requestedDateFilter
    : "all"

  const updateQuery = useCallback((changes, replace = true) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      for (const [key, value] of Object.entries(changes)) {
        if (value == null || value === "") next.delete(key)
        else next.set(key, value)
      }
      return next
    }, { replace })
  }, [setSearchParams])

  const setPage = (nextPage) => {
    const value = typeof nextPage === "function" ? nextPage(page) : nextPage
    updateQuery({
      page: value > 1 ? String(value) : null,
      mapEvent: null,
    })
  }

  const setMapEventId = (id) => updateQuery({ mapEvent: id })

  const [events, setEvents] = useState(initialEvents || [])
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!initialEvents)
  const [loadError, setLoadError] = useState("")
  const [message, setMessage] = useState(null)
  const [pendingActions, setPendingActions] = useState(new Set())
  const [focusRequest, setFocusRequest] = useState(null)
  const mapRef = useRef(null)
  const closeMessage = useCallback(() => setMessage(null), [])
  const pageSize = 8

  const loadEvents = useCallback(async (isInitialLoad = true) => {
    if (isInitialLoad) {
      setLoading(true)
    }

    try {
      const data = await fetchEvents()
      setEvents(data || [])
      onLoad?.(data || [])
      setLoadError("")
    } catch (err) {
      console.error("Kunne ikke hente arrangementer", err)
      setLoadError("Arrangementene kunne ikke oppdateres akkurat nå. Viser tidligere data.")
    }

    if (isInitialLoad) {
      setLoading(false)
    }
  }, [onLoad])

  const loadUser = useCallback(async () => {
    try {
      const me = await getMe()
      setUser(me)
    } catch {
      setUser(null)
    }
  }, [])

  const [hadEvents] = useState(Boolean(initialEvents))
  useEffect(() => {
    void Promise.resolve().then(() => Promise.all([loadEvents(!hadEvents), loadUser()]))
  }, [hadEvents, loadEvents, loadUser])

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
        const updated = await registerForEvent(ev._id)
        setMessage(
          updated && isWaiting(updated, user)
            ? { type: "success", text: `Du står på venteliste til ${ev.title}.` }
            : { type: "success", text: `Du er påmeldt ${ev.title}.`, celebrate: true }
        )
      }

      await loadEvents(false)
    } catch (err) {
      console.error("Registrering feilet", err)
      setMessage({ type: "error", text: "Noe gikk galt. Prøv igjen." })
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
    } finally {
      setPendingActions((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }

  const categories = [...new Set(events.map((event) => event.category).filter(Boolean))]
  const category = requestedCategory === "all" || categories.includes(requestedCategory)
    ? requestedCategory
    : "all"
  const sortedEvents = sortEvents(events)
  const nextEvent = sortedEvents.find((event) => !isPast(event))
  const visibleEvents = sortedEvents.filter((event) => {
    const matchesSearch = `${event.title} ${event.description} ${event.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
    const matchesCategory = category === "all" || event.category === category
    const matchesDate = {
      all: true,
      week: !isPast(event) && daysUntil(event.date) <= 7,
      upcoming: !isPast(event),
      past: isPast(event),
    }[dateFilter]

    return matchesSearch && matchesCategory && matchesDate
  })
  const hasFilters = search !== "" || category !== "all" || dateFilter !== "all"

  const resetFilters = () => {
    updateQuery({ q: null, category: null, date: null, page: null, mapEvent: null }, false)
  }

  const pageCount = Math.max(1, Math.ceil(visibleEvents.length / pageSize))
  const paginatedEvents = visibleEvents.slice(
    (page - 1) * pageSize,
    page * pageSize
  )

  useEffect(() => {
    if (loading || !mapEventId) return
    if (!paginatedEvents.some((event) => event._id === mapEventId)) {
      updateQuery({ mapEvent: null })
    }
  }, [loading, mapEventId, paginatedEvents, updateQuery])

  // Auto-adjust page if it becomes empty after filtering or deletion
  if (!loading && page > pageCount) {
    setPage(pageCount)
  }

  const sections = [
    { title: "Kommende", events: paginatedEvents.filter((event) => !isPast(event)) },
    { title: "Tidligere", events: paginatedEvents.filter(isPast) },
  ].filter((section) => section.events.length > 0)

  if (loading) {
    return (
      <div role="status" aria-label="Laster arrangementer">
        <div className="skeleton skeleton--hero" />
        <div className="page">
          <div className="skeleton skeleton--title" />
        </div>
      </div>
    )
  }

  const focusMap = (id) => {
    setMapEventId(id)
    setFocusRequest({ id })
  }

  const showOnMap = (event) => {
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    focusMap(event._id)
    mapRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" })
  }

  const renderEvent = (ev) => {
    const isRegistered = isAttending(ev, user)
    const ownerId = ev.createdBy?._id || ev.createdBy
    const canManage = Boolean(user && (user.role === "admin" || ownerId === user._id))
    const isPending = pendingActions.has(ev._id)
    const canRegister = Boolean(user) && !isPast(ev)

    return (
      <li
        key={ev._id}
        className="event-tile"
        style={{ viewTransitionName: `event-${ev._id}` }}
        data-event-card
      >
        <div className="event-tile__media">
          <EventCover event={ev} />
          <span className="category-tag">{categoryLabel(ev.category)}</span>
          <div className="event-tile__text">
            <p>{formatWhen(ev)}</p>
            <h3 className="event-tile__title"><EventLink event={ev}>{ev.title}</EventLink></h3>
            <p>{ev.location}</p>
          </div>
        </div>
        <p className="event-tile__facts">
          <Avatars people={splitAttendees(ev).going} />
          <span>{attendeeLabel(ev)}</span>
        </p>

        <div className="event-tile__actions">
          {canRegister && (
            <button
              type="button"
              className={isRegistered ? "button-secondary" : "button-primary"}
              onClick={() => handleRegisterToggle(ev)}
              disabled={isPending}
            >
              {isPending ? "Lagrer..." : registerLabel(ev, user)}
            </button>
          )}
          <button type="button" className="text-button" onClick={() => showOnMap(ev)}>
            Vis på kartet
          </button>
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
      </li>
    )
  }

  return (
    <>
      {(!loadError || events.length > 0) && <NextEvent event={nextEvent} />}

      <section className="list-band" aria-label="Søk og filtrer">
        <div className="list-heading">
          <h1>Arrangementer</h1>
          <div className="segmented" role="group" aria-label="Filtrer på dato">
            {DATE_FILTERS.map(({ value, label, description }) => (
              <button
                key={value}
                type="button"
                aria-label={description}
                aria-pressed={dateFilter === value}
                onClick={() =>
                  animateUpdate(() => {
                    updateQuery({ date: value === "all" ? null : value, page: null, mapEvent: null }, false)
                  })
                }
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="filters" role="search" aria-label="Filtrer arrangementer">
          <div className="search-field">
            <MagnifyingGlassIcon aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                updateQuery({ q: event.target.value || null, page: null, mapEvent: null })
              }}
              placeholder="Søk på navn eller sted"
              aria-label="Søk etter arrangement"
            />
          </div>
          <div className="chips" role="group" aria-label="Filtrer på kategori">
            {["all", ...categories].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={category === value}
                onClick={() =>
                  animateUpdate(() => {
                    updateQuery({ category: value === "all" ? null : value, page: null, mapEvent: null }, false)
                  })
                }
              >
                {value === "all" ? "Alle kategorier" : categoryLabel(value)}
              </button>
            ))}
          </div>
        </div>

        <div className="results-bar">
          <p aria-live="polite">
            Viser {visibleEvents.length} av {events.length} arrangementer
          </p>
          {hasFilters && (
            <button type="button" className="text-button" onClick={() => animateUpdate(resetFilters)}>
              Nullstill
            </button>
          )}
          <button type="button" className="text-button" onClick={() => loadEvents(false)}>
            Oppdater
          </button>
        </div>
      </section>

      <div className="page">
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

        {sections.map((section, index) => (
          <Fragment key={section.title}>
            <section className="event-section">
              <h2>{section.title}</h2>
              <ul className="event-grid">{section.events.map(renderEvent)}</ul>
            </section>

            {index === 0 && (
              <section ref={mapRef} className="map-section" aria-label="Kart over arrangementer">
                <EventsMap
                  events={paginatedEvents}
                  selectedId={mapEventId}
                  onSelect={setMapEventId}
                  onShow={focusMap}
                  focusRequest={focusRequest}
                />
              </section>
            )}
          </Fragment>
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
      <Toast message={message} onClose={closeMessage} />
    </>
  )
}
