import MapFrame from "./MapFrame"
import useCoordinates from "../hooks/useCoordinates"
import { lookupStatus } from "../utils/map"

// Kart for ett sted.
export default function MapPreview({ location, label = "Her", images }) {
  const place = location?.trim() || ""
  const result = useCoordinates([place])[place]
  const coordinates = result?.coordinates

  return (
    <MapFrame
      points={coordinates ? [{ id: place, ...coordinates, label, images, title: place }] : []}
      selectedId={place}
      label={`Kart som viser ${place}`}
      status={lookupStatus(place, result)}
      location={place}
      coordinates={coordinates}
    >
      <p className="map__title">{place || "Sted mangler"}</p>
    </MapFrame>
  )
}
