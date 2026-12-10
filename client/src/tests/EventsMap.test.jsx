import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import EventsMap from "../components/EventsMap.jsx"

vi.mock("../components/LeafletMap.jsx", () => ({ default: () => null }))
vi.mock("../hooks/useCoordinates", () => ({
  default: () => ({
    Oslo: { coordinates: { latitude: 59.9, longitude: 10.7 } },
    Mandal: { coordinates: { latitude: 58, longitude: 7.4 } },
  }),
}))

describe("EventsMap", () => {
  it("steps between places that are far apart", () => {
    const onShow = vi.fn()
    const events = [
      { _id: "1", title: "Tur", location: "Oslo", date: "2026-12-13" },
      { _id: "2", title: "Fotball", location: "Mandal", date: "2026-12-20" },
    ]
    render(
      <MemoryRouter>
        <EventsMap events={events} selectedId="2" onShow={onShow} />
      </MemoryRouter>
    )

    expect(screen.getByText("Sted 2 av 2")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Neste sted" }))
    expect(onShow).toHaveBeenCalledWith("1")
  })
})
