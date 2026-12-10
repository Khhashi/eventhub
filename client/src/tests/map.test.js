import { describe, expect, it } from "vitest"
import { groupByPlace, norgeskartUrl, toPoint, toUtm33 } from "../utils/map"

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

describe("toUtm33", () => {
  it.each([
    ["Oslo", 59.9139, 10.7522, 262560, 6649444],
    ["Mandal", 58.027, 7.45, 54631, 6456665],
    ["Kirkenes", 69.727, 30.045, 1076688, 7806963],
  ])("gives Kartverket's coordinates for %s", (place, latitude, longitude, east, north) => {
    expect(toUtm33({ latitude, longitude })).toEqual({ east, north })
  })
})

describe("norgeskartUrl", () => {
  it("searches for the place when the position is unknown", () => {
    expect(norgeskartUrl("Møllergata, Oslo")).toBe("https://norgeskart.no/?sok=M%C3%B8llergata%2C%20Oslo")
  })
})
