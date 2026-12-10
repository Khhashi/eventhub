import { useEffect } from "react"
import { CheckCircleIcon, ExclamationCircleIcon, XMarkIcon } from "@heroicons/react/24/outline"

const VISIBLE_MS = 6000
const CONFETTI = Array.from({ length: 22 }, (_, index) => index)

// Kort beskjed som er synlig uansett hvor på siden man er. Feil blir stående til de lukkes.
export default function Toast({ message, onClose }) {
  useEffect(() => {
    if (!message || message.type === "error") return undefined
    const timer = setTimeout(onClose, VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [message, onClose])

  return (
    <div className="toast-area" role="status" aria-live="polite">
      {message && (
        <div className={`toast toast--${message.type}`}>
          {message.type === "error" ? (
            <ExclamationCircleIcon aria-hidden="true" />
          ) : (
            <CheckCircleIcon aria-hidden="true" />
          )}
          {message.celebrate && (
            <span className="confetti" aria-hidden="true">
              {CONFETTI.map((index) => <i key={index} style={{ "--i": index }} />)}
            </span>
          )}
          <p>{message.text}</p>
          <button type="button" onClick={onClose} aria-label="Lukk beskjeden">
            <XMarkIcon aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
