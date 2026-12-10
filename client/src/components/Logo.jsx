// To mennesker som står tett sammen og danner en m. Den venstre følger tekstfargen.
export default function Logo() {
  return (
    <svg className="logo" viewBox="1 1 46 46" width="40" height="40" aria-hidden="true">
      <g className="logo__right">
        <path d="M24 41.5v-13a9 9 0 0 1 18 0v13" />
        <circle cx="33" cy="7.8" r="6" />
      </g>
      <g className="logo__left">
        <path d="M6 41.5v-13a9 9 0 0 1 18 0v13" />
        <circle cx="15" cy="7.8" r="6" />
      </g>
    </svg>
  )
}
