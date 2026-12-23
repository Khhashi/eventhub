import request from "supertest"
import jwt from "jsonwebtoken"
import app from "../app.js"
import User from "../models/User.js"
import Event from "../models/Event.js"
import { connectTestDB, disconnectTestDB } from "./setupTestDB.js"

describe("Events", () => {
  let organizer
  let user
  let admin

  let organizerToken
  let userToken
  let adminToken

  let eventId

  beforeAll(async () => {
    organizer = await User.create({
      name: "Organizer",
      email: "organizer@test.com",
      password: "password123",
      role: "organizer",
    })

    user = await User.create({
      name: "User",
      email: "user@test.com",
      password: "password123",
      role: "user",
    })

    admin = await User.create({
      name: "Admin",
      email: "admin@test.com",
      password: "password123",
      role: "admin",
    })

    organizerToken = jwt.sign({ id: organizer._id }, process.env.JWT_SECRET)
    userToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET)
    adminToken = jwt.sign({ id: admin._id }, process.env.JWT_SECRET)
  })

  it("lists events without login", async () => {
    const res = await request(app).get("/api/events")
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
  })

  it("organizer can create event", async () => {
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${organizerToken}`)
      .send({
        title: "New Event",
        description: "Test description",
        date: new Date(),
        category: "Tech",
        location: "Oslo",
      })

    expect(res.status).toBe(201)
    expect(res.body.title).toBe("New Event")
    expect(res.body.createdBy).not.toHaveProperty("email")

    eventId = res.body._id
  })

  it("public event responses omit organizer and attendee emails", async () => {
    const event = await Event.create({
      title: "Private Contact Event",
      description: "Description",
      date: new Date(),
      category: "Tech",
      location: "Oslo",
      createdBy: organizer._id,
      attendees: [user._id],
    })

    const [listResponse, detailResponse] = await Promise.all([
      request(app).get("/api/events"),
      request(app).get(`/api/events/${event._id}`),
    ])

    const listedEvent = listResponse.body.find((item) => item._id === event._id.toString())

    expect(listResponse.status).toBe(200)
    expect(listedEvent.createdBy).not.toHaveProperty("email")
    expect(listedEvent.attendees[0]).not.toHaveProperty("email")

    expect(detailResponse.status).toBe(200)
    expect(detailResponse.body.createdBy).not.toHaveProperty("email")
    expect(detailResponse.body.attendees[0]).not.toHaveProperty("email")
  })

  it("shows who attends only to signed-in users", async () => {
    const event = await Event.create({
      title: "Who Comes Event",
      description: "Description",
      date: new Date(),
      category: "Tech",
      location: "Oslo",
      createdBy: organizer._id,
      attendees: [user._id],
    })

    const [guest, signedIn] = await Promise.all([
      request(app).get(`/api/events/${event._id}`),
      request(app)
        .get(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${userToken}`),
    ])

    expect(guest.body.attendees).toHaveLength(1)
    expect(guest.body.attendees[0]).not.toHaveProperty("name")
    expect(guest.body.attendees[0]).not.toHaveProperty("picture")
    expect(guest.body.attendees[0]._id).not.toBe(user._id.toString())
    expect(signedIn.body.attendees[0].name).toBe("User")

    const list = await request(app).get("/api/events")
    const listed = list.body.find((item) => item._id === event._id.toString())
    expect(listed.attendees[0]).not.toHaveProperty("name")
  })

  it("does not allow protected event fields to be changed", async () => {
    const res = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${organizerToken}`)
      .send({
        title: "Updated Event",
        createdBy: user._id,
        attendees: [user._id],
      })

    expect(res.status).toBe(200)
    expect(res.body.title).toBe("Updated Event")
    expect(res.body.createdBy._id).toBe(organizer._id.toString())
    expect(res.body.createdBy).not.toHaveProperty("email")
    expect(res.body.attendees).toHaveLength(0)
  })

  it("user cannot create event", async () => {
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        title: "Another Event",
        description: "Test description",
        date: new Date(),
        category: "Tech",
        location: "Oslo",
      })

    expect(res.status).toBe(403)
  })

  it("admin can delete event", async () => {
    const res = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)

    expect(res.status).toBe(200)
  })

  it("stores, serves, protects and removes an event image", async () => {
    const bytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3])
    const image = `data:image/png;base64,${bytes.toString("base64")}`
    const asOrganizer = (req) => req.set("Authorization", `Bearer ${organizerToken}`)

    const created = await asOrganizer(request(app).post("/api/events")).send({
      title: "Image Event",
      description: "Description",
      date: new Date(),
      category: "Tech",
      location: "Oslo",
      image,
    })
    const url = `/api/events/${created.body._id}`

    expect(created.status).toBe(201)
    expect(created.body).not.toHaveProperty("image")
    expect(created.body.imageUpdatedAt).toBeTruthy()

    const list = await request(app).get("/api/events")
    expect(list.body.every((event) => !("image" in event))).toBe(true)

    const served = await request(app).get(`${url}/image`)
    expect(served.status).toBe(200)
    expect(served.headers["content-type"]).toContain("image/png")
    expect(served.body.equals(bytes)).toBe(true)

    const forbidden = await request(app)
      .put(url)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ image: null })
    expect(forbidden.status).toBe(403)

    await asOrganizer(request(app).put(url)).send({ title: "Image Event 2" })
    expect((await request(app).get(`${url}/image`)).status).toBe(200)

    const removed = await asOrganizer(request(app).put(url)).send({ image: null })
    expect(removed.body.imageUpdatedAt).toBeUndefined()
    expect((await request(app).get(`${url}/image`)).status).toBe(404)
  })

  it("rejects files that are not supported images", async () => {
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${organizerToken}`)
      .send({
        title: "Bad Image Event",
        description: "Description",
        date: new Date(),
        category: "Tech",
        location: "Oslo",
        image: "data:image/svg+xml;base64,PHN2Zy8+",
      })

    expect(res.status).toBe(400)
  })

  it("user can register for event", async () => {
    const event = await Event.create({
      title: "Register Event",
      description: "Description",
      date: new Date(),
      category: "Music",
      location: "Bergen",
      createdBy: organizer._id,
    })

    const res = await request(app)
      .post(`/api/events/${event._id}/register`)
      .set("Authorization", `Bearer ${userToken}`)

    expect(res.status).toBe(200)
    expect(res.body.attendees.length).toBe(1)
    expect(res.body.createdBy).not.toHaveProperty("email")
    expect(res.body.attendees[0]).not.toHaveProperty("email")
  })

  it("user cannot register twice", async () => {
    const event = await Event.create({
      title: "Double Register Event",
      description: "Description",
      date: new Date(),
      category: "Art",
      location: "Trondheim",
      createdBy: organizer._id,
      attendees: [user._id],
    })

    const res = await request(app)
      .post(`/api/events/${event._id}/register`)
      .set("Authorization", `Bearer ${userToken}`)

    expect(res.status).toBe(400)
  })

  it("saves, changes and clears the time", async () => {
    const created = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${organizerToken}`)
      .send({
        title: "Timed Event",
        description: "Description",
        date: "2026-12-20",
        time: "18:00",
        location: "Oslo",
        category: "Music",
      })
    const update = (time) =>
      request(app)
        .put(`/api/events/${created.body._id}`)
        .set("Authorization", `Bearer ${organizerToken}`)
        .send({ time })

    expect(created.status).toBe(201)
    expect(created.body.time).toBe("18:00")
    expect((await update("19:30")).body.time).toBe("19:30")
    expect((await update("")).body.time).toBe("")
  })

  it("keeps the order of registrations, so the next in line gets a free spot", async () => {
    const event = await Event.create({
      title: "Small Event",
      description: "Description",
      date: new Date(),
      category: "Art",
      location: "Trondheim",
      capacity: 1,
      createdBy: organizer._id,
    })
    const send = (action, token) =>
      request(app)
        .post(`/api/events/${event._id}/${action}`)
        .set("Authorization", `Bearer ${token}`)
    const ids = (res) => res.body.attendees.map((attendee) => attendee._id)

    await send("register", userToken)
    const full = await send("register", organizerToken)
    expect(full.body.capacity).toBe(1)
    expect(ids(full)).toEqual([user._id.toString(), organizer._id.toString()])

    const freed = await send("unregister", userToken)
    expect(ids(freed)).toEqual([organizer._id.toString()])
  })

  it("user cannot register for an event that is over", async () => {
    const event = await Event.create({
      title: "Past Event",
      description: "Description",
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      category: "Art",
      location: "Trondheim",
      createdBy: organizer._id,
    })

    const res = await request(app)
      .post(`/api/events/${event._id}/register`)
      .set("Authorization", `Bearer ${userToken}`)

    expect(res.status).toBe(400)
    expect((await Event.findById(event._id)).attendees).toHaveLength(0)
  })

  it("keeps every change when people register and leave at the same time", async () => {
    const event = await Event.create({
      title: "Busy Event",
      description: "Description",
      date: new Date(),
      category: "Art",
      location: "Trondheim",
      createdBy: organizer._id,
      attendees: [user._id],
    })
    const send = (action, token) =>
      request(app)
        .post(`/api/events/${event._id}/${action}`)
        .set("Authorization", `Bearer ${token}`)

    const results = await Promise.all([
      send("unregister", userToken),
      send("register", organizerToken),
      send("register", organizerToken),
      send("register", adminToken),
    ])
    const attendees = (await Event.findById(event._id)).attendees.map(String)

    expect(results.filter((res) => res.status === 200)).toHaveLength(3)
    expect(attendees).toHaveLength(2)
    expect(attendees).not.toContain(user._id.toString())
  })

  it("returns 404 if event not found when deleting", async () => {
    const fakeId = "507f1f77bcf86cd799439011"

    const res = await request(app)
      .delete(`/api/events/${fakeId}`)
      .set("Authorization", `Bearer ${adminToken}`)

    expect(res.status).toBe(404)
  })
})
