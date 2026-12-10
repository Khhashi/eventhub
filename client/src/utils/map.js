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

// Norgeskart bruker Kartverkets koordinater (UTM sone 33) i adressen, ikke lengde- og breddegrad.
export const toUtm33 = ({ latitude, longitude }) => {
  const radius = 6378137
  const scale = 0.9996
  const e2 = 0.00669438002290
  const ep2 = e2 / (1 - e2)
  const lat = (Number(latitude) * Math.PI) / 180
  const n = radius / Math.sqrt(1 - e2 * Math.sin(lat) ** 2)
  const t = Math.tan(lat) ** 2
  const c = ep2 * Math.cos(lat) ** 2
  const a = Math.cos(lat) * (((Number(longitude) - 15) * Math.PI) / 180)
  const meridian =
    radius *
    ((1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256) * lat -
      ((3 * e2) / 8 + (3 * e2 ** 2) / 32 + (45 * e2 ** 3) / 1024) * Math.sin(2 * lat) +
      ((15 * e2 ** 2) / 256 + (45 * e2 ** 3) / 1024) * Math.sin(4 * lat) -
      ((35 * e2 ** 3) / 3072) * Math.sin(6 * lat))

  const east =
    500000 +
    scale *
      n *
      (a + ((1 - t + c) * a ** 3) / 6 + ((5 - 18 * t + t ** 2 + 72 * c - 58 * ep2) * a ** 5) / 120)
  const north =
    scale *
    (meridian +
      n *
        Math.tan(lat) *
        (a ** 2 / 2 +
          ((5 - t + 9 * c + 4 * c ** 2) * a ** 4) / 24 +
          ((61 - 58 * t + t ** 2 + 600 * c - 330 * ep2) * a ** 6) / 720))

  return { east: Math.round(east), north: Math.round(north) }
}

// Norgeskart dekker bare Norge, så steder i utlandet åpnes i OpenStreetMap.
export const largeMap = (location, coordinates) => {
  if (coordinates?.abroad) {
    const { latitude, longitude } = coordinates
    return {
      label: "Åpne i OpenStreetMap",
      url: `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`,
    }
  }

  const { east, north } = coordinates ? toUtm33(coordinates) : {}
  return {
    label: "Åpne i Norgeskart",
    url: coordinates
      ? `https://norgeskart.no/?lat=${north}&lon=${east}&zoom=14`
      : `https://norgeskart.no/?sok=${encodeURIComponent(location)}`,
  }
}
