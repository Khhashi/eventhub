import { afterEach, describe, expect, it, vi } from "vitest"
import { findCoordinates } from "../api/places"

const respondWith = (responses) => {
  const fetch = vi.fn(async (url) => ({
    ok: true,
    json: async () => responses[new URL(url).pathname] ?? {},
  }))
  vi.stubGlobal("fetch", fetch)
  return fetch
}

describe("findCoordinates", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("finds street addresses in Kartverket's address register", async () => {
    const fetch = respondWith({
      "/adresser/v1/sok": { adresser: [{ representasjonspunkt: { lat: 59.911, lon: 10.749 } }] },
    })

    expect(await findCoordinates("Karl Johans gate 1, 0154 Oslo")).toEqual({
      latitude: 59.911,
      longitude: 10.749,
    })
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it("prefers the town when a place name has several matches", async () => {
    respondWith({
      "/stedsnavn/v1/navn": {
        navn: [
          { navneobjekttype: "Bru", representasjonspunkt: { nord: 1, øst: 2 } },
          { navneobjekttype: "By", representasjonspunkt: { nord: 58.027, øst: 7.453 } },
        ],
      },
    })

    expect(await findCoordinates("Mandal")).toEqual({ latitude: 58.027, longitude: 7.453 })
  })

  it("falls back to OpenStreetMap when Kartverket has no match", async () => {
    respondWith({
      "/adresser/v1/sok": { adresser: [] },
      "/search": [{ lat: "59.93", lon: "10.96" }],
    })

    expect(await findCoordinates("Strømsveien, 1473 Lørenskog")).toEqual({
      latitude: 59.93,
      longitude: 10.96,
    })
  })

  it("finds cities abroad before small Norwegian places with the same name", async () => {
    respondWith({
      "/stedsnavn/v1/navn": {
        navn: [{ navneobjekttype: "Bruk", representasjonspunkt: { nord: 60, øst: 11 } }],
      },
      "/search": [{ lat: "48.85", lon: "2.35", address: { country_code: "fr" } }],
    })

    expect(await findCoordinates("Paris")).toEqual({ latitude: 48.85, longitude: 2.35, abroad: true })
  })

  it("uses the small Norwegian place when OpenStreetMap has no match", async () => {
    respondWith({
      "/stedsnavn/v1/navn": {
        navn: [{ navneobjekttype: "Bruk", representasjonspunkt: { nord: 60, øst: 11 } }],
      },
      "/search": [],
    })

    expect(await findCoordinates("Nordre Testgard")).toEqual({ latitude: 60, longitude: 11 })
  })
})
