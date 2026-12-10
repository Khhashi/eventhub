const CATEGORY_LABELS = {
  Music: "Musikk",
  Tech: "Teknologi",
  Sports: "Sport",
}

const ROLE_LABELS = {
  admin: "Administrator",
  organizer: "Arrangør",
  user: "Bruker",
}

const DAY_MS = 24 * 60 * 60 * 1000

const startOfDay = (value) => {
  const date = new Date(value)
  date.setHours(0, 0, 0, 0)
  return date
}

export const categoryLabel = (category) =>
  CATEGORY_LABELS[category] || category || "Generelt"

export const roleLabel = (role) => ROLE_LABELS[role] || ROLE_LABELS.user

export const daysUntil = (date) =>
  Math.round((startOfDay(date) - startOfDay(new Date())) / DAY_MS)

export const isPast = (event) => daysUntil(event.date) < 0

// Kommende først (nærmest i tid øverst), deretter tidligere (nyeste øverst).
export const sortEvents = (events) =>
  [...events].sort((a, b) => {
    const aPast = isPast(a)
    if (aPast !== isPast(b)) return aPast ? 1 : -1
    const difference =
      startOfDay(a.date) - startOfDay(b.date) || (a.time || "").localeCompare(b.time || "")
    return aPast ? -difference : difference
  })

export const formatLongDate = (date) =>
  new Date(date).toLocaleDateString("nb-NO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })

// Klokkeslettet er lokal tid på stedet, og regnes derfor ikke om.
export const formatWhen = ({ date, time }) =>
  time ? `${formatLongDate(date)} kl.\u00a0${time}` : formatLongDate(date)

export const formatShortDate = (date) =>
  new Date(date).toLocaleDateString("nb-NO", { day: "numeric", month: "short" })

export const eventImageUrl = (event) =>
  event.imageUpdatedAt
    ? `${import.meta.env.VITE_API_URL || ""}/api/events/${event._id}/image?v=${Date.parse(event.imageUpdatedAt)}`
    : null

export const attendeeLabel = (event) => {
  const count = event.attendees?.length || 0
  return `${count} ${count === 1 ? "påmeldt" : "påmeldte"}`
}

export const isAttending = (event, user) =>
  Boolean(user) &&
  Boolean(event.attendees?.some((a) => a === user._id || a._id === user._id))
