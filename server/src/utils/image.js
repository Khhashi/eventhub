const IMAGE_PATTERN = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/
const MAX_LENGTH = 3 * 1024 * 1024

// De første bytene avslører hva filen egentlig er, uansett hva avsenderen påstår.
const hasSignature = ({ type, data }) => {
  switch (type) {
    case "image/jpeg":
      return data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))
    case "image/png":
      return data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    case "image/webp":
      return data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP"
    default:
      return false
  }
}

export const parseImage = (image) => {
  const match = IMAGE_PATTERN.exec(image || "")
  return match ? { type: match[1], data: Buffer.from(match[2], "base64") } : null
}

// Returnerer en feilmelding, eller null når bildet kan lagres.
export const validateImage = (image) => {
  if (typeof image !== "string") return "Last opp et gyldig bilde."
  if (image.length > MAX_LENGTH) return "Bildet er for stort. Maks størrelse er 2 MB."

  const parsed = parseImage(image)
  if (!parsed || !hasSignature(parsed)) {
    return "Last opp et JPEG-, PNG- eller WebP-bilde."
  }
  return null
}
