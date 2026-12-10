import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import express from "express"
import jwt from "jsonwebtoken"
import request from "supertest"
import app from "../app.js"
import User from "../models/User.js"
import { createLoginLimiter, createWriteLimiter } from "../middleware/security.js"
import { validateImage } from "../utils/image.js"
import validateEvent from "../utils/validateEvent.js"

const google = vi.hoisted(() => ({
  getToken: vi.fn(),
  verifyIdToken: vi.fn(),
}))

vi.mock("google-auth-library", () => ({
  OAuth2Client: class {
    generateAuthUrl({ state }) {
      return `https://accounts.google.com/o/oauth2?state=${state}`
    }
    getToken = google.getToken
    verifyIdToken = google.verifyIdToken
  },
}))

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

describe("Security headers", () => {
  it("limits where scripts, images and connections may come from", async () => {
    const res = await request(app).get("/api/finnes-ikke")
    const policy = res.headers["content-security-policy"]

    expect(policy).toContain("script-src 'self';")
    expect(policy).toContain("frame-ancestors 'none'")
    expect(policy).toContain("object-src 'none'")
    expect(policy).not.toMatch(/img-src [^;]*https:\/\/cache\.kartverket\.no/)
    expect(policy).toMatch(/img-src [^;]*https:\/\/tile\.openstreetmap\.org/)
    expect(policy).toMatch(/connect-src [^;]*https:\/\/ws\.geonorge\.no/)
    expect(res.headers["x-content-type-options"]).toBe("nosniff")
    expect(res.headers["x-frame-options"]).toBe("DENY")
    expect(res.headers).not.toHaveProperty("x-powered-by")
  })

  it("rejects unknown origins", async () => {
    const res = await request(app)
      .get("/api/finnes-ikke")
      .set("Origin", "https://ond.example")

    expect(res.status).toBe(403)
    expect(res.headers).not.toHaveProperty("access-control-allow-origin")
  })
})

describe("Rate limits", () => {
  const createApp = (limiter, status) => {
    const testApp = express()
    testApp.use(express.json())
    testApp.use(limiter)
    testApp.use((req, res) => res.status(status).end())
    return testApp
  }

  it("blocks repeated failed logins for one account without blocking others", async () => {
    const testApp = createApp(createLoginLimiter(2), 401)
    const login = (email) => request(testApp).post("/").send({ email })

    expect((await login("kari@example.com")).status).toBe(401)
    expect((await login("KARI@example.com")).status).toBe(401)
    expect((await login("kari@example.com")).status).toBe(429)
    expect((await login("ola@example.com")).status).toBe(401)
  })

  it("limits changes but not reading", async () => {
    const testApp = createApp(createWriteLimiter(1), 200)

    expect((await request(testApp).post("/")).status).toBe(200)
    expect((await request(testApp).post("/")).status).toBe(429)
    expect((await request(testApp).get("/")).status).toBe(200)
  })
})

