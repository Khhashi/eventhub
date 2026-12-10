import React from "react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import EventList from "../pages/EventList.jsx"

vi.mock("../api/events", () => ({
  fetchEvents: vi.fn(),
}))

vi.mock("../api/auth", () => ({
  getMe: vi.fn(),
}))

import { fetchEvents } from "../api/events"
import { getMe } from "../api/auth"

describe("EventList", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getMe.mockResolvedValue({ _id: "organizer-1", role: "organizer" })
  })

  it("renders events from API and shows edit link", async () => {
    fetchEvents.mockResolvedValueOnce([
      {
        _id: "1",
        title: "Test event",
        description: "Hei",
        location: "Oslo",
        date: "2026-02-14T00:00:00.000Z",
        createdBy: { _id: "organizer-1" },
      },
    ])

    render(
      <MemoryRouter>
        <EventList />
      </MemoryRouter>
    )

    expect(await screen.findByRole("heading", { name: "Test event" })).toBeInTheDocument()
    expect(screen.getAllByText(/Oslo/i).length).toBeGreaterThan(0)
    expect(screen.getByRole("link", { name: /rediger/i })).toBeInTheDocument()
  })

  it("points to the next event and only offers registration for upcoming events", async () => {
    const inDays = (days) => new Date(Date.now() + days * 86400000).toISOString()
    const base = { description: "Hei", location: "Oslo", attendees: [] }
    fetchEvents.mockResolvedValueOnce([
      { ...base, _id: "later", title: "Senere", date: inDays(9) },
      { ...base, _id: "past", title: "Over", date: inDays(-9) },
      { ...base, _id: "next", title: "Snart", date: inDays(3) },
    ])

    render(
      <MemoryRouter>
        <EventList />
      </MemoryRouter>
    )

    expect(await screen.findByRole("link", { name: "Se arrangementet" })).toHaveAttribute(
      "href",
      "/events/next"
    )
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)
    ).toEqual(["Snart", "Senere", "Over"])
    expect(await screen.findAllByRole("button", { name: "Meld deg på" })).toHaveLength(2)
  })

  it("leaves creating events to the menu when nothing is coming up", async () => {
    fetchEvents.mockResolvedValueOnce([])

    render(
      <MemoryRouter>
        <EventList />
      </MemoryRouter>
    )

    expect(await screen.findByText("Ingen kommende arrangementer")).toBeInTheDocument()
    expect(screen.queryByRole("link")).not.toBeInTheDocument()
    expect(document.querySelectorAll(".next-event .photo-slides img")).toHaveLength(3)
  })

  it("can show only the next seven days", async () => {
    const inDays = (days) => new Date(Date.now() + days * 86400000).toISOString()
    const base = { description: "Hei", location: "Oslo", attendees: [] }
    fetchEvents.mockResolvedValueOnce([
      { ...base, _id: "1", title: "Om tre dager", date: inDays(3) },
      { ...base, _id: "2", title: "Om ti dager", date: inDays(10) },
      { ...base, _id: "3", title: "I forrige uke", date: inDays(-5) },
    ])

    render(
      <MemoryRouter>
        <EventList />
      </MemoryRouter>
    )
    fireEvent.click(await screen.findByRole("button", { name: "Neste 7 dager" }))

    expect(
      screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)
    ).toEqual(["Om tre dager"])
  })

  it("filters by category", async () => {
    const base = { description: "Hei", location: "Oslo", attendees: [], date: "2026-02-14" }
    fetchEvents.mockResolvedValueOnce([
      { ...base, _id: "1", title: "Cupdag", category: "Sports" },
      { ...base, _id: "2", title: "Visekveld", category: "Music" },
    ])

    render(
      <MemoryRouter>
        <EventList />
      </MemoryRouter>
    )

    const button = await screen.findByRole("button", { name: "Musikk" })
    fireEvent.click(button)

    expect(button).toHaveAttribute("aria-pressed", "true")
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)
    ).toEqual(["Visekveld"])
  })

  it("renders a location map preview for the event", async () => {
    fetchEvents.mockResolvedValueOnce([
      {
        _id: "2",
        title: "Møte i Bergen",
        description: "Hei",
        location: "Bergen",
        date: "2026-02-14T00:00:00.000Z",
        createdBy: { _id: "organizer-1" },
      },
    ])

    render(
      <MemoryRouter>
        <EventList />
      </MemoryRouter>
    )

    expect(await screen.findByRole("heading", { name: "Møte i Bergen" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Åpne i Norgeskart" })).toHaveAttribute(
      "href",
      expect.stringContaining("norgeskart.no")
    )
    expect(screen.getByRole("link", { name: "Veibeskrivelse" })).toHaveAttribute(
      "href",
      expect.stringContaining("google.com/maps/dir")
    )
  })
})
