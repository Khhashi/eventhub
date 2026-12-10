import { describe, expect, it } from "vitest"
import { formatWhen, sortEvents } from "../utils/events"

describe("formatWhen", () => {
  it("shows the time when there is one", () => {
    expect(formatWhen({ date: "2026-12-20", time: "18:30" })).toBe("søndag 20. desember 2026 kl.\u00a018:30")
    expect(formatWhen({ date: "2026-12-20" })).toBe("søndag 20. desember 2026")
  })
})

describe("sortEvents", () => {
  it("sorts events on the same day by time", () => {
    const events = [
      { title: "Kveld", date: "2099-12-20", time: "19:00" },
      { title: "Morgen", date: "2099-12-20", time: "09:00" },
      { title: "Dagen før", date: "2099-12-19", time: "22:00" },
    ]

    expect(sortEvents(events).map((event) => event.title)).toEqual(["Dagen før", "Morgen", "Kveld"])
  })
})
