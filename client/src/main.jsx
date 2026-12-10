import React from "react"
import ReactDOM from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import App from "./App.jsx"
import "@fontsource-variable/schibsted-grotesk"
import "leaflet/dist/leaflet.css"
import "./index.css"

// Etter en ny versjon finnes ikke filene til den gamle lenger. Last siden på nytt, men bare én gang i minuttet.
window.addEventListener("vite:preloadError", () => {
  const key = "eventhub:reloadedAt"
  if (Date.now() - Number(sessionStorage.getItem(key)) < 60000) return
  sessionStorage.setItem(key, String(Date.now()))
  window.location.reload()
})

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
)
