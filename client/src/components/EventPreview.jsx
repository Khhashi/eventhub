import EventCover from "./EventCover"
import { categoryLabel, formatLongDate, formatShortDate } from "../utils/events"

// Viser i skjemaene hvordan arrangementet blir seende ut i oversikten.
export default function EventPreview({ title, image, date, location, category }) {
  return (
    <div className="event-tile" aria-hidden="true">
      <EventCover event={{ title, category }} image={image} priority>
        <span className="cover__date">{date ? formatShortDate(date) : "Dato"}</span>
      </EventCover>
      <p className="event-tile__title">{title || "Navnet på arrangementet"}</p>
      <p>{date ? formatLongDate(date) : "Velg en dato"}</p>
      <p>{location || "Velg et sted"}</p>
      {category && <p className="event-tile__facts">{categoryLabel(category)}</p>}
    </div>
  )
}
