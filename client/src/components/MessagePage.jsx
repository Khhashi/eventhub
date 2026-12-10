import { photoPosition } from "../utils/cover"
import Logo from "./Logo"

// Sider med ett budskap: innlogging, utlogget profil, feil og 404.
// Bildet fyller skjermen, og menyen ligger oppå det. Flere bilder glir over i hverandre.
export default function MessagePage({ photos, title, text, children }) {
  return (
    <div className="message-page">
      <div className="message-page__photos" aria-hidden="true">
        {photos.map((photo, index) => (
          <img
            key={photo}
            src={photo}
            alt=""
            style={{ "--i": index, objectPosition: photoPosition(photo) }}
          />
        ))}
      </div>
      <div className="message-page__card">
        <Logo />
        <h1>{title}</h1>
        <p className="lead">{text}</p>
        {children}
      </div>
    </div>
  )
}
