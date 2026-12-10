const TEXT_FIELDS = {
  title: { label: "Tittelen", max: 120 },
  description: { label: "Beskrivelsen", max: 5000 },
  location: { label: "Stedet", max: 200 },
  category: { label: "Kategorien", max: 60 },
}

// Sjekker feltene som er sendt inn. Returnerer en feilmelding, eller null når alt er gyldig.
export default function validateEvent(data) {
  for (const [field, { label, max }] of Object.entries(TEXT_FIELDS)) {
    const value = data[field]
    if (value === undefined) continue
    if (typeof value !== "string" || !value.trim()) return `${label} må fylles ut.`
    if (value.length > max) return `${label} kan ha maks ${max} tegn.`
  }

  if (data.date !== undefined) {
    const isValid = typeof data.date === "string" && !Number.isNaN(Date.parse(data.date))
    if (!isValid) return "Datoen er ugyldig."
  }

  // Tomt klokkeslett betyr at det ikke er bestemt.
  if (data.time !== undefined && data.time !== "") {
    const isValid = typeof data.time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(data.time)
    if (!isValid) return "Klokkeslettet er ugyldig."
  }

  // null betyr at det er plass til alle.
  if (data.capacity !== undefined && data.capacity !== null) {
    const isValid = Number.isInteger(data.capacity) && data.capacity >= 1 && data.capacity <= 10000
    if (!isValid) return "Antall plasser må være et helt tall fra 1 til 10000."
  }

  return null
}
