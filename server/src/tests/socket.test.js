import http from "node:http"
import { afterEach, describe, expect, it, vi } from "vitest"
import jwt from "jsonwebtoken"
import { io as connect } from "socket.io-client"
import User from "../models/User.js"
import { disconnectUsers, getIO, initSocket } from "../socket.js"

const KARI = "507f1f77bcf86cd799439011"
const OLA = "507f1f77bcf86cd799439012"

const once = (socket, event) => new Promise((resolve) => socket.once(event, resolve))

afterEach(() => {
  getIO()?.close()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

describe("Socket.IO", () => {
  it("closes the connections of a user who logs out, and no others", async () => {
    vi.stubEnv("NODE_ENV", "development")
    vi.spyOn(User, "findById").mockImplementation((id) => ({
      select: () => ({ lean: async () => ({ _id: id, role: "user", tokenVersion: 0 }) }),
    }))
    const server = http.createServer()
    initSocket(server)
    await new Promise((resolve) => server.listen(0, resolve))
    const url = `http://localhost:${server.address().port}`
    const open = (id) =>
      connect(url, {
        transports: ["websocket"],
        reconnection: false,
        auth: { token: jwt.sign({ id }, process.env.JWT_SECRET) },
      })

    const kari = open(KARI)
    const ola = open(OLA)
    await Promise.all([once(kari, "connect"), once(ola, "connect")])

    const closed = once(kari, "disconnect")
    disconnectUsers([KARI])
    await closed

    expect(kari.connected).toBe(false)
    expect(ola.connected).toBe(true)
    ola.close()
  })
})
