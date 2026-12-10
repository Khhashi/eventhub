import { useMemo } from "react"
import { Link } from "react-router-dom"
import EventCover from "./EventCover"
import MapFrame from "./MapFrame"
import useCoordinates from "../hooks/useCoordinates"
import { formatLongDate } from "../utils/events"
import { groupByPlace, lookupStatus, toPoint } from "../utils/map"

// Ett kart med alle arrangementene i listen.
export default function EventsMap({ events, selectedId, onSelect, focusRequest }) {
  const results = useCoordinates(events.map((event) => event.location?.trim()))
  const groups = groupByPlace(events, results)
  const selected = events.find((event) => event._id === selectedId) || events[0]
  const group = groups.find(({ events: groupEvents }) => groupEvents.includes(selected))
  const groupId = group?.id
  const focus = useMemo(
    () => (focusRequest && groupId ? { id: groupId } : null),
    // Bare en ny forespørsel skal flytte kartet, ikke klikk på en annen pin.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [focusRequest]
  )
  const location = selected.location?.trim()

  return (
    <MapFrame
      points={groups.map(toPoint)}
      selectedId={group?.id}
      onSelect={onSelect}
      focus={focus}
      label="Kart med arrangementene i listen"
      status={lookupStatus(location, results[location])}
      location={location}
      coordinates={group?.coordinates}
    >
      {(group?.events || [selected]).map((event) => (
        <div key={event._id} className="map__event">
          <EventCover event={event} />
          <div>
            <p className="map__title"><Link to={`/events/${event._id}`}>{event.title}</Link></p>
            <p>{formatLongDate(event.date)}</p>
          </div>
        </div>
      ))}
      <p className="map__place">{location}</p>
      {results[location] && !group && <p className="map__missing">Stedet ble ikke funnet på kartet.</p>}
    </MapFrame>
  )
}
