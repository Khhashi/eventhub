import { useCallback, useEffect, useState } from "react"
import { Link, useLocation, useParams } from "react-router-dom"
import {
  fetchEventById,
  registerForEvent,
  unregisterFromEvent,
} from "../api/events"
import { getMe } from "../api/auth"
import MapPreview from "../components/MapPreview.jsx"
import Toast from "../components/Toast"
import EventCover from "../components/EventCover"
import { PAGE_PHOTOS } from "../utils/cover"
import MessagePage from "../components/MessagePage"
import {
  attendeeLabel,
  categoryLabel,
  formatLongDate,
  formatShortDate,
  isAttending,
  isPast,
} from "../utils/events"
import { ArrowLeftIcon, CalendarDaysIcon, ShareIcon } from "@heroicons/react/24/outline"

function Person({ person }) {
  return (
    <span className="person">
      {person.picture ? (
        <img src={person.picture} alt="" />
      ) : (
        <span className="person__initial" aria-hidden="true">
          {person.name?.charAt(0)?.toUpperCase() || "?"}
        </span>
      )}
      {person.name}
    </span>
  )
}

export default function EventDetails() {
  const { id } = useParams()
  const location = useLocation()
  // Oversikten sender med det den vet, så siden vises uten å vente på serveren.
  const preview = location.state?.event
  const [event, setEvent] = useState(preview?._id === id ? preview : null)
  const [user, setUser] = useState(null)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState("")
  const closeMessage = useCallback(() => setMessage(null), [])
  const [isRegisterLoading, setIsRegisterLoading] = useState(false)

  const load = useCallback(async () => {
    try {
      const ev = await fetchEventById(id)
      setEvent(ev)
    } catch {
      setError("Dette arrangementet finnes ikke lenger.")
    }

    try {
      const me = await getMe()
      setUser(me)
    } catch {
      setUser(null)
    }
  }, [id])

  useEffect(() => {
    void Promise.resolve().then(load)
  }, [load])

  if (error) {
    return (
      <MessagePage
        photo={PAGE_PHOTOS.error}
        title={error}
        text="Det kan være slettet, eller så er lenken feil."
      >
        <Link to="/events" className="button-primary">Tilbake til arrangementer</Link>
      </MessagePage>
    )
  }

  if (!event) {
    return (
      <div className="page" role="status" aria-label="Laster arrangement">
        <div className="skeleton skeleton--block" />
      </div>
    )
  }

  const isRegistered = isAttending(event, user)
  const attendees = event.attendees || []

  const handleRegister = async () => {
    if (isRegisterLoading) return
    setIsRegisterLoading(true)
    try {
      if (isRegistered) {
        await unregisterFromEvent(event._id)
        setMessage({
          type: "success",
          text: "Du er meldt av.",
        })
      } else {
        await registerForEvent(event._id)
        setMessage({
          type: "success",
          text: "Du er påmeldt.",
          celebrate: true,
        })
      }

      void load()
    } catch {
      setMessage({
        type: "error",
        text: "Påmeldingen ble ikke lagret. Prøv igjen.",
      })
    } finally {
      setIsRegisterLoading(false)
    }
  }

  const handleShare = async () => {
    const shareData = {
      title: event.title,
      text: `Arrangement: ${event.title}`,
      url: window.location.href,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
        setMessage({ type: "success", text: "Arrangementet er delt." })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        setMessage({ type: "success", text: "Lenken er kopiert. Du kan dele den med andre." })
      }
    } catch (shareError) {
      if (shareError.name !== "AbortError") {
        setMessage({ type: "error", text: "Kunne ikke dele arrangementet." })
      }
    }
  }

  const handleCalendar = () => {
    const start = new Date(event.date)
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000)
    const formatDate = (date) => date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"
    const escapeText = (text) => String(text).replace(/[,;\\]/g, "\\$&").replace(/\n/g, "\\n")
    const calendar = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Moteplass//Arrangement//NO",
      "BEGIN:VEVENT",
      `UID:${event._id}@moteplass`,
      `DTSTAMP:${formatDate(new Date())}`,
      `DTSTART:${formatDate(start)}`,
      `DTEND:${formatDate(end)}`,
      `SUMMARY:${escapeText(event.title)}`,
      `DESCRIPTION:${escapeText(event.description)}`,
      `LOCATION:${escapeText(event.location)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n")
    const url = URL.createObjectURL(new Blob([calendar], { type: "text/calendar" }))
    const link = document.createElement("a")
    link.href = url
    link.download = `${event.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.ics`
    link.click()
    URL.revokeObjectURL(url)
    setMessage({ type: "success", text: "Arrangementet er lagt til i kalenderen." })
  }

  return (
    <div className="event-theme">
      <div className="page">
        <Link to="/events" className="back-link">
          <ArrowLeftIcon aria-hidden="true" />
          Alle arrangementer
        </Link>

        <div className="detail-grid">
          <div className="detail-cover" data-event-cover={event._id}>
            <EventCover event={event} priority />
            {!event.imageUpdatedAt && <p className="detail-cover__note">Illustrasjonsbilde</p>}
          </div>

          <div>
            <span className="category-tag">
              {categoryLabel(event.category)}
            </span>
            <h1>{event.title}</h1>
            <div className="detail-facts">
              <p>{formatLongDate(event.date)}</p>
              <p>{event.location}</p>
            </div>

            <div className="button-row detail-actions">
              {isPast(event) ? (
                <p className="detail-over">Arrangementet er over.</p>
              ) : user ? (
                <button
                  type="button"
                  className={`detail-cta ${isRegistered ? "button-secondary" : "button-primary"}`}
                  onClick={handleRegister}
                  disabled={isRegisterLoading}
                >
                  {isRegisterLoading
                    ? "Lagrer..."
                    : isRegistered
                      ? "Meld deg av"
                      : "Meld deg på"}
                </button>
              ) : (
                <Link to="/login" state={{ from: location }} className="detail-cta button-primary">
                  Logg inn for å delta
                </Link>
              )}
              <button type="button" className="button-secondary" onClick={handleCalendar}>
                <CalendarDaysIcon className="button-icon" aria-hidden="true" />
                Legg i kalender
              </button>
              <button type="button" className="button-secondary" onClick={handleShare}>
                <ShareIcon className="button-icon" aria-hidden="true" />
                Del arrangement
              </button>
            </div>

            <section className="detail-section">
              <h2>Om arrangementet</h2>
              <p className="detail-description">{event.description}</p>
            </section>

            {event.createdBy?.name && (
              <section className="detail-section">
                <h2>Arrangør</h2>
                <Person person={event.createdBy} />
              </section>
            )}

            {event.attendees && (
              <section className="detail-section">
                <h2>{attendees.length > 0 ? attendeeLabel(event) : "Påmeldte"}</h2>
                {attendees.length === 0 ? (
                  <p>Ingen har meldt seg på ennå.</p>
                ) : (
                  <ul className="people">
                    {attendees.map((attendee) => (
                      <li key={attendee._id}><Person person={attendee} /></li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </div>
        </div>

        <section className="map-section">
          <h2>Finn frem</h2>
          <MapPreview location={event.location} label={formatShortDate(event.date)} />
        </section>

        <Toast message={message} onClose={closeMessage} />
      </div>
    </div>
  )
}
