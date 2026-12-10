import { useState } from "react"
import { getCoverPhoto, photoPosition } from "../utils/cover"
import { eventImageUrl, isPast } from "../utils/events"

// Viser arrangementets eget bilde, eller et stemningsbilde når det mangler eller ikke kan lastes.
export default function EventCover({
  event,
  image = eventImageUrl(event),
  priority = false,
  children,
}) {
  const [failedImage, setFailedImage] = useState(null)
  const ownImage = image && image !== failedImage ? image : null
  const photo = getCoverPhoto(event)
  const isMuted = Boolean(event.date) && isPast(event)

  return (
    <div className={`cover${isMuted ? " cover--muted" : ""}`}>
      <img
        src={ownImage || photo}
        style={ownImage ? undefined : { objectPosition: photoPosition(photo) }}
        alt=""
        loading={priority ? "eager" : "lazy"}
        onError={() => ownImage && setFailedImage(ownImage)}
      />
      {children}
    </div>
  )
}
