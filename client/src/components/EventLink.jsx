import { Link, useNavigate } from "react-router-dom"

const COVER_NAME = "event-cover"

// Bare det detaljsiden trenger for å vises med en gang. Resten hentes fra serveren.
const toPreview = ({ _id, title, description, date, location, category, imageUpdatedAt }) => ({
  _id,
  title,
  description,
  date,
  location,
  category,
  imageUpdatedAt,
})

// Venter til detaljsiden er tegnet, men aldri så lenge at klikket føles tregt.
const waitForDetails = async (id) => {
  const deadline = Date.now() + 400
  while (Date.now() < deadline && !document.querySelector(`[data-event-cover="${CSS.escape(id)}"]`)) {
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
}

// Lenke til et arrangement. Der nettleseren støtter det, glir bildet over til detaljsiden.
// Nærmeste element med data-event-card må inneholde bildet.
export default function EventLink({ event, children, ...props }) {
  const navigate = useNavigate()
  const to = `/events/${event._id}`
  const state = { event: toPreview(event) }

  const handleClick = (click) => {
    const isPlainClick =
      click.button === 0 && !click.metaKey && !click.ctrlKey && !click.shiftKey && !click.altKey
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    if (!isPlainClick || reduceMotion || !document.startViewTransition) return

    click.preventDefault()
    const cover = click.currentTarget.closest("[data-event-card]")?.querySelector(".cover")
    if (cover) cover.style.viewTransitionName = COVER_NAME

    const transition = document.startViewTransition(async () => {
      navigate(to, { state })
      await waitForDetails(event._id)
    })
    // Et nytt klikk avbryter animasjonen. Navigeringen skjer uansett.
    transition.ready.catch(() => {})
  }

  return (
    <Link to={to} state={state} onClick={handleClick} {...props}>
      {children}
    </Link>
  )
}
