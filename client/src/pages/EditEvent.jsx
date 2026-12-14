import React, { useCallback, useEffect, useState } from "react"
import { Link, useParams, useNavigate } from "react-router-dom"
import { fetchEventById, updateEvent } from "../api/events"
import AddressAutocomplete from "../components/AddressAutocomplete"
import { CATEGORY_OPTIONS, eventImageUrl } from "../utils/events"
import ImagePicker from "../components/ImagePicker"
import EventPreview from "../components/EventPreview"
import { clearFormDraft, readFormDraft, saveFormDraft } from "../utils/formDraft"

export default function EditEvent() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [form, setForm] = useState(null)
  // Bildet holdes utenfor tekstfeltene, så skrevet tekst aldri kan bli brukt som bildeadresse.
  // Udefinert betyr at bildet ikke er endret, null at det er fjernet.
  const [newImage, setNewImage] = useState(undefined)
  const [savedImage, setSavedImage] = useState(null)
  const [error, setError] = useState("")
  const [loadError, setLoadError] = useState("")
  const [loadStatus, setLoadStatus] = useState("loading")
  const [loading, setLoading] = useState(false)
  const draftKey = `eventhub:edit-draft:${id}`

  useEffect(() => {
    if (form) saveFormDraft(draftKey, form, [
      "title",
      "description",
      "date",
      "time",
      "location",
      "capacity",
      "category",
      "customCategory",
    ])
  }, [draftKey, form])

  const load = useCallback(async () => {
    setLoadStatus("loading")
    setLoadError("")
    try {
      const event = await fetchEventById(id)

      if (!event) {
        setLoadStatus("notFound")
        return
      }

      const standardCategories = CATEGORY_OPTIONS.map(({ value }) => value)
      const hasCategory = Boolean(event.category)
      const initialForm = {
        ...event,
        category: !hasCategory || standardCategories.includes(event.category)
          ? event.category || ""
          : "Annet",
        customCategory: hasCategory && !standardCategories.includes(event.category)
          ? event.category
          : "",
        date: event.date?.split("T")[0] || "",
        time: event.time || "",
        capacity: event.capacity || "",
      }
      setForm(readFormDraft(draftKey, initialForm))
      setSavedImage(eventImageUrl(event))
      setNewImage(undefined)
      setLoadStatus("ready")
    } catch (loadError) {
      if (loadError.response?.status === 404) {
        setLoadStatus("notFound")
      } else {
        setLoadError("Kunne ikke laste arrangementet.")
        setLoadStatus("error")
      }
    }
  }, [id])

  useEffect(() => {
    void Promise.resolve().then(load)
  }, [load])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setLoading(true)
    setError("")

    try {
      const { customCategory, ...eventData } = form
      eventData.capacity = form.capacity ? Number(form.capacity) : null
      if (form.category || customCategory) {
        eventData.category = form.category === "Annet" ? customCategory : form.category
      } else {
        delete eventData.category
      }
      await updateEvent(id, newImage === undefined ? eventData : { ...eventData, image: newImage })
      clearFormDraft(draftKey)

      navigate("/events")

    } catch (err) {
      setError(
        err.response?.status === 400
          ? err.response.data.message
          : "Du må være innlogget og eie arrangementet for å redigere det."
      )
    }

    setLoading(false)
  }

  if (loadStatus === "loading") {
    return <div className="page" role="status">Laster arrangement...</div>
  }

  if (loadStatus === "notFound") {
    return (
      <div className="page">
        <div className="empty">
          <h2>Arrangementet finnes ikke</h2>
          <Link to="/events" className="button-secondary">Tilbake til arrangementer</Link>
        </div>
      </div>
    )
  }

  if (loadStatus === "error") {
    return (
      <div className="page">
        <div className="empty">
          <h2>{loadError}</h2>
          <button type="button" className="button-secondary" onClick={() => void load()}>
            Prøv igjen
          </button>
          <Link to="/events" className="button-secondary">Tilbake til arrangementer</Link>
        </div>
      </div>
    )
  }

  const currentImage = newImage === undefined ? savedImage : newImage

  return (
    <div className="page form-page">
      <div>
        <h1>Rediger arrangement</h1>

        {error && (
          <div className="message message--error" role="status" aria-live="polite">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="edit-title">Tittel</label>
          <input
            id="edit-title"
            maxLength={120}
            name="title"
            placeholder="Tittel"
            value={form.title}
            onChange={handleChange}
            required
          />

          <label htmlFor="edit-description">Beskrivelse</label>
          <textarea
            id="edit-description"
            maxLength={5000}
            name="description"
            placeholder="Beskrivelse"
            value={form.description}
            onChange={handleChange}
            required
          />

          <ImagePicker
            image={currentImage}
            onChange={setNewImage}
          />

          <div className="field-pair">
            <div>
              <label htmlFor="edit-date">Dato</label>
              <input
                id="edit-date"
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label htmlFor="edit-time">Klokkeslett</label>
              <input
                id="edit-time"
                type="time"
                name="time"
                value={form.time}
                onChange={handleChange}
              />
            </div>
          </div>

          <label htmlFor="edit-location">Sted</label>
          <AddressAutocomplete
            id="edit-location"
            value={form.location}
            onChange={handleChange}
          />

          <label htmlFor="edit-capacity">Antall plasser (valgfritt)</label>
          <input
            id="edit-capacity"
            type="number"
            inputMode="numeric"
            min="1"
            max="10000"
            name="capacity"
            placeholder="Plass til alle"
            value={form.capacity}
            onChange={handleChange}
          />

          <label htmlFor="edit-category">Kategori</label>
          <select
            id="edit-category"
            name="category"
            value={form.category || ""}
            onChange={handleChange}
          >
            <option value="">Velg kategori</option>
            {CATEGORY_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>

          {form.category === "Annet" && (
            <>
              <label htmlFor="edit-custom-category">Skriv kategori</label>
              <textarea
                id="edit-custom-category"
                maxLength={60}
                name="customCategory"
                value={form.customCategory || ""}
                onChange={handleChange}
                placeholder="F.eks. frivillighet eller kultur"
                rows="2"
              />
            </>
          )}

          <div className="button-row">
            <button
              type="submit"
              className="button-primary"
              disabled={loading}
            >
              {loading ? "Lagrer..." : "Lagre endringer"}
            </button>
            <Link to={`/events/${id}`} className="button-secondary">Avbryt</Link>
          </div>
        </form>
      </div>

      <aside className="form-page__preview">
        <h2>Slik ser det ut</h2>
        <EventPreview
          title={form.title}
          image={currentImage}
          date={form.date}
          time={form.time}
          location={form.location}
          category={form.category === "Annet" ? form.customCategory : form.category}
        />
      </aside>
    </div>
  )
}
