import React from "react"
import { describe, it, expect, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import Profile from "../pages/Profile.jsx"

vi.mock("../api/http", () => ({
  request: vi.fn().mockResolvedValue({
    user: { name: "Testbruker", picture: "" },
    createdEvents: [],
    registeredEvents: [],
  }),
}))

vi.mock("../utils/image", () => ({ prepareImage: vi.fn() }))

import { request } from "../api/http"
import { prepareImage } from "../utils/image"

describe("Profile", () => {
  it("explains unsupported profile image formats without uploading them", async () => {
    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    )

    const input = await screen.findByLabelText(/bytt profilbilde/i)
    fireEvent.change(input, {
      target: { files: [new File(["gif"], "avatar.gif", { type: "image/gif" })] },
    })

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Velg et JPEG-, PNG- eller WebP-bilde."
    )
    expect(input).toHaveValue("")
    expect(request).toHaveBeenCalledTimes(1)
  })

  it("shrinks the profile picture before uploading it", async () => {
    prepareImage.mockResolvedValueOnce("data:image/jpeg;base64,liten")
    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    )

    const input = await screen.findByLabelText(/bytt profilbilde/i)
    const file = new File(["stort bilde"], "meg.jpg", { type: "image/jpeg" })
    fireEvent.change(input, { target: { files: [file] } })

    expect(await screen.findByText("Profilbildet er oppdatert.")).toBeInTheDocument()
    expect(prepareImage).toHaveBeenCalledWith(file, 400)
    expect(request).toHaveBeenLastCalledWith("/auth/profile/picture", {
      method: "PUT",
      body: JSON.stringify({ picture: "data:image/jpeg;base64,liten" }),
    })
  })

  it("deletes the account only after a second click", async () => {
    const onAccountDeleted = vi.fn()
    render(
      <MemoryRouter>
        <Profile onAccountDeleted={onAccountDeleted} />
      </MemoryRouter>
    )

    fireEvent.click(await screen.findByRole("button", { name: "Slett konto" }))
    expect(request).not.toHaveBeenCalledWith("/auth/me", { method: "DELETE" })

    request.mockResolvedValueOnce(undefined)
    fireEvent.click(screen.getByRole("button", { name: "Ja, slett kontoen min" }))
    await vi.waitFor(() => expect(onAccountDeleted).toHaveBeenCalled())
    expect(request).toHaveBeenLastCalledWith("/auth/me", { method: "DELETE" })
  })

  it("asks logged-out users to log in instead of showing an error", async () => {
    request.mockRejectedValueOnce({
      message: "Du må logge inn først.",
      status: 401,
      response: { status: 401 },
    })

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    )

    expect(await screen.findByText("Logg inn for å se profilen din")).toBeInTheDocument()
    expect(screen.queryByText("En feil oppstod")).not.toBeInTheDocument()
  })
})
