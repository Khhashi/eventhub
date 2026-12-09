const DEFAULT_MESSAGE = "En intern serverfeil oppstod."

export default function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)

  const status = err.status || 500

  // Meldinger fra uventede feil kan røpe detaljer om systemet, så de blir i loggen.
  if (status >= 500) {
    console.error(err)
    return res.status(status).json({ message: DEFAULT_MESSAGE })
  }

  res.status(status).json({ message: err.message || DEFAULT_MESSAGE })
}
