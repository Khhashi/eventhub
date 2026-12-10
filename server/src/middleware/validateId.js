import mongoose from "mongoose"

// Ugyldige ID-er finnes ikke, og skal ikke gi serverfeil.
export default function validateId(req, res, next, id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(404).json({ message: "Arrangement ikke funnet" })
  }
  next()
}
