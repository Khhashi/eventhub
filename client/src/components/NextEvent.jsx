import { Link } from "react-router-dom"
import EventCover from "./EventCover"
import EventLink from "./EventLink"
import { daysUntil, formatLongDate } from "../utils/events"

const countdown = (date) => {
  const days = daysUntil(date)
  if (days === 0) return "i dag"
  if (days === 1) return "i morgen"
  return `om ${days} dager`
}

// Fyller toppen av forsiden. Menyen legger seg oppå bildet (se .navbar i index.css).
export default function NextEvent({ event }) {
  return (
    <section
      className="next-event"
      data-event-card
      aria-label={event ? `Neste arrangement: ${event.title}` : "Neste arrangement"}
    >
      <EventCover event={event || { title: "" }} priority />
      <div className="next-event__text">
        <p className="next-event__when">
          {event ? `Neste arrangement er ${countdown(event.date)}` : "Ingen kommende arrangementer"}
        </p>
        <div className="next-event__footer">
          <div className="next-event__details">
            {event ? (
              <>
                <p>{formatLongDate(event.date)}</p>
                <p>{event.location}</p>
              </>
            ) : (
              <p>Velg dato og sted, så kan folk melde seg på.</p>
            )}
          </div>
          {event ? (
            <EventLink event={event} className="button-secondary">Se arrangementet</EventLink>
          ) : (
            <Link to="/create" className="button-secondary">Opprett arrangement</Link>
          )}
        </div>
      </div>
    </section>
  )
}
