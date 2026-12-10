import { Link } from "react-router-dom"
import EventCover from "./EventCover"
import { daysUntil, formatLongDate } from "../utils/events"

const countdown = (date) => {
  const days = daysUntil(date)
  if (days === 0) return "i dag"
  if (days === 1) return "i morgen"
  return `om ${days} dager`
}

export default function NextEvent({ event }) {
  return (
    <Link to={event ? `/events/${event._id}` : "/create"} className="next-event">
      <EventCover event={event || { title: "" }} priority />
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
        <span className="button-secondary">{event ? "Se arrangementet" : "Opprett arrangement"}</span>
      </span>
    </Link>
  )
}
