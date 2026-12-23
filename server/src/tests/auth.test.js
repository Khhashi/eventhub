import request from "supertest"
import app from "../app.js"

describe("Auth", () => {
  it("has no sign-up or sign-in with a password", async () => {
    const body = { name: "Kari", email: "kari@example.com", password: "password123" }

    expect((await request(app).post("/api/auth/register").send(body)).status).toBe(404)
    expect((await request(app).post("/api/auth/login").send(body)).status).toBe(404)
  })
})

