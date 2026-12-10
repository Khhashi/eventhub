const toIcsDate = (date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("")

const escapeText = (text) => String(text).replace(/[,;\\]/g, "\\$&").replace(/\r?\n/g, "\\n")

// Med klokkeslett settes bare starten, siden sluttiden ikke er kjent.
// Uten klokkeslett blir det en heldagshendelse.
const calendarTimes = ({ date, time }) => {
  const start = new Date(date)
  if (time) return [`DTSTART:${toIcsDate(start)}T${time.replace(":", "")}00`]

  const nextDay = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1)
  return [`DTSTART;VALUE=DATE:${toIcsDate(start)}`, `DTEND;VALUE=DATE:${toIcsDate(nextDay)}`]
}

export function createCalendarFile(event, now = new Date()) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Moteplass//Arrangement//NO",
    "BEGIN:VEVENT",
    `UID:${event._id}@moteplass`,
    `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, "")}`,
    ...calendarTimes(event),
    `SUMMARY:${escapeText(event.title)}`,
    `DESCRIPTION:${escapeText(event.description)}`,
    `LOCATION:${escapeText(event.location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n")
}
