import { useEffect, useRef } from "react"
import L from "leaflet"

// OpenStreetMap dekker hele verden. Kartverkets mer detaljerte norgeskart ligger oppå,
// og er gjennomsiktig utenfor Norge.
const WORLD_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
const NORWAY_URL =
  "https://cache.kartverket.no/v1/wmts/1.0.0/topograatone/default/webmercator/{zoom2}/{y}/{x}.png"

const NORWAY_BOUNDS = [[57, 2], [72, 32]]
// Lenger ut har norgeskartet harde farger og få detaljer.
const NORWAY_MIN_ZOOM = 9

// Kartverkets gråtonekart gir et roligere bakteppe, så arrangementsmarkørene synes bedre.
const PLACE_ZOOM = 15

// Lenger ut enn dette mister kartet detaljene. Steder langt unna vises derfor ikke samtidig.
const NEARBY_METERS = 40000

const createPin = ({ label, images = [] }, index) => {
  const pin = document.createElement("span")
  pin.className = "map-pin"
  pin.style.setProperty("--i", index)

  if (images.length > 0) {
    const [image, fallback] = images
    const photo = document.createElement("img")
    photo.src = image
    photo.alt = ""
    photo.onerror = () => {
      photo.onerror = null
      if (fallback) photo.src = fallback
    }
    pin.append(photo)
  }

  const text = document.createElement("span")
  text.textContent = label
  pin.append(text)
  // Ikonet har ingen størrelse, så spissen på pinnen treffer alltid nøyaktig på punktet.
  return L.divIcon({ className: "map-pin-anchor", html: pin, iconSize: [0, 0] })
}

// På brede kart dekker infokortet venstre side, så punktene sentreres i resten.
const viewOptions = (map, maxZoom) => ({
  paddingTopLeft: [map.getSize().x >= 700 ? 420 : 60, 130],
  paddingBottomRight: [96, map.getSize().x >= 700 ? 50 : 70],
  maxZoom,
})

export default function LeafletMap({ points, selectedId, onSelect, focus, label }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef(new Map())
  const selectedRef = useRef(selectedId)
  const pointsKey = JSON.stringify(points)

  useEffect(() => {
    selectedRef.current = selectedId
  }, [selectedId])

  useEffect(() => {
    // Med berøring blar én finger på siden og to fingre flytter kartet. Ellers setter man seg fast i kartet.
    const isTouch = Boolean(window.matchMedia?.("(pointer: coarse)").matches)
    const map = L.map(containerRef.current, {
      dragging: !isTouch,
      scrollWheelZoom: false,
      zoomControl: false,
      minZoom: 2,
      maxZoom: 18,
      worldCopyJump: true,
    })
    mapRef.current = map

    L.control.zoom({ position: "topright", zoomInTitle: "Zoom inn", zoomOutTitle: "Zoom ut" }).addTo(map)
    L.control.scale({ position: "bottomright", imperial: false }).addTo(map)
    L.tileLayer(WORLD_URL, {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map)
    L.tileLayer(NORWAY_URL, {
      attribution: '&copy; <a href="https://www.kartverket.no/">Kartverket</a>',
      bounds: NORWAY_BOUNDS,
      minZoom: NORWAY_MIN_ZOOM,
      maxZoom: 18,
      // Kartverket navngir zoomnivåene med to siffer (00-18).
      zoom2: ({ z }) => String(z).padStart(2, "0"),
    }).addTo(map)

    // Markørene faller på plass når kartet kommer til syne, ikke mens det er utenfor skjermen.
    const container = containerRef.current
    const observer =
      window.IntersectionObserver &&
      new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return
          container.classList.add("map__leaflet--seen")
          observer.disconnect()
        },
        { threshold: 0.35 }
      )
    if (observer) observer.observe(container)
    else container.classList.add("map__leaflet--seen")

    return () => {
      observer?.disconnect()
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const markers = markersRef.current
    const currentPoints = JSON.parse(pointsKey)

    for (const [index, point] of currentPoints.entries()) {
      const marker = L.marker([point.latitude, point.longitude], {
        icon: createPin(point, index),
        title: point.title,
        riseOnHover: true,
      }).addTo(map)
      if (onSelect) marker.on("click", () => onSelect(point.id))
      markers.set(point.id, marker)
    }

    if (currentPoints.length > 0) {
      const positions = currentPoints.map((point) => L.latLng(point.latitude, point.longitude))
      const index = currentPoints.findIndex((point) => point.id === selectedRef.current)
      const center = positions[Math.max(0, index)]
      const bounds = positions.filter((position) => position.distanceTo(center) < NEARBY_METERS)
      map.fitBounds(bounds, { ...viewOptions(map, PLACE_ZOOM), animate: false })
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
    const bounds = L.latLngBounds([marker.getLatLng()])
    const options = viewOptions(map, PLACE_ZOOM)
    if (reduceMotion) map.fitBounds(bounds, { ...options, animate: false })
    else map.flyToBounds(bounds, { ...options, duration: 1.4 })
  }, [focus])

  return <div ref={containerRef} className="map__leaflet" role="region" aria-label={label} />
}
