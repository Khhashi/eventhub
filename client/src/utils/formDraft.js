const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value)

export function readFormDraft(key, initial) {
  try {
    const saved = sessionStorage.getItem(key)
    const draft = saved ? JSON.parse(saved) : null
    if (!isRecord(draft)) return initial
    return Object.fromEntries(
      Object.keys(initial).map(field => [field, draft[field] ?? initial[field]])
    )
  } catch {
    return initial
  }
}

export function saveFormDraft(key, form, fields = Object.keys(form)) {
  try {
    const draft = Object.fromEntries(fields.map(field => [field, form[field]]))
    if (Object.values(draft).some(value => value !== "" && value != null)) {
      sessionStorage.setItem(key, JSON.stringify(draft))
    } else {
      sessionStorage.removeItem(key)
    }
  } catch {
    // Skjemaet fungerer fortsatt hvis nettleseren blokkerer lagring.
  }
}

export function clearFormDraft(key) {
  try {
    sessionStorage.removeItem(key)
  } catch {
    // Skjemaet fungerer fortsatt hvis nettleseren blokkerer lagring.
  }
}
