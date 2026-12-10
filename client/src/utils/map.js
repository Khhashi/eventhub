import { getCoverPhoto } from "./cover"
import { eventImageUrl, formatShortDate } from "./events"

export const lookupStatus = (location, result) => {
  if (!location) return "Ingen adresse er oppgitt"
  if (!result) return "Laster kart..."
  return result.failed ? "Kartet kunne ikke lastes" : "Fant ikke stedet"
}

// Arrangementer på samme sted deler én pin, ellers ville de dekket hverandre.
export const groupByPlace = (events, results) => {
  const groups = new Map()

  for (const event of events) {
    const coordinates = results[event.location?.trim()]?.coordinates
    if (!coordinates) continue

    const key = `${coordinates.latitude},${coordinates.longitude}`
    if (!groups.has(key)) groups.set(key, { id: event._id, coordinates, events: [] })
    groups.get(key).events.push(event)
  }

  return [...groups.values()]
}

// Markøren viser bildet til arrangementet, med et stemningsbilde i reserve.
export const pinImages = (event) => [eventImageUrl(event), getCoverPhoto(event)].filter(Boolean)

export const toPoint = ({ id, coordinates, events }) => ({
  id,
  ...coordinates,
  label: events.length === 1 ? formatShortDate(events[0].date) : `${events.length} arrangementer`,
  images: pinImages(events[0]),
  title: events.map((event) => event.title).join(", "),
})
