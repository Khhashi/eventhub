import { useCallback, useEffect, useState } from "react"
import { request } from "../api/http"
import { Link } from "react-router-dom"
import { XMarkIcon } from "@heroicons/react/24/outline"
import EventCover from "../components/EventCover"
import { prepareImage } from "../utils/image"
import { PAGE_PHOTOS } from "../utils/cover"
import MessagePage from "../components/MessagePage"
import { formatWhen, isWaiting, roleLabel, sortEvents } from "../utils/events"

const supportedPictureTypes = ["image/jpeg", "image/png", "image/webp"]
// Profilbilder vises i alle lister, så de må være små.
const PICTURE_SIZE = 400

function ProfileEvents({ title, events, empty, action, user }) {
  return (
    <section>
      <h2>{title} ({events.length})</h2>
      {events.length === 0 ? (
        <p className="profile-empty">{empty} {action}</p>
      ) : (
        <ul className="event-rows">
          {sortEvents(events).map((event) => (
            <li key={event._id} className="event-row">
              <EventCover event={event} />
              <div>
                <h3><Link to={`/events/${event._id}`}>{event.title}</Link></h3>
                <p>{formatWhen(event)}</p>
                <p>{event.location}</p>
                {isWaiting(event, user) && <p className="event-row__waiting">Du står på venteliste</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function DeleteAccount({ onDeleted }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await request("/auth/me", { method: "DELETE" })
      onDeleted?.()
    } catch {
      setError("Kunne ikke slette kontoen. Prøv igjen.")
      setBusy(false)
    }
  }

  return (
    <section className="profile-delete">
      <h2>Slett konto</h2>
      <p>
        Kontoen, arrangementene du har laget og påmeldingene dine slettes for godt.{" "}
        <Link to="/personvern">Les om personvern</Link>.
      </p>
      {confirming ? (
        <div className="button-row">
          <button type="button" className="button-danger" onClick={remove} disabled={busy}>
            {busy ? "Sletter..." : "Ja, slett kontoen min"}
          </button>
          <button type="button" className="button-secondary" onClick={() => setConfirming(false)} disabled={busy}>
            Avbryt
          </button>
        </div>
      ) : (
        <button type="button" className="button-secondary" onClick={() => setConfirming(true)}>
          Slett konto
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}

export default function Profile({ onAccountDeleted }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [isLoggedOut, setIsLoggedOut] = useState(false)
  const [pictureMessage, setPictureMessage] = useState(null)
  const [pictureLoading, setPictureLoading] = useState(false)
  const [pictureError, setPictureError] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await request("/auth/profile")
      setData(res)
      setError("")
      setIsLoggedOut(false)
    } catch (err) {
      // Check if error is 401 (unauthorized)
      if (err.response?.status === 401) {
        setIsLoggedOut(true)
        setError("")
      } else {
        setError("Kunne ikke hente profil. Prøv igjen senere.")
        setIsLoggedOut(false)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(load)
  }, [load])

  if (loading) {
    return <div className="page"><div className="skeleton skeleton--block" /></div>
  }

  if (isLoggedOut) {
    return (
      <MessagePage
        photos={PAGE_PHOTOS.profile}
        title="Logg inn for å se profilen din"
        text="Her finner du dine arrangementer og påmeldinger."
      >
        <Link to="/login" className="button-primary">Gå til innlogging</Link>
      </MessagePage>
    )
  }

  if (error) {
    return (
      <MessagePage photos={PAGE_PHOTOS.error} title="En feil oppstod" text={error}>
        <button type="button" onClick={() => load()} className="button-primary">
          Prøv igjen
        </button>
        <Link to="/events" className="button-secondary">Tilbake til arrangementer</Link>
      </MessagePage>
    )
  }

  const { user, createdEvents, registeredEvents } = data

  const handlePictureUpload = async (event) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ""
    if (!file) return

    if (!supportedPictureTypes.includes(file.type)) {
      setPictureMessage({
        type: "error",
        text: "Velg et JPEG-, PNG- eller WebP-bilde.",
      })
      return
    }

    setPictureLoading(true)
    setPictureMessage(null)
    setPictureError(false)

    let picture
    try {
      picture = await prepareImage(file, PICTURE_SIZE)
    } catch {
      setPictureMessage({ type: "error", text: "Bildet kunne ikke leses. Prøv et annet bilde." })
      setPictureLoading(false)
      return
    }

    try {
      const result = await request("/auth/profile/picture", {
        method: "PUT",
        body: JSON.stringify({ picture }),
      })
      setData((current) => ({
        ...current,
        user: { ...current.user, picture: result.picture },
      }))
      setPictureMessage({ type: "success", text: "Profilbildet er oppdatert." })
    } catch {
      setPictureMessage({ type: "error", text: "Kunne ikke laste opp profilbildet." })
    } finally {
      setPictureLoading(false)
    }
  }

  const handlePictureRemove = async () => {
    setPictureLoading(true)
    setPictureMessage(null)
    try {
      await request("/auth/profile/picture", { method: "DELETE" })
      setData((current) => ({
        ...current,
        user: { ...current.user, picture: "" },
      }))
      setPictureMessage({ type: "success", text: "Profilbildet er fjernet." })
    } catch {
      setPictureMessage({ type: "error", text: "Kunne ikke fjerne profilbildet." })
    } finally {
      setPictureLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="profile-header">
        <div className="profile-avatar-wrap">
          <div className="profile-avatar">
            {user.picture && !pictureError ? (
              <img
                src={user.picture}
                alt="Profilbilde"
                onError={() => setPictureError(true)}
              />
            ) : (
              user.name?.charAt(0)?.toUpperCase() || "U"
            )}
          </div>
          {user.picture && (
            <button
              type="button"
              className="profile-picture-remove"
              onClick={handlePictureRemove}
              disabled={pictureLoading}
              aria-label="Fjern profilbilde"
              title="Fjern profilbilde"
            >
              <XMarkIcon aria-hidden="true" />
            </button>
          )}
        </div>
        <div>
          <h1>{user.name}</h1>
          <p className="lead">
            {roleLabel(user.role)}
            {user.email && <>, {user.email}</>}
          </p>
          <label className="file-button button-secondary">
            {pictureLoading ? "Laster opp..." : "Bytt profilbilde"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePictureUpload}
              disabled={pictureLoading}
            />
          </label>
          {pictureMessage && (
            <p
              className={`profile-picture-message profile-picture-message--${pictureMessage.type}`}
              role={pictureMessage.type === "error" ? "alert" : "status"}
            >
              {pictureMessage.text}
            </p>
          )}
        </div>
      </div>

      <div className="profile-grid">
        <ProfileEvents
          title="Påmeldt"
          events={registeredEvents}
          user={user}
          empty="Du er ikke påmeldt noe ennå."
          action={<Link to="/events">Finn et arrangement</Link>}
        />
        <ProfileEvents
          title="Laget av meg"
          events={createdEvents}
          empty="Du har ikke laget noe ennå."
          action={<Link to="/create">Opprett arrangement</Link>}
        />
      </div>

      <DeleteAccount onDeleted={onAccountDeleted} />
    </div>
  )
}
