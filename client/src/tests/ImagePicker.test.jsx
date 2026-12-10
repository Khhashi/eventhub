import React from "react"
import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import ImagePicker from "../components/ImagePicker.jsx"
import { prepareImage } from "../utils/image"

vi.mock("../utils/image", () => ({ prepareImage: vi.fn() }))

const choose = (type) =>
  fireEvent.change(screen.getByLabelText(/velg bilde/i), {
    target: { files: [new File(["x"], "bilde", { type })] },
  })

describe("ImagePicker", () => {
  it("passes on the prepared image", async () => {
    prepareImage.mockResolvedValueOnce("data:image/jpeg;base64,abc")
    const onChange = vi.fn()
    render(<ImagePicker image={null} onChange={onChange} />)

    choose("image/png")

    await waitFor(() => expect(onChange).toHaveBeenCalledWith("data:image/jpeg;base64,abc"))
  })

  it("rejects unsupported files", () => {
    const onChange = vi.fn()
    render(<ImagePicker image={null} onChange={onChange} />)

    choose("application/pdf")

    expect(screen.getByRole("alert")).toHaveTextContent("Velg et JPEG-, PNG- eller WebP-bilde.")
    expect(onChange).not.toHaveBeenCalled()
  })

  it("can remove the image", () => {
    const onChange = vi.fn()
    render(<ImagePicker image="data:image/jpeg;base64,abc" onChange={onChange} />)

    fireEvent.click(screen.getByRole("button", { name: "Fjern bilde" }))

    expect(onChange).toHaveBeenCalledWith(null)
  })
})
