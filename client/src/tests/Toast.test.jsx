import React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import Toast from "../components/Toast.jsx"

describe("Toast", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it("closes confirmations by itself", () => {
    const onClose = vi.fn()
    render(<Toast message={{ type: "success", text: "Du er påmeldt." }} onClose={onClose} />)

    expect(screen.getByRole("status")).toHaveTextContent("Du er påmeldt.")
    act(() => vi.advanceTimersByTime(6000))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it("keeps errors until they are closed", () => {
    const onClose = vi.fn()
    render(<Toast message={{ type: "error", text: "Noe gikk galt." }} onClose={onClose} />)

    act(() => vi.advanceTimersByTime(60000))
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole("button", { name: "Lukk beskjeden" }))
    expect(onClose).toHaveBeenCalledOnce()
  })
})
