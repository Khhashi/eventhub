import React from "react"
import { describe, expect, it } from "vitest"
import { fireEvent, render } from "@testing-library/react"
import EventCover from "../components/EventCover.jsx"
import { getCoverPhoto, homePhoto, photoPosition } from "../utils/cover"

describe("getCoverPhoto", () => {
  it.each([
    ["Vennskapelig fotballturnering", "Sports", "fotball"],
    ["Byttemarked for klær og bøker", "Familieaktivitet", "klaer"],
    ["Fellestur i marka", "Annet", "tur"],
    ["Kodekveld", "Music", "arbeidsfellesskap|workshop"],
    ["Åpen kveld", "Music", "konsert|gitar"],
    ["Vi møtes", "Grilling", "hagefest"],
  ])("finds a photo that suits «%s»", (title, category, expected) => {
    expect(getCoverPhoto({ title, category })).toMatch(new RegExp(expected))
  })

  it("always has a photo and keeps the same one", () => {
    const event = { title: "Noe helt annet" }
    expect(getCoverPhoto(event)).toBeTruthy()
    expect(getCoverPhoto(event)).toBe(getCoverPhoto(event))
  })
})

describe("photoPosition", () => {
  it("keeps the subject in view on narrow screens", () => {
    expect(photoPosition(getCoverPhoto({ title: "Hagefest" }))).toBe("82% center")
    expect(photoPosition("ukjent.webp")).toBe("50% center")
  })
})

describe("homePhoto", () => {
  it("follows the season", () => {
    expect(homePhoto(new Date(2026, 11, 10))).toContain("vinter")
    expect(homePhoto(new Date(2026, 6, 10))).toContain("kyst")
  })
})

describe("EventCover", () => {
  it("shows the event's own image and falls back when it cannot load", () => {
    const event = { _id: "1", title: "Fotball", imageUpdatedAt: "2026-12-09T12:00:00.000Z" }
    const { container } = render(<EventCover event={event} />)
    const image = container.querySelector("img")

    expect(image.getAttribute("src")).toContain("/api/events/1/image")
    fireEvent.error(image)
    expect(image.getAttribute("src")).toContain("fotball")
  })
})
