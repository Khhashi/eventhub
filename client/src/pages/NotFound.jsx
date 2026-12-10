import { Link } from "react-router-dom"
import { PAGE_PHOTOS } from "../utils/cover"
import MessagePage from "../components/MessagePage"

export default function NotFound() {
  return (
    <MessagePage
      photos={PAGE_PHOTOS.notFound}
      title="Siden finnes ikke"
      text="Denne adressen peker ikke til en side i Møteplass."
    >
      <Link to="/events" className="button-primary">Tilbake til arrangementer</Link>
    </MessagePage>
  )
}
