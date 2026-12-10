// Samme tittel gir alltid samme motiv, så forhåndsvisningen stemmer med det ferdige arrangementet.
const PALETTES = [
  { background: "#ffe1ea", left: "#ff5c8a", right: "#ffb41f" },
  { background: "#dde7ff", left: "#3f66ff", right: "#ff9ec4" },
  { background: "#d8f4e4", left: "#19b873", right: "#ffd23f" },
  { background: "#e6e2ff", left: "#ff7a45", right: "#9c8cff" },
  { background: "#fff0c4", left: "#ff6a3d", right: "#45b0ff" },
]

const SHAPES = ["circle", "square", "flower", "arch", "diamond"]

const hash = (text) => {
  let value = 2166136261
  for (const character of text) {
    value = Math.imul(value ^ character.codePointAt(0), 16777619)
  }
  return (value ^ (value >>> 15)) >>> 0
}

export function getCover(seed = "") {
  const value = hash(seed)
  const left = value % SHAPES.length
  // Forskyvning på 1-4 gjør at de to formene alltid er ulike.
  const right = (left + 1 + ((value >>> 8) % (SHAPES.length - 1))) % SHAPES.length

  return {
    ...PALETTES[(value >>> 16) % PALETTES.length],
    leftShape: SHAPES[left],
    rightShape: SHAPES[right],
  }
}
