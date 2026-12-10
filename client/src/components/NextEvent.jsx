import { Link } from "react-router-dom"
import EventCover from "./EventCover"
import { getCover } from "../utils/cover"
import { daysUntil, eventImageUrl, formatLongDate } from "../utils/events"

const countdown = (date) => {
  const days = daysUntil(date)
  if (days === 0) return "i dag"
  if (days === 1) return "i morgen"
  return `om ${days} dager`
}

export default function NextEvent({ event }) {
  const seed = event ? event.title : "Møteplass"

  return (
    <Link
      to={event ? `/events/${event._id}` : "/create"}
      className="next-event"
      style={{ backgroundColor: getCover(seed).background }}
    >
      <span className="next-event__text">
        <span className="next-event__when">
          {event ? `Neste arrangement er ${countdown(event.date)}` : "Ingen kommende arrangementer"}
        </span>
        <span className="next-event__title">{event ? event.title : "Lag det neste"}</span>
        <span className="next-event__details">
          {event ? (
            <>
              <span>{formatLongDate(event.date)}</span>
              <span>{event.location}</span>
            </>
          ) : (
            <span>Velg dato og sted, så kan folk melde seg på.</span>
          )}
        </span>
        <span className="button-primary">{event ? "Se arrangementet" : "Opprett arrangement"}</span>
      </span>
      <EventCover seed={seed} image={event && eventImageUrl(event)} fit="meet" />
    </Link>
  )
}
