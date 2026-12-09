import { useState } from "react"
import { PhotoIcon } from "@heroicons/react/24/outline"
import { prepareImage } from "../utils/image"

const SUPPORTED_TYPES = ["image/jpeg", "image/png", "image/webp"]

export default function ImagePicker({ image, onChange }) {
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleFile = async (event) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ""
    if (!file) return

    if (!SUPPORTED_TYPES.includes(file.type)) {
      setError("Velg et JPEG-, PNG- eller WebP-bilde.")
      return
    }

    setError("")
    setLoading(true)
    try {
      onChange(await prepareImage(file))
    } catch {
      setError("Bildet kunne ikke leses. Prøv et annet bilde.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="image-picker">
      <p className="image-picker__label">Bilde (valgfritt)</p>
      {image && <img src={image} alt="Valgt bilde" />}
      <div className="button-row">
        <label className="file-button button-secondary">
          <PhotoIcon className="button-icon" aria-hidden="true" />
          {loading ? "Henter bildet..." : image ? "Bytt bilde" : "Velg bilde"}
          <input
            type="file"
            accept={SUPPORTED_TYPES.join(",")}
            onChange={handleFile}
            disabled={loading}
          />
        </label>
        {image && (
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setError("")
              onChange(null)
            }}
          >
            Fjern bilde
          </button>
        )}
      </div>
      {error ? (
        <p className="image-picker__error" role="alert">{error}</p>
      ) : (
        !image && <p className="image-picker__hint">Uten eget bilde viser vi et som passer til temaet.</p>
      )}
    </div>
  )
}
