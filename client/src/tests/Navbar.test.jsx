import React from "react"
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import Navbar from "../components/Navbar.jsx"

const renderNavbar = (user) =>
  render(
    <MemoryRouter>
      <Navbar user={user} onLogout={() => {}} />
    </MemoryRouter>
  )

describe("Navbar", () => {
  it.each([
    ["organizer", "Arrangør"],
    ["admin", "Administrator"],
    ["user", "Bruker"],
  ])("shows the label for the %s role", (role, label) => {
    renderNavbar({ _id: "1", name: "Kari", role })

    expect(screen.getByText(label)).toBeInTheDocument()
  })

  it("falls back to the user label when the role is missing", () => {
    renderNavbar({ _id: "1", name: "Kari" })

    expect(screen.getByText("Bruker")).toBeInTheDocument()
  })

  it("shows login in the main navigation when signed out", () => {
    renderNavbar(null)

    expect(screen.getByRole("link", { name: "Logg inn" })).toHaveAttribute(
      "href",
      "/login"
    )
  })

  it("uses one short name for each page", () => {
    renderNavbar(null)

    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "møteplass",
      "Arrangementer",
      "Profil",
      "Logg inn",
      "Opprett",
    ])
  })
})
