import { flushSync } from "react-dom"

// Lar kortene gli til ny plass når en oppdatering endrer listen. Uten støtte skjer endringen bare direkte.
export default function animateUpdate(update) {
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  if (reduceMotion || !document.startViewTransition) {
    update()
    return
  }

  const transition = document.startViewTransition(() => flushSync(update))
  // Et nytt klikk avbryter animasjonen. Endringen gjelder uansett.
  transition.ready.catch(() => {})
}
