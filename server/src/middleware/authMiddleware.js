import jwt from "jsonwebtoken"
import User from "../models/User.js"

// Finner den innloggede brukeren fra Bearer-token eller cookie. Gir undefined uten token,
// null hvis brukeren ikke finnes, og kaster hvis tokenet er ugyldig.
const userFromRequest = async (req) => {
  const authHeader = req.headers.authorization
  const cookies = Object.fromEntries(
    (req.headers.cookie || "")
      .split(";")
      .filter(Boolean)
      .map((cookie) => {
        const [key, ...value] = cookie.trim().split("=")
        return [key, decodeURIComponent(value.join("="))]
      })
  )

  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : cookies.eventflow_token

  if (!token) return undefined

  const decoded = jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: ["HS256"],
  })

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
