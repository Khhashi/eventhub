import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import path from "path"
import { fileURLToPath } from "url"

import authRoutes from "./routes/authRoutes.js"
import eventRoutes from "./routes/eventRoutes.js"
import errorHandler from "./middleware/errorHandler.js"
import { createWriteLimiter, securityHeaders } from "./middleware/security.js"

dotenv.config()

const app = express()

// Antall proxyer foran appen. Trengs for å se brukerens egen IP-adresse.
app.set("trust proxy", Number(process.env.TRUST_PROXY ?? 1))

app.use(securityHeaders)
app.use("/api", createWriteLimiter())
app.use(express.json({ limit: "4mb" }))

app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        process.env.CLIENT_URL || "http://localhost:5173",
        "http://localhost:5173",
        "http://localhost:5174",
        "https://eventmeeting-f3eu.onrender.com",
      ]

      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      const error = new Error("Opprinnelsen er ikke tillatt.")
      error.status = 403
      return callback(error)
    },
    credentials: true,
  })
)

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" })
})

app.use("/api/auth", authRoutes)
app.use("/api/events", eventRoutes)

app.use("/api", (req, res) => {
  res.status(404).json({ message: "Fant ikke ressursen." })
})

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

app.use(
  express.static(path.join(__dirname, "../../client/dist"), {
    setHeaders: (res, filePath) => {
      // Filene i assets får nytt navn når de endres. Alt annet, som ikoner, må sjekkes på nytt.
      const isVersioned = path.basename(path.dirname(filePath)) === "assets"
      res.setHeader(
        "Cache-Control",
        isVersioned ? "public, max-age=31536000, immutable" : "no-cache"
      )
    },
  })
)

// En gammel fane kan be om filer fra forrige versjon. De skal gi 404, ikke HTML.
app.use("/assets", (req, res) => {
  res.status(404).end()
})

app.get(/.*/, (req, res) => {
  res.setHeader("Cache-Control", "no-store")
  res.sendFile(path.join(__dirname, "../../client/dist/index.html"))
})

app.use(errorHandler)

export default app
