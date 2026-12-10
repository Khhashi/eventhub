import { describe, expect, it } from "vitest"
import { createCalendarFile } from "../utils/calendar"

describe("createCalendarFile", () => {
  it("creates an all-day event and escapes the text", () => {
    const file = createCalendarFile({
      _id: "1",
      title: "Tur, skog; og fjell",
      description: "Linje 1\nLinje 2",
      location: "Oslo",
      date: new Date(2026, 11, 31, 1).toISOString(),
    })

    expect(file).toContain("DTSTART;VALUE=DATE:20261231\r\n")
    expect(file).toContain("DTEND;VALUE=DATE:20270101\r\n")
    expect(file).toContain("SUMMARY:Tur\\, skog\\; og fjell\r\n")
    expect(file).toContain("DESCRIPTION:Linje 1\\nLinje 2\r\n")
    expect(file).toMatch(/DTSTAMP:\d{8}T\d{6}Z/)
  })

  it("starts at the chosen time", () => {
    const file = createCalendarFile({ _id: "1", title: "Tur", date: "2026-12-20", time: "18:30" })

    expect(file).toContain("DTSTART:20261220T183000\r\n")
    expect(file).not.toContain("DTEND")
  })
})
