import React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import EventLink from "../components/EventLink.jsx"
import EventDetails from "../pages/EventDetails.jsx"
import { fetchEventById } from "../api/events"

vi.mock("../api/events", () => ({
  fetchEventById: vi.fn(),
  registerForEvent: vi.fn(),
  unregisterFromEvent: vi.fn(),
}))
vi.mock("../api/auth", () => ({ getMe: vi.fn().mockRejectedValue(new Error("utlogget")) }))
vi.mock("../components/MapPreview.jsx", () => ({ default: () => null }))

const event = {
  _id: "507f1f77bcf86cd799439011",
  title: "Fellestur",
  description: "Bli med",
  date: "2026-12-14",
  location: "Oslo",
  attendees: [{ _id: "2", name: "Deltaker" }],
}

const renderLink = () =>
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<EventLink event={event}>Åpne</EventLink>} />
        <Route path="/events/:id" element={<EventDetails />} />
      </Routes>
    </MemoryRouter>
  )

describe("EventLink", () => {
  afterEach(() => {
    delete document.startViewTransition
  })

  it("shows the event at once and fills in the rest from the server", async () => {
    let respond
    fetchEventById.mockReturnValueOnce(new Promise((resolve) => (respond = resolve)))
    renderLink()

    fireEvent.click(screen.getByRole("link", { name: "Åpne" }))

    expect(screen.getByRole("heading", { level: 1, name: "Fellestur" })).toBeInTheDocument()
    expect(screen.queryByText("Ingen har meldt seg på ennå.")).not.toBeInTheDocument()

    respond(event)
    expect(await screen.findByText("Deltaker")).toBeInTheDocument()
  })

  it("also navigates when the browser animates the change", async () => {
    fetchEventById.mockResolvedValueOnce(event)
    document.startViewTransition = vi.fn((update) => ({ ready: update() }))
    vi.stubGlobal("CSS", { escape: (text) => text })
    renderLink()

    fireEvent.click(screen.getByRole("link", { name: "Åpne" }))

    expect(await screen.findByRole("heading", { level: 1, name: "Fellestur" })).toBeInTheDocument()
    expect(document.startViewTransition).toHaveBeenCalledOnce()
    vi.unstubAllGlobals()
  })
})
