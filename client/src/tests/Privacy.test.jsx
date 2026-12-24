import React from "react"
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import Privacy from "../pages/Privacy.jsx"

describe("Privacy", () => {
  it("says what is stored and how to delete it", () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>
    )

    expect(screen.getByRole("heading", { name: "Personvern" })).toBeInTheDocument()
    expect(screen.getByText(/Navn, e-postadresse og profilbilde/)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "profilen din" })).toHaveAttribute("href", "/profile")
  })
})
