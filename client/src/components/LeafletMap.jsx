import { useEffect, useRef } from "react"
import L from "leaflet"

const TILE_URL =
  "https://cache.kartverket.no/v1/wmts/1.0.0/topograatone/default/webmercator/{zoom2}/{y}/{x}.png"

const createPin = (label) => {
  const pin = document.createElement("span")
  pin.className = "map-pin"
  pin.textContent = label
  // Ikonet har ingen størrelse, så spissen på pinnen treffer alltid nøyaktig på punktet.
  return L.divIcon({ className: "map-pin-anchor", html: pin, iconSize: [0, 0] })
}

// På brede kart dekker infokortet venstre side, så punktene sentreres i resten.
const viewOptions = (map, maxZoom) => ({
  paddingTopLeft: [map.getSize().x >= 700 ? 400 : 50, 80],
  paddingBottomRight: [96, 50],
  maxZoom,
})

export default function LeafletMap({ points, selectedId, onSelect, focus, label }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef(new Map())
  const pointsKey = JSON.stringify(points)

  useEffect(() => {
    // Med berøring blar én finger på siden og to fingre flytter kartet. Ellers setter man seg fast i kartet.
    const isTouch = Boolean(window.matchMedia?.("(pointer: coarse)").matches)
    const map = L.map(containerRef.current, {
      dragging: !isTouch,
      scrollWheelZoom: false,
      zoomControl: false,
    })
    mapRef.current = map

    L.control.zoom({ position: "topright", zoomInTitle: "Zoom inn", zoomOutTitle: "Zoom ut" }).addTo(map)
    L.tileLayer(TILE_URL, {
      attribution: '&copy; <a href="https://www.kartverket.no/">Kartverket</a>',
      minZoom: 4,
      maxZoom: 18,
      // Kartverket navngir zoomnivåene med to siffer (00-18).
      zoom2: ({ z }) => String(z).padStart(2, "0"),
    }).addTo(map)

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const markers = markersRef.current
    const currentPoints = JSON.parse(pointsKey)

    for (const point of currentPoints) {
      const marker = L.marker([point.latitude, point.longitude], {
        icon: createPin(point.label),
        title: point.title,
        riseOnHover: true,
      }).addTo(map)
      if (onSelect) marker.on("click", () => onSelect(point.id))
      markers.set(point.id, marker)
    }

    if (currentPoints.length > 0) {
      const bounds = currentPoints.map((point) => [point.latitude, point.longitude])
      map.fitBounds(bounds, { ...viewOptions(map, 15), animate: false })
    }

    return () => {
      markers.forEach((marker) => marker.remove())
      markers.clear()
    }
  }, [onSelect, pointsKey])

  useEffect(() => {
    markersRef.current.forEach((marker, id) => {
      const isSelected = id === selectedId
      marker.getElement()?.classList.toggle("map-pin-anchor--selected", isSelected)
      marker.setZIndexOffset(isSelected ? 1000 : 0)
    })
  }, [pointsKey, selectedId])

  // Et nytt focus-objekt betyr at brukeren har bedt om å se ett bestemt sted.
  useEffect(() => {
    const marker = focus && markersRef.current.get(focus.id)
    if (!marker) return

    const map = mapRef.current
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    map.fitBounds([marker.getLatLng()], { ...viewOptions(map, 15), animate: !reduceMotion })
  }, [focus])

  return <div ref={containerRef} className="map__leaflet" role="region" aria-label={label} />
}
