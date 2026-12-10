import { photoPosition } from "../utils/cover"

// Bilder som glir over i hverandre. Uten animasjon vises bare det første.
export default function PhotoSlides({ photos }) {
  return (
    <div className="photo-slides" aria-hidden="true">
      {photos.map((photo, index) => (
        <img
          key={photo}
          src={photo}
          alt=""
          style={{ "--i": index, objectPosition: photoPosition(photo) }}
        />
      ))}
    </div>
  )
}
