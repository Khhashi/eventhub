import request from "supertest"
import jwt from "jsonwebtoken"
import app from "../app.js"
import User from "../models/User.js"
import Event from "../models/Event.js"
const emit = vi.hoisted(() => vi.fn())
const disconnectUsers = vi.hoisted(() => vi.fn())
vi.mock("../socket.js", () => ({ getIO: () => ({ emit }), initSocket: () => {}, disconnectUsers }))

import { connectTestDB, disconnectTestDB } from "./setupTestDB.js"

describe("Profile", () => {
  let user
  let token

  beforeAll(async () => {
    user = await User.create({
      name: "Profile User",
      email: "profile@test.com",
      password: "password123",
      role: "user",
    })

    token = jwt.sign({ id: user._id }, process.env.JWT_SECRET)
  })

  it("stops every token from working after logout", async () => {
    const other = await User.create({ name: "Leaver", email: "leaver@test.com" })
    const old = jwt.sign({ id: other._id }, process.env.JWT_SECRET)
    const me = () => request(app).get("/api/auth/me").set("Authorization", `Bearer ${old}`)

    expect((await me()).status).toBe(200)
    const out = await request(app).post("/api/auth/logout").set("Authorization", `Bearer ${old}`)
    expect(out.status).toBe(204)
    expect(disconnectUsers).toHaveBeenLastCalledWith([other._id.toString()])
    expect((await me()).status).toBe(401)
    // A new sign-in gets a token that works.
    const fresh = jwt.sign({ id: other._id, v: 1 }, process.env.JWT_SECRET)
    const again = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${fresh}`)
    expect(again.status).toBe(200)
    expect(again.body).not.toHaveProperty("tokenVersion")
  })

  it("deletes the account with its events and sign-ups", async () => {
    const leaving = await User.create({ name: "Gone", email: "gone@test.com" })
    const staying = await User.create({ name: "Stays", email: "stays@test.com" })
    const auth = `Bearer ${jwt.sign({ id: leaving._id }, process.env.JWT_SECRET)}`
    const base = { description: "D", date: new Date(), category: "Tech", location: "Oslo" }
    const own = await Event.create({ ...base, title: "Own", createdBy: leaving._id })
    const other = await Event.create({
      ...base,
      title: "Other",
      createdBy: staying._id,
      attendees: [leaving._id, staying._id],
    })

    const res = await request(app).delete("/api/auth/me").set("Authorization", auth)

    expect(res.status).toBe(204)
    expect(disconnectUsers).toHaveBeenLastCalledWith([leaving._id])
    expect(await User.findById(leaving._id)).toBeNull()
    expect(await Event.findById(own._id)).toBeNull()
    expect((await Event.findById(other._id)).attendees.map(String)).toEqual([
      staying._id.toString(),
    ])
  })

  it("tells connected clients about events the user left", async () => {
    emit.mockClear()
    const leaving = await User.create({ name: "Joiner", email: "joiner@test.com" })
    const host = await User.create({ name: "Host", email: "host@test.com" })
    const event = await Event.create({
      title: "Joined",
      description: "D",
      date: new Date(),
      category: "Tech",
      location: "Oslo",
      createdBy: host._id,
      attendees: [leaving._id],
    })
    const auth = `Bearer ${jwt.sign({ id: leaving._id }, process.env.JWT_SECRET)}`

    await request(app).delete("/api/auth/me").set("Authorization", auth)

    const sent = emit.mock.calls.find(([name]) => name === "eventRegistrationUpdated")
    expect(sent?.[1]._id.toString()).toBe(event._id.toString())
    expect(sent?.[1].attendees).toHaveLength(0)
  })

  it("returns 401 without token", async () => {
    const res = await request(app).get("/api/auth/profile")
    expect(res.status).toBe(401)
  })

  it("returns profile with valid token", async () => {
    const res = await request(app)
      .get("/api/auth/profile")
      .set("Authorization", `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(res.body.user.email).toBe("profile@test.com")
    expect(res.body.user).not.toHaveProperty("password")
    expect(res.body).not.toHaveProperty("password")
    expect(res.body).not.toHaveProperty("email")
  })

  it("returns only safe user fields from the current-user endpoint", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({
      _id: user._id.toString(),
      name: "Profile User",
      email: "profile@test.com",
      role: "user",
    })
    expect(res.body).not.toHaveProperty("password")
    expect(res.body).not.toHaveProperty("googleId")
  })
})