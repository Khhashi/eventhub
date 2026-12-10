const IMAGE_PATTERN = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/
const MAX_LENGTH = 3 * 1024 * 1024

// Returnerer en feilmelding, eller null når bildet kan lagres.
export const validateImage = (image) => {
  if (typeof image !== "string") return "Last opp et gyldig bilde."
  if (image.length > MAX_LENGTH) return "Bildet er for stort. Maks størrelse er 2 MB."
  if (!IMAGE_PATTERN.test(image)) return "Last opp et JPEG-, PNG- eller WebP-bilde."
  return null
}

export const parseImage = (image) => {
  const match = IMAGE_PATTERN.exec(image || "")
  return match ? { type: match[1], data: Buffer.from(match[2], "base64") } : null
}
