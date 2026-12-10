import EventCover from "./EventCover"
import { categoryLabel, formatWhen } from "../utils/events"

// Viser i skjemaene hvordan arrangementet blir seende ut i oversikten.
export default function EventPreview({ title, image, date, time, location, category }) {
  return (
    <div className="event-tile" aria-hidden="true">
      <div className="event-tile__media">
        <EventCover event={{ title, category }} image={image} priority />
        {category && <span className="category-tag">{categoryLabel(category)}</span>}
        <div className="event-tile__text">
          <p>{date ? formatWhen({ date, time }) : "Velg en dato"}</p>
          <p className="event-tile__title">{title || "Navnet på arrangementet"}</p>
          <p>{location || "Velg et sted"}</p>
        </div>
      </div>
    </div>
  )
}
