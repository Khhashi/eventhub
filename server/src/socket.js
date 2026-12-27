import { Server } from "socket.io"
import jwt from "jsonwebtoken"
import mongoose from "mongoose"
import User from "./models/User.js"
import { allowedOrigins } from "./utils/allowedOrigins.js"

let io = null

const userRoom = (id) => `user:${id}`

export function initSocket(server) {
  if (process.env.NODE_ENV === "test") return

  io = new Server(server, {
    cors: {
      origin: allowedOrigins(),
      credentials: true,
    },
  })

  io.use(async (socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers.cookie || ""
      const cookieToken = cookieHeader
        .split(";")
        .map((cookie) => cookie.trim().split("="))
        .find(([key]) => key === "eventflow_token")?.[1]
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.split(" ")[1] ||
        cookieToken

      if (!token) return next(new Error("Du må logge inn først."))

      const decoded = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ["HS256"],
      })

      const user = await User.findById(decoded.id).select("_id role tokenVersion").lean()
      if (!user || (user.tokenVersion ?? 0) !== (decoded.v ?? 0)) {
        return next(new Error("Unauthorized"))
      }

      socket.user = user
      next()
    } catch {
      next(new Error("Innloggingen kunne ikke bekreftes."))
    }
  })

  io.on("connection", (socket) => {
    socket.join("global")
    socket.join(userRoom(socket.user._id))

    socket.on("join_event", (eventId) => {
      if (mongoose.isObjectIdOrHexString(eventId)) socket.join(`event:${eventId}`)
    })

    socket.on("leave_event", (eventId) => {
      if (mongoose.isObjectIdOrHexString(eventId)) socket.leave(`event:${eventId}`)
    })
  })
}

// Tokenet sjekkes bare når klienten kobler til. Uten dette får en åpen forbindelse
// fortsatt navn på deltakere etter at brukeren er logget ut eller slettet.
export function disconnectUsers(ids) {
  if (io && ids.length > 0) io.in(ids.map(userRoom)).disconnectSockets(true)
}

export function getIO() {
  return io
}
