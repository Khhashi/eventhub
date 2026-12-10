import helmet from "helmet"
import { ipKeyGenerator, rateLimit } from "express-rate-limit"

const FIFTEEN_MINUTES = 15 * 60 * 1000
const isProduction = process.env.NODE_ENV === "production"

// Bare kildene appen faktisk bruker. En ny ekstern tjeneste må legges til her.
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      // Leaflet plasserer kartfliser og pins med style-attributter.
      styleSrc: ["'self'", "'unsafe-inline'"],
      fontSrc: ["'self'"],
      imgSrc: [
        "'self'",
        "data:",
        "https://cache.kartverket.no",
        "https://tile.openstreetmap.org",
        "https://*.googleusercontent.com",
      ],
      connectSrc: [
        "'self'",
        "https://ws.geonorge.no",
        "https://nominatim.openstreetmap.org",
      ],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: isProduction ? [] : null,
    },
  },
  frameguard: { action: "deny" },
  // OpenStreetMap krever å se hvilket nettsted oppslaget kommer fra.
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
})

const tooManyRequests = (message) => (req, res) => res.status(429).json({ message })

// Begrenser endringer. Lesing er ikke begrenset, siden mange brukere kan dele IP-adresse.
export const createWriteLimiter = (limit = 300) =>
  rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skip: (req) => ["GET", "HEAD", "OPTIONS"].includes(req.method),
    handler: tooManyRequests("For mange forespørsler. Vent litt og prøv igjen."),
  })

// Teller bare mislykkede forsøk, per IP-adresse og e-post, så passord ikke kan gjettes.
export const createLoginLimiter = (limit = 10) =>
  rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    keyGenerator: (req) =>
      `${ipKeyGenerator(req.ip)}|${String(req.body?.email ?? "").toLowerCase()}`,
    handler: tooManyRequests("For mange innloggingsforsøk. Prøv igjen om 15 minutter."),
  })
