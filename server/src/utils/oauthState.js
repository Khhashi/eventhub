import { randomBytes, timingSafeEqual } from "node:crypto"

const COOKIE_NAME = "eventflow_oauth_state"

const COOKIE_PATH = "/api/auth/google"

const readCookie = (req) =>
  (req.headers.cookie || "")
    .split(";")
    .map((cookie) => cookie.trim().split("="))
    .find(([name]) => name === COOKIE_NAME)?.[1]

// Knytter innloggingen til nettleseren som startet den. Uten dette kan en angriper
// lure noen til å bli logget inn på angriperens konto.
export const createState = (res) => {
  const state = randomBytes(32).toString("hex")
  res.cookie(COOKIE_NAME, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 10 * 60 * 1000,
    path: COOKIE_PATH,
  })
  return state
}

// Hver verdi kan bare brukes én gang.
export const consumeState = (req, res) => {
  const expected = Buffer.from(readCookie(req) || "")
  const received = Buffer.from(typeof req.query.state === "string" ? req.query.state : "")
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: COOKIE_PATH,
  })

  return expected.length > 0 && expected.length === received.length && timingSafeEqual(expected, received)
}
