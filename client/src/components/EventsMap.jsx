import { useMemo } from "react"
import { Link } from "react-router-dom"
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline"
import EventCover from "./EventCover"
import MapFrame from "./MapFrame"
import useCoordinates from "../hooks/useCoordinates"
import { formatWhen } from "../utils/events"
import { groupByPlace, lookupStatus, toPoint } from "../utils/map"

// Ett kart med alle arrangementene i listen.
export default function EventsMap({ events, selectedId, onSelect, onShow, focusRequest }) {
  const selected = events.find((event) => event._id === selectedId) || events[0]
  const results = useCoordinates([selected?.location?.trim(), ...events.map((event) => event.location?.trim())])
  const groups = groupByPlace(events, results)
  const group = groups.find(({ events: groupEvents }) => groupEvents.includes(selected))
  const groupId = group?.id
  const focus = useMemo(
    () => (focusRequest && groupId ? { id: groupId } : null),
    // Bare en ny forespørsel skal flytte kartet, ikke klikk på en annen pin.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [focusRequest]
  )
  const position = groups.indexOf(group)
  const step = (change) => onShow(groups[(position + change + groups.length) % groups.length].id)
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
      {group && groups.length > 1 && (
        <div className="map__pager">
          <button type="button" onClick={() => step(-1)} aria-label="Forrige sted">
            <ChevronLeftIcon aria-hidden="true" />
          </button>
          <p aria-live="polite">Sted {position + 1} av {groups.length}</p>
          <button type="button" onClick={() => step(1)} aria-label="Neste sted">
            <ChevronRightIcon aria-hidden="true" />
          </button>
        </div>
      )}
      {(group?.events || [selected]).map((event) => (
        <div key={event._id} className="map__event">
          <EventCover event={event} />
          <div>
            <p className="map__title"><Link to={`/events/${event._id}`}>{event.title}</Link></p>
            <p>{formatWhen(event)}</p>
          </div>
        </div>
      ))}
      <p className="map__place">{location}</p>
      {results[location] && !group && <p className="map__missing">Stedet ble ikke funnet på kartet.</p>}
    </MapFrame>
  )
}
