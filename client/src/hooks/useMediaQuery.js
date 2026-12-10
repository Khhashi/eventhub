import { useCallback, useSyncExternalStore } from "react"

// Uten matchMedia (f.eks. i tester) regnes spørringen som sann.
export default function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const media = window.matchMedia?.(query)
      media?.addEventListener("change", onChange)
      return () => media?.removeEventListener("change", onChange)
    },
    [query]
  )

  return useSyncExternalStore(subscribe, () => window.matchMedia?.(query).matches ?? true)
}
