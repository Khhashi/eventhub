import React, { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { createEvent } from "../api/events"
import AddressAutocomplete from "../components/AddressAutocomplete"
import ImagePicker from "../components/ImagePicker"
import EventPreview from "../components/EventPreview"
import { CATEGORY_OPTIONS } from "../utils/events"
import { clearFormDraft, readFormDraft, saveFormDraft } from "../utils/formDraft"

const EMPTY_FORM = {
  title: "",
  description: "",
  date: "",
  time: "",
  location: "",
  capacity: "",
  category: "",
  customCategory: "",
}

export default function CreateEvent() {
  const navigate = useNavigate()

  const draftKey = "eventhub:create-draft"
  const [form, setForm] = useState(() => readFormDraft(draftKey, EMPTY_FORM))

  useEffect(() => {
    saveFormDraft(draftKey, form)
  }, [form])

  // Bildet holdes utenfor tekstfeltene, så skrevet tekst aldri kan bli brukt som bildeadresse.
  const [image, setImage] = useState(null)
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError("")
    setSuccess("")
    setLoading(true)

    try {
      const { customCategory, ...eventData } = form
      eventData.capacity = form.capacity ? Number(form.capacity) : null
      eventData.category = form.category === "Annet" ? customCategory : form.category
      await createEvent(image ? { ...eventData, image } : eventData)

      clearFormDraft(draftKey)
      setSuccess("Arrangementet er opprettet.")

      setForm(EMPTY_FORM)
      setImage(null)

      setTimeout(() => {
        navigate("/events")
      }, 1000)

    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message)
      } else {
        setError("Noe gikk galt. Prøv igjen.")
      }
    }

    setLoading(false)
  }

  return (
    <div className="page form-page">
      <div>
        <h1>Opprett arrangement</h1>

        {success && (
          <div className="message message--success" role="status" aria-live="polite">
            {success}
          </div>
        )}

        {error && (
          <div className="message message--error" role="status" aria-live="polite">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="title">Tittel</label>
          <input
            id="title"
            maxLength={120}
            name="title"
            placeholder="Tittel, f.eks. Sommerfest"
            value={form.title}
            onChange={handleChange}
            required
          />

          <label htmlFor="description">Beskrivelse</label>
          <textarea
            id="description"
            maxLength={5000}
            name="description"
            placeholder="Hva bør deltakerne vite?"
            value={form.description}
            onChange={handleChange}
            required
          />

          <ImagePicker image={image} onChange={setImage} />

          <div className="field-pair">
            <div>
              <label htmlFor="date">Dato</label>
              <input
                id="date"
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label htmlFor="time">Klokkeslett</label>
              <input
                id="time"
                type="time"
                name="time"
                value={form.time}
                onChange={handleChange}
              />
            </div>
          </div>

          <label htmlFor="location">Sted</label>
          <AddressAutocomplete
            id="location"
            value={form.location}
            onChange={handleChange}
          />

          <label htmlFor="capacity">Antall plasser (valgfritt)</label>
          <input
            id="capacity"
            type="number"
            inputMode="numeric"
            min="1"
            max="10000"
            name="capacity"
            placeholder="Plass til alle"
            value={form.capacity}
            onChange={handleChange}
          />

          <label htmlFor="category">Kategori</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">Velg kategori</option>
            {CATEGORY_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>

          {form.category === "Annet" && (
            <>
              <label htmlFor="custom-category">Skriv kategori</label>
              <textarea
                id="custom-category"
                maxLength={60}
                name="customCategory"
                value={form.customCategory}
                onChange={handleChange}
                placeholder="F.eks. frivillighet eller kultur"
                rows="2"
                required
              />
            </>
          )}

          <div className="button-row">
            <button
              type="submit"
              className="button-primary"
              disabled={loading}
            >
              {loading ? "Oppretter..." : "Opprett arrangement"}
            </button>
            <Link to="/events" className="button-secondary">Avbryt</Link>
          </div>
        </form>
      </div>

      <aside className="form-page__preview">
        <h2>Slik ser det ut</h2>
        <EventPreview
          title={form.title}
          image={image}
          date={form.date}
          time={form.time}
          location={form.location}
          category={form.category === "Annet" ? form.customCategory : form.category}
        />
      </aside>
    </div>
  )
}
