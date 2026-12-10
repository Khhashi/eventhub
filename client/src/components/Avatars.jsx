const MAX_VISIBLE = 4

// Viser hvem som kommer, som overlappende bilder eller forbokstaver. Teksten ved siden av sier antallet.
export default function Avatars({ people = [] }) {
  const visible = people.filter((person) => person?.name).slice(0, MAX_VISIBLE)
  if (visible.length === 0) return null

  return (
    <span className="avatars" aria-hidden="true">
      {visible.map((person) => (
        <span key={person._id}>
          {person.picture ? (
            <img src={person.picture} alt="" loading="lazy" />
          ) : (
            person.name.charAt(0).toUpperCase()
          )}
        </span>
      ))}
    </span>
  )
}
