import { useEffect, useState } from "react"
import { findCoordinates } from "../api/places"

// Slår opp flere steder. Resultatet er { [sted]: { coordinates, failed } }, og fylles etter hvert.
export default function useCoordinates(locations) {
  const [results, setResults] = useState({})
  const key = JSON.stringify([...new Set(locations.filter(Boolean))])

  useEffect(() => {
    let active = true
    const save = (location, result) => {
      if (active) setResults((current) => ({ ...current, [location]: result }))
    }

    for (const location of JSON.parse(key)) {
      findCoordinates(location)
        .then((coordinates) => save(location, { coordinates, failed: false }))
        .catch(() => save(location, { coordinates: null, failed: true }))
    }

    return () => {
      active = false
    }
  }, [key])

  return results
}
