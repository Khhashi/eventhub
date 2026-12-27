import jwt from "jsonwebtoken"
import User from "../models/User.js"

// En ødelagt cookie skal ikke stoppe hele forespørselen, for eksempel utlogging.
const decode = (value) => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

const readCookies = (req) =>
  Object.fromEntries(
    (req.headers.cookie || "")
      .split(";")
      .filter(Boolean)
      .map((cookie) => {
        const [key, ...value] = cookie.trim().split("=")
        return [key, decode(value.join("="))]
      })
  )

const bearer = (req) => {
  const authHeader = req.headers.authorization
  return authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : undefined
}

const verify = (token) => jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] })

// Brukerne bak alle gyldige tokens i forespørselen, både Bearer og cookie. Brukes ved utlogging.
export const tokenUserIds = (req) =>
  [bearer(req), readCookies(req).eventflow_token].flatMap((token) => {
    if (!token) return []
    try {
      return [verify(token).id]
    } catch {
      return []
    }
  })

// Finner den innloggede brukeren fra Bearer-token eller cookie. Gir undefined uten token,
// null hvis brukeren ikke finnes, og kaster hvis tokenet er ugyldig.
const userFromRequest = async (req) => {
  const token = bearer(req) ?? readCookies(req).eventflow_token

  if (!token) return undefined

  const decoded = verify(token)

  const user = await User.findById(decoded.id)
    .select("_id name email role picture tokenVersion")
    .lean()
  // Et token fra før siste utlogging gjelder ikke.
  if (!user || (user.tokenVersion ?? 0) !== (decoded.v ?? 0)) return null
  delete user.tokenVersion
  return user
}

// Setter req.user hvis besøkende er logget inn, men slipper alle gjennom.
export const identify = async (req, res, next) => {
  try {
    req.user = (await userFromRequest(req)) ?? undefined
  } catch {
    req.user = undefined
  }
  next()
}

export const protect = async (req, res, next) => {
  try {
    const user = await userFromRequest(req)

    if (user === undefined) {
      return res.status(401).json({ message: "Du må logge inn først." })
    }

    if (!user) {
      return res.status(401).json({ message: "Du har ikke tilgang." })
    }

    req.user = user
    next()
  } catch {
    return res.status(401).json({ message: "Innloggingen er utløpt. Logg inn på nytt." })
  }
}

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Du har ikke tilgang til denne handlingen." })
    }
    next()
  }
}
