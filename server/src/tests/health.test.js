import { describe, it, expect, vi } from "vitest"
import request from "supertest"
import express from "express"
import errorHandler from "../middleware/errorHandler.js"
import app from "../app.js"

describe("Error handler", () => {
  it("returns custom status and message", async () => {
    const app = express()

    app.get("/error", (req, res, next) => {
      const err = new Error("Custom error")
      err.status = 418
      next(err)
    })

    app.use(errorHandler)

    const res = await request(app).get("/error")

    expect(res.status).toBe(418)
    expect(res.body.message).toBe("Custom error")
  })

  it("hides details of unexpected errors", async () => {
    const app = express()

    app.get("/error", (req, res, next) => {
      next(new Error("connect ECONNREFUSED mongodb://hemmelig"))
    })

    app.use(errorHandler)

    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    const res = await request(app).get("/error")
    log.mockRestore()

    expect(res.status).toBe(500)
    expect(res.body.message).toBe("En intern serverfeil oppstod.")
  })
})

describe("App", () => {
  it("returns JSON 404 for unknown API routes", async () => {
    const res = await request(app).get("/api/finnes-ikke")

    expect(res.status).toBe(404)
    expect(res.body.message).toBe("Fant ikke ressursen.")
  })

  it("answers health checks", async () => {
    const res = await request(app).get("/api/health")

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: "ok" })
  })

  it("does not answer missing files with HTML", async () => {
    const res = await request(app).get("/assets/gammel-versjon.js")

    expect(res.status).toBe(404)
    expect(res.text).toBe("")
  })

  it("uses errorHandler for invalid JSON bodies", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{ ugyldig json")

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty("message")
  })
})
