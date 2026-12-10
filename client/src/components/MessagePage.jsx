// Enkle sider med ett budskap: innlogging, utlogget profil, feil og 404.
export default function MessagePage({ photo, title, text, children }) {
  return (
    <div className="page message-page">
      <div>
        <h1>{title}</h1>
        <p className="lead">{text}</p>
        <div className="button-row">{children}</div>
      </div>
      <div className="cover">
        <img src={photo} alt="" />
      </div>
    </div>
  )
}
