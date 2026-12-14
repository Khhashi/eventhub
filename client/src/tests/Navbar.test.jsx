import React from "react"
import { afterEach, describe, it, expect, vi } from "vitest"
import { fireEvent, render, screen, within } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import Navbar from "../components/Navbar.jsx"

afterEach(() => vi.unstubAllGlobals())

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
    fireEvent.click(screen.getByRole("button", { name: "Meny" }))

    expect(screen.getByRole("link", { name: "Logg inn" })).toHaveAttribute(
      "href",
      "/login"
    )
  })

  it("returns to the menu from the login drawer", () => {
    vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true })))
    renderNavbar(null)

    fireEvent.click(screen.getByRole("button", { name: "Meny" }))
    fireEvent.click(screen.getByRole("link", { name: "Logg inn" }))
    expect(screen.getByRole("heading", { name: "Logg inn" })).toBeVisible()

    fireEvent.click(screen.getByRole("button", { name: "Tilbake til meny" }))
    expect(screen.getByRole("heading", { name: "Meny" })).toBeVisible()
  })

  it("returns to the menu when backing out of login opened by Opprett", () => {
    vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true })))
    renderNavbar(null)

    fireEvent.click(screen.getByRole("button", { name: "Opprett" }))
    expect(screen.getByRole("heading", { name: "Logg inn" })).toBeVisible()

    fireEvent.click(screen.getByRole("button", { name: "Tilbake til meny" }))
    expect(screen.getByRole("heading", { name: "Meny" })).toBeVisible()
  })

  it("keeps Opprett visible without opening the menu", () => {
    renderNavbar(null)

    expect(screen.getByRole("button", { name: "Opprett" })).toBeVisible()
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("keeps Opprett in the sidebar menu as well", () => {
    renderNavbar(null)
    fireEvent.click(screen.getByRole("button", { name: "Meny" }))

    expect(within(screen.getByRole("dialog")).getByRole("link", { name: "Opprett" })).toHaveAttribute(
      "href",
      "/create"
    )
  })

  it("gets a background when the front page photo is scrolled past", () => {
    const { container } = renderNavbar(null)
    const hero = document.createElement("section")
    hero.className = "next-event"
    let bottom = 500
    hero.getBoundingClientRect = () => ({ bottom })
    document.body.append(hero)

    fireEvent.scroll(window)
    expect(container.firstChild).not.toHaveClass("navbar--solid")
    bottom = 40
    fireEvent.scroll(window)
    expect(container.firstChild).toHaveClass("navbar--solid")
    hero.remove()
  })

  it("uses one short name for each page", () => {
    renderNavbar(null)
    fireEvent.click(screen.getByRole("button", { name: "Meny" }))

    expect(screen.getAllByRole("link").map((link) => link.textContent.replace("›", ""))).toEqual([
      "møteplass",
      "Arrangementer",
      "Profil",
      "Logg inn",
      "Opprett",
    ])
  })
})