describe("Input validation", () => {
  it("does not pass query objects to the database on login", async () => {
    const findOne = vi.spyOn(User, "findOne")
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: { $ne: null }, password: "password123" })

    expect(res.status).toBe(400)
    expect(findOne).not.toHaveBeenCalled()
  })

  it.each([
    { name: "Kari", email: "ikke-epost", password: "password123" },
    { name: "Kari", email: "kari@example.com", password: "kort" },
    { name: { $gt: "" }, email: "kari@example.com", password: "password123" },
  ])("rejects invalid registration %#", async (body) => {
    const res = await request(app).post("/api/auth/register").send(body)
    expect(res.status).toBe(400)
  })

  it("answers 404 instead of a server error for malformed ids", async () => {
    expect((await request(app).get("/api/events/ikke-en-id")).status).toBe(404)
    expect((await request(app).get("/api/events/ikke-en-id/image")).status).toBe(404)
  })

  it("checks type, length and date of event fields", () => {
    const valid = { title: "Tur", description: "Bli med", location: "Oslo", date: "2026-12-13" }

    expect(validateEvent(valid)).toBeNull()
    expect(validateEvent({ ...valid, title: { $ne: "" } })).toMatch(/Tittelen/)
    expect(validateEvent({ ...valid, title: " " })).toMatch(/Tittelen/)
    expect(validateEvent({ ...valid, title: "x".repeat(121) })).toMatch(/120/)
    expect(validateEvent({ ...valid, date: "i morgen" })).toMatch(/Datoen/)
    expect(validateEvent({ ...valid, capacity: 10 })).toBeNull()
    expect(validateEvent({ ...valid, capacity: null })).toBeNull()
    for (const capacity of [0, -1, 1.5, 10001, "10", { $gt: 0 }]) {
      expect(validateEvent({ ...valid, capacity })).toMatch(/plasser/)
    }
    expect(validateEvent({ ...valid, time: "18:30" })).toBeNull()
    expect(validateEvent({ ...valid, time: "" })).toBeNull()
    for (const time of ["24:00", "9:00", "18:60", null, { $ne: "" }]) {
      expect(validateEvent({ ...valid, time })).toMatch(/Klokkeslettet/)
    }
  })

  it("accepts real images only", () => {
    const encode = (type, bytes) =>
      `data:${type};base64,${Buffer.from(bytes).toString("base64")}`

    expect(validateImage(encode("image/jpeg", [0xff, 0xd8, 0xff, 0xe0]))).toBeNull()
    expect(validateImage(encode("image/webp", "RIFF0000WEBPVP8 "))).toBeNull()
    expect(validateImage(encode("image/png", "<script>alert(1)</script>"))).toBeTruthy()
    expect(validateImage(encode("image/svg+xml", "<svg/>"))).toBeTruthy()
    expect(validateImage("https://example.com/bilde.png")).toBeTruthy()
    expect(validateImage(`data:image/png;base64,${"A".repeat(3 * 1024 * 1024)}`)).toMatch(/2 MB/)
  })
})

describe("Tokens", () => {
  it.each([
    ["unsigned", () => jwt.sign({ id: "1" }, "", { algorithm: "none" })],
    ["wrong secret", () => jwt.sign({ id: "1" }, "feil-nøkkel")],
    ["expired", () => jwt.sign({ id: "1" }, process.env.JWT_SECRET, { expiresIn: -1 })],
  ])("rejects a token that is %s", async (_name, createToken) => {
    const findById = vi.spyOn(User, "findById")
    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${createToken()}`)

    expect(res.status).toBe(401)
    expect(findById).not.toHaveBeenCalled()
  })
})

describe("Google login", () => {
  beforeEach(() => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "client-id")
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "client-secret")
    google.getToken.mockReset().mockResolvedValue({ tokens: { id_token: "id-token" } })
    google.verifyIdToken.mockReset().mockResolvedValue({
      getPayload: () => ({ sub: "google-1", email: "kari@example.com", name: "Kari" }),
    })
  })

  const startLogin = async () => {
    const res = await request(app).get("/api/auth/google")
    return {
      state: new URL(res.headers.location).searchParams.get("state"),
      setCookie: res.headers["set-cookie"][0],
      cookie: res.headers["set-cookie"][0].split(";")[0],
    }
  }

  it("logs in when the answer belongs to the browser that started", async () => {
    vi.spyOn(User, "findOne").mockResolvedValue({ _id: "507f1f77bcf86cd799439011" })
    const { state, cookie, setCookie } = await startLogin()

    expect(state).toMatch(/^[0-9a-f]{64}$/)
    expect(setCookie).toMatch(/HttpOnly/)
    expect(setCookie).toMatch(/SameSite=Lax/)

    const res = await request(app)
      .get(`/api/auth/google/callback?code=abc&state=${state}`)
      .set("Cookie", cookie)

    expect(res.headers.location).toMatch(/\/events$/)
    expect(res.headers["set-cookie"].join()).toMatch(/eventflow_token=[^;]+;.*HttpOnly/)
  })

  it.each([
    ["missing", () => ""],
    ["wrong", () => `&state=${"0".repeat(64)}`],
  ])("refuses the login when state is %s", async (_name, query) => {
    const { cookie } = await startLogin()
    const res = await request(app)
      .get(`/api/auth/google/callback?code=abc${query()}`)
      .set("Cookie", cookie)

    expect(res.headers.location).toMatch(/\/login$/)
    expect(google.getToken).not.toHaveBeenCalled()
  })

  it("refuses the login in a browser that did not start it", async () => {
    const { state } = await startLogin()
    const res = await request(app).get(`/api/auth/google/callback?code=abc&state=${state}`)

    expect(res.headers.location).toMatch(/\/login$/)
    expect(google.getToken).not.toHaveBeenCalled()
  })
})
