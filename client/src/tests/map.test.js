import { describe, expect, it } from "vitest"
import { groupByPlace, toPoint } from "../utils/map"

describe("groupByPlace", () => {
  it("gathers events at the same place in one pin and skips unknown places", () => {
    const oslo = { coordinates: { latitude: 59.9, longitude: 10.7 } }
    const events = [
      { _id: "1", title: "Tur", location: "Oslo", date: "2026-12-13" },
      { _id: "2", title: "Fotball", location: "Oslo ", date: "2026-12-20" },
      { _id: "3", title: "Ukjent", location: "Ingensteds", date: "2026-12-20" },
    ]

    const points = groupByPlace(events, { Oslo: oslo, Ingensteds: { coordinates: null } }).map(toPoint)

    expect(points).toEqual([
      {
        id: "1",
        latitude: 59.9,
        longitude: 10.7,
        label: "2 arrangementer",
        images: [expect.stringContaining("tur")],
        title: "Tur, Fotball",
      },
    ])
  })
})
