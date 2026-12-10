import { useState } from "react"
import { getCoverPhoto } from "../utils/cover"
import { eventImageUrl, isPast } from "../utils/events"

// Viser arrangementets eget bilde, eller et stemningsbilde når det mangler eller ikke kan lastes.
export default function EventCover({ event, image = eventImageUrl(event), priority = false, children }) {
  const [failedImage, setFailedImage] = useState(null)
  const ownImage = image && image !== failedImage ? image : null
  const isMuted = Boolean(event.date) && isPast(event)

  return (
    <div className={`cover${isMuted ? " cover--muted" : ""}`}>
      <img
        src={ownImage || getCoverPhoto(event)}
        alt=""
        loading={priority ? "eager" : "lazy"}
        onError={() => ownImage && setFailedImage(ownImage)}
      />
      {children}
    </div>
  )
}
