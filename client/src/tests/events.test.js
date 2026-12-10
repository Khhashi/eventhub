import { describe, expect, it } from "vitest"
import { attendeeLabel, formatWhen, isWaiting, registerLabel, sortEvents } from "../utils/events"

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

describe("waiting list", () => {
  const [kari, ola, per] = ["kari", "ola", "per"].map((_id) => ({ _id }))

  it("gives the first ones a spot and lets the next in line take over", () => {
    const full = { capacity: 1, attendees: [kari, ola] }
    expect(isWaiting(full, kari)).toBe(false)
    expect(isWaiting(full, ola)).toBe(true)
    expect(isWaiting({ ...full, attendees: [ola] }, ola)).toBe(false)
  })

  it.each([
    [{ attendees: [kari] }, "1 påmeldt", "Meld deg på"],
    [{ capacity: 2, attendees: [kari] }, "1 av 2 plasser tatt", "Meld deg på"],
    [{ capacity: 1, attendees: [kari] }, "Fullt", "Still deg på venteliste"],
    [{ capacity: 1, attendees: [per] }, "Fullt", "Meld deg av"],
    [{ capacity: 1, attendees: [kari, per] }, "Fullt, 1 på venteliste", "Forlat ventelisten"],
  ])("describes %o", (event, label, action) => {
    expect(attendeeLabel(event)).toBe(label)
    expect(registerLabel(event, per)).toBe(action)
  })
})
