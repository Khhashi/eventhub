// Nettstedene som kan bruke API-et og Socket.IO med innlogging. Lokale adresser gjelder
// bare under utvikling, så et program på brukerens maskin ikke slipper inn i produksjon.
export const allowedOrigins = () => [
  process.env.CLIENT_URL || "http://localhost:5173",
  "https://eventmeeting-f3eu.onrender.com",
  ...(process.env.NODE_ENV === "production"
    ? []
    : ["http://localhost:5173", "http://localhost:5174"]),
]
