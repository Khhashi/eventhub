import React, { useEffect, useRef, useState } from "react"

const ADDRESS_URL = "https://ws.geonorge.no/adresser/v1/sok"

const formatAddress = (suggestion) => {
  const postal = [suggestion.postnummer, suggestion.poststed].filter(Boolean).join(" ")
  return [suggestion.adressetekst, postal].filter(Boolean).join(", ")
}

export default function AddressAutocomplete({ value, onChange, id = "location" }) {
  const [suggestions, setSuggestions] = useState([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [focused, setFocused] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const blurTimeout = useRef(null)
  const selectedAddress = useRef(null)

  useEffect(() => () => window.clearTimeout(blurTimeout.current), [])

  useEffect(() => {
    const query = value.trim()

    if (query.length < 3 || query === selectedAddress.current) return undefined

    const controller = new AbortController()
    const timeout = window.setTimeout(async () => {
      setLoading(true)

      try {
        const params = new URLSearchParams({
          sok: `${query}*`,
          treffPerSide: "5",
        })
        const response = await fetch(`${ADDRESS_URL}?${params}`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        })
        if (!response.ok) throw new Error(`Adresseoppslag feilet: ${response.status}`)
        const data = await response.json()
        if (!Array.isArray(data.adresser)) throw new Error("Ugyldig svar fra adresseoppslag")
        if (!controller.signal.aborted) {
          setSuggestions(data.adresser.filter((address) => address.adresseid && address.adressetekst))
          setActiveIndex(-1)
        }
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([])
          setError("Adresseforslag er utilgjengelige. Du kan skrive inn adressen selv.")
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 450)

    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [value])

  const handleSelect = (suggestion) => {
    const address = formatAddress(suggestion)
    selectedAddress.current = address
    onChange({
      target: {
        name: "location",
        value: address,
      },
    })
    setSuggestions([])
    setActiveIndex(-1)
    setFocused(false)
  }

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      setDismissed(true)
      setActiveIndex(-1)
      return
    }

    if (!suggestions.length) return

    if (event.key === "ArrowDown") {
      event.preventDefault()
      setActiveIndex((current) => Math.min(current + 1, suggestions.length - 1))
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setActiveIndex((current) => current <= 0 ? suggestions.length - 1 : current - 1)
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault()
      handleSelect(suggestions[activeIndex])
    }
  }

  return (
    <div className="address-autocomplete">
      <input
        id={id}
        name="location"
        maxLength={200}
        value={value}
        onChange={(event) => {
          selectedAddress.current = null
          setDismissed(false)
          setSuggestions([])
          setActiveIndex(-1)
          setLoading(false)
          setError("")
          onChange(event)
        }}
        onFocus={() => {
          setFocused(true)
          setDismissed(false)
        }}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-expanded={focused && !dismissed && (loading || suggestions.length > 0)}
        aria-activedescendant={activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined}
        onBlur={() => {
          blurTimeout.current = window.setTimeout(() => setFocused(false), 150)
        }}
        placeholder="Skriv gate eller sted, også i utlandet"
        autoComplete="street-address"
        aria-autocomplete="list"
        aria-controls={`${id}-suggestions`}
        required
      />

      {error && <div className="address-suggestion-status" role="status">{error}</div>}
      {focused && !dismissed && (loading || suggestions.length > 0) && (
        <div id={`${id}-suggestions`} className="address-suggestions" role="listbox">
          {loading && <div className="address-suggestion-status">Søker etter adresser...</div>}
          {suggestions.map((suggestion, index) => (
            <button
              key={suggestion.adresseid}
              id={`${id}-option-${index}`}
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              className={
                index === activeIndex
                  ? "address-suggestion address-suggestion--active"
                  : "address-suggestion"
              }
              onMouseDown={(event) => event.preventDefault()}
              onMouseMove={() => setActiveIndex(index)}
              onClick={() => handleSelect(suggestion)}
            >
              <span>{formatAddress(suggestion)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
