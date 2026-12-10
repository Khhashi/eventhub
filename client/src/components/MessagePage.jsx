import Logo from "./Logo"
import PhotoSlides from "./PhotoSlides"

// Sider med ett budskap: innlogging, utlogget profil, feil og 404.
// Bildet fyller skjermen, og menyen ligger oppå det. Flere bilder glir over i hverandre.
export default function MessagePage({ photos, title, text, children }) {
  return (
    <div className="message-page">
      <PhotoSlides photos={photos} />
      <div className="message-page__card">
        <Logo />
        <h1>{title}</h1>
        <p className="lead">{text}</p>
        {children}
      </div>
    </div>
  )
}
