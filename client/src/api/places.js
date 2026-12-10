// Finner koordinater hos Kartverket: adresseregisteret for adresser, stedsnavnregisteret for steder.
// OpenStreetMap brukes når Kartverket ikke har treff, f.eks. for steder i utlandet.
const ADDRESS_URL = "https://ws.geonorge.no/adresser/v1/sok"
const PLACE_URL = "https://ws.geonorge.no/stedsnavn/v1/navn"
const OSM_URL = "https://nominatim.openstreetmap.org/search"
const PREFERRED_PLACES = ["By", "Tettsted", "Tettbebyggelse", "Bydel", "Kommune"]

const cache = new Map()
let osmQueue = Promise.resolve()
let lastOsmRequestAt = 0

const getJson = async (url, params) => {
  const response = await fetch(`${url}?${new URLSearchParams(params)}`, {
    headers: { Accept: "application/json" },
  })
  if (!response.ok) throw new Error(`Stedsoppslag feilet med status ${response.status}`)
  return response.json()
}

const toCoordinates = (latitude, longitude) => {
  const coordinates = { latitude: Number(latitude), longitude: Number(longitude) }
  return Number.isFinite(coordinates.latitude) && Number.isFinite(coordinates.longitude)
    ? coordinates
    : null
}

const findAddress = async (query) => {
  const data = await getJson(ADDRESS_URL, { sok: query, treffPerSide: "1" })
  const point = data.adresser?.[0]?.representasjonspunkt
  return point ? toCoordinates(point.lat, point.lon) : null
}

const findPlaces = async (query) => {
  const data = await getJson(PLACE_URL, { sok: query, utkoordsys: "4258", treffPerSide: "20" })
  return data.navn || []
}

const placeCoordinates = (place) => {
  const point = place?.representasjonspunkt
  return point ? toCoordinates(point.nord, point["øst"]) : null
}

const findTown = (places) =>
  PREFERRED_PLACES
    .map((type) => places.find((place) => place.navneobjekttype === type))
    .find(Boolean)

// Nominatim tillater høyst ett oppslag i sekundet.
const findInOsm = (query) => {
  const request = osmQueue.then(async () => {
    const delay = Math.max(0, 1100 - (Date.now() - lastOsmRequestAt))
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay))
    lastOsmRequestAt = Date.now()

    const [result] = await getJson(OSM_URL, {
      q: query,
      format: "jsonv2",
      limit: "1",
      addressdetails: "1",
      "accept-language": "nb",
    })
    const coordinates = result ? toCoordinates(result.lat, result.lon) : null
    const country = result?.address?.country_code
    return coordinates && country && country !== "no" ? { ...coordinates, abroad: true } : coordinates
  })
  osmQueue = request.catch(() => undefined)
  return request
}

const lookUp = async (query) => {
  const places = /\d/.test(query) ? [] : await findPlaces(query).catch(() => [])
  const inNorway =
    placeCoordinates(findTown(places)) || (await findAddress(query).catch(() => null))
  if (inNorway) return inNorway

  // Små norske steder kommer sist. Ellers ville en gård som heter Paris gått foran byen.
  const smallPlace = placeCoordinates(places[0])
  try {
    return (await findInOsm(query)) || smallPlace
  } catch (error) {
    if (smallPlace) return smallPlace
    throw error
  }
}

export function findCoordinates(location) {
  const query = location.trim()
  if (!cache.has(query)) {
    const request = lookUp(query).catch((error) => {
      cache.delete(query)
      throw error
    })
    cache.set(query, request)
  }
  return cache.get(query)
}
