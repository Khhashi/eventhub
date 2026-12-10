import { Link } from "react-router-dom"
import EventCover from "./EventCover"
import EventLink from "./EventLink"
import PhotoSlides from "./PhotoSlides"
import { PAGE_PHOTOS } from "../utils/cover"
import { daysUntil, formatWhen } from "../utils/events"

const countdown = (date) => {
  const days = daysUntil(date)
  if (days === 0) return "i dag"
  if (days === 1) return "i morgen"
  return `om ${days} dager`
}

// Fyller toppen av forsiden. Menyen legger seg oppå bildet (se .navbar i index.css).
export default function NextEvent({ event, user }) {
  return (
    <section
      className="next-event"
      data-event-card
      aria-label={event ? `Neste arrangement: ${event.title}` : "Neste arrangement"}
    >
      {event ? (
        <EventCover event={event} priority />
      ) : (
        <div className="cover"><PhotoSlides photos={PAGE_PHOTOS.home} /></div>
      )}
      <div className="next-event__text">
        <p className="next-event__when">
          {event ? `Neste arrangement er ${countdown(event.date)}` : "Ingen kommende arrangementer"}
        </p>
        <div className="next-event__footer">
          <div className="next-event__details">
            {event ? (
              <>
                <p>{formatWhen(event)}</p>
                <p>{event.location}</p>
              </>
            ) : (
              <p>Ingen kommende arrangementer ennå.</p>
            )}
          </div>
          {event ? (
            <EventLink event={event} className="button-secondary">Se arrangementet</EventLink>
          ) : (
            <Link to="/create" className="button-secondary">
              {user ? "Opprett arrangement" : "Logg inn for å opprette"}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
