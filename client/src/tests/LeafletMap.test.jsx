import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import L from "leaflet"
import LeafletMap from "../components/LeafletMap.jsx"

const points = [
  { id: "a", latitude: 59.911, longitude: 10.749, label: "13. des.", title: "Fellestur" },
  { id: "b", latitude: 60.391, longitude: 5.322, label: "20. des.", title: "Fotball" },
]

describe("LeafletMap", () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it("covers the whole world and uses Kartverket in Norway", () => {
    const tileLayer = vi.spyOn(L, "tileLayer")
    render(<LeafletMap points={points} label="Kart" />)

    const [[worldUrl, world], [norwayUrl, norway]] = tileLayer.mock.calls
    expect(worldUrl).toContain("https://tile.openstreetmap.org/")
    expect(world.attribution).toContain("OpenStreetMap")
    expect(norwayUrl).toContain("https://cache.kartverket.no/v1/wmts/1.0.0/topo/")
    expect(norway.attribution).toContain("Kartverket")
    expect(norway.zoom2({ z: 9 })).toBe("09")
    expect(document.querySelector(".leaflet-control-scale")).toBeInTheDocument()
  })

  it("shows the event photo in the pin and falls back when it cannot load", () => {
    render(<LeafletMap points={[{ ...points[0], images: ["/eget.jpg", "/reserve.webp"] }]} label="Kart" />)

    const photo = screen.getByTitle("Fellestur").querySelector("img")
    expect(photo).toHaveAttribute("src", "/eget.jpg")
    fireEvent.error(photo)
    expect(photo).toHaveAttribute("src", "/reserve.webp")
  })

  it.each([
    [true, false],
    [false, true],
  ])("lets one finger scroll the page (touch: %s)", (matches, dragging) => {
    vi.stubGlobal("matchMedia", () => ({ matches }))
    const createMap = vi.spyOn(L, "map")
    render(<LeafletMap points={points} label="Kart" />)

    expect(createMap.mock.calls[0][1].dragging).toBe(dragging)
    vi.unstubAllGlobals()
  })

  it("opens close to the selected place instead of showing the whole country", () => {
    const fitBounds = vi.spyOn(L.Map.prototype, "fitBounds")
    render(<LeafletMap points={points} selectedId="b" label="Kart" />)

    expect(fitBounds.mock.calls[0][0]).toEqual([L.latLng(60.391, 5.322)])
  })

  it("shows one pin per place and reports which one is clicked", () => {
    const onSelect = vi.fn()
    render(<LeafletMap points={points} selectedId="a" onSelect={onSelect} label="Kart" />)

    expect(screen.getByTitle("Fellestur")).toHaveClass("map-pin-anchor--selected")
    fireEvent.click(screen.getByText("20. des."))

    expect(onSelect).toHaveBeenCalledWith("b")
  })
})
