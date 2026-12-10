import { Suspense, lazy } from "react"
import { ArrowUpRightIcon } from "@heroicons/react/24/outline"

const LeafletMap = lazy(() => import("./LeafletMap.jsx"))

function MapLinks({ location, coordinates }) {
  if (!location) return null

  const position = coordinates && `${coordinates.latitude},${coordinates.longitude}`
  const mapUrl = coordinates
    ? `https://www.openstreetmap.org/?mlat=${coordinates.latitude}&mlon=${coordinates.longitude}#map=16/${coordinates.latitude}/${coordinates.longitude}`
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(location)}`
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(position || location)}`

  return (
    <div className="map__links">
      <a href={directionsUrl} target="_blank" rel="noreferrer" className="button-primary">
        Veibeskrivelse
      </a>
      <a href={mapUrl} target="_blank" rel="noreferrer" className="text-button">
        Større kart
        <ArrowUpRightIcon aria-hidden="true" />
      </a>
    </div>
  )
}

// Kart med et svevende infokort. children er innholdet i kortet, over lenkene.
export default function MapFrame({ points, status, location, coordinates, children, ...mapProps }) {
  const placeholder = (text) => <div className="map__placeholder" role="status">{text}</div>

  return (
    <div className="map">
      <div className="map__canvas">
        {points.length > 0 ? (
          <>
            <Suspense fallback={placeholder("Laster kart...")}>
              <LeafletMap points={points} {...mapProps} />
            </Suspense>
            <p className="map__hint">Flytt kartet med to fingre</p>
          </>
        ) : (
          placeholder(status)
        )}
      </div>
      <div className="map__card">
        {children}
        <MapLinks location={location} coordinates={coordinates} />
      </div>
    </div>
  )
}
