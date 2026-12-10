const toIcsDate = (date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("")

const escapeText = (text) => String(text).replace(/[,;\\]/g, "\\$&").replace(/\r?\n/g, "\\n")

// Arrangementer har bare dato, så de legges inn som heldagshendelser.
export function createCalendarFile(event, now = new Date()) {
  const start = new Date(event.date)

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Moteplass//Arrangement//NO",
    "BEGIN:VEVENT",
    `UID:${event._id}@moteplass`,
    `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, "")}`,
    `DTSTART;VALUE=DATE:${toIcsDate(start)}`,
    `DTEND;VALUE=DATE:${toIcsDate(new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1))}`,
    `SUMMARY:${escapeText(event.title)}`,
    `DESCRIPTION:${escapeText(event.description)}`,
    `LOCATION:${escapeText(event.location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n")
}
