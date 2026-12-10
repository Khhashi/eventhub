import { Suspense, lazy } from "react"
import { ArrowUpRightIcon } from "@heroicons/react/24/outline"
import { largeMap } from "../utils/map"

const LeafletMap = lazy(() => import("./LeafletMap.jsx"))

function MapLinks({ location, coordinates }) {
  if (!location) return null

  const position = coordinates && `${coordinates.latitude},${coordinates.longitude}`
  const map = largeMap(location, coordinates)
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(position || location)}`

  return (
    <div className="map__links">
      <a href={directionsUrl} target="_blank" rel="noreferrer" className="button-primary">
        Veibeskrivelse
      </a>
      <a href={map.url} target="_blank" rel="noreferrer" className="text-button">
        {map.label}
        <ArrowUpRightIcon aria-hidden="true" />
      </a>
    </div>
  )
}

// Kart med et svevende infokort. children er innholdet i kortet, over lenkene.
export default function MapFrame({ points, status, location, coordinates, children, ...mapProps }) {
  const isLookingUp = status === "Laster kart..."
  const showMap = points.length > 0 || isLookingUp
  const placeholder = (text) => <div className="map__placeholder" role="status">{text}</div>

  return (
    <div className="map">
      <div className="map__canvas">
        {showMap ? (
          <>
            <Suspense fallback={placeholder("Laster kart...")}>
              <LeafletMap points={points} {...mapProps} />
            </Suspense>
            {points.length === 0 && isLookingUp && (
              <div className="map__loading" role="status">Finner arrangementsstedene…</div>
            )}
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
