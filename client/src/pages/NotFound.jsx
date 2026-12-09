import { Link } from "react-router-dom"
import MessagePage from "../components/MessagePage"

export default function NotFound() {
  return (
    <MessagePage
      title="Siden finnes ikke"
      text="Denne adressen peker ikke til en side i Møteplass."
    >
      <Link to="/events" className="button-primary">Tilbake til arrangementer</Link>
    </MessagePage>
  )
}
