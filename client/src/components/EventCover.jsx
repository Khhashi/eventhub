import { useState } from "react"
import { getCover } from "../utils/cover"

// Alle formene er tegnet rundt origo, omtrent 160 enheter brede.
function Shape({ type, fill }) {
  switch (type) {
    case "square":
      return <rect x="-74" y="-74" width="148" height="148" rx="30" fill={fill} />
    case "diamond":
      return <rect x="-62" y="-62" width="124" height="124" rx="18" fill={fill} transform="rotate(45)" />
    case "arch":
      return <path d="M-72 80V-8a72 72 0 0 1 144 0v88z" fill={fill} />
    case "flower":
      return (
        <path
          d="M0-40a42 42 0 1 1 40 40a42 42 0 1 1-40 40a42 42 0 1 1-40-40a42 42 0 1 1 40-40z"
          fill={fill}
        />
      )
    default:
      return <circle r="80" fill={fill} />
  }
}

// Viser bildet til arrangementet. Uten bilde: to former som møtes, med blandet farge i overlappet.
export default function EventCover({ seed, image, muted = false, fit = "slice", children }) {
  const cover = getCover(seed)
  const [failedImage, setFailedImage] = useState(null)
  const showImage = Boolean(image) && image !== failedImage

  return (
    <div
      className={`cover${muted ? " cover--muted" : ""}${showImage ? " cover--image" : ""}`}
      style={{ backgroundColor: cover.background }}
    >
      {showImage ? (
        <img src={image} alt="" onError={() => setFailedImage(image)} />
      ) : (
          <svg viewBox="0 0 320 240" preserveAspectRatio={`xMidYMid ${fit}`} aria-hidden="true">
            <g transform="translate(112 120)">
              <g className="cover__left"><Shape type={cover.leftShape} fill={cover.left} /></g>
            </g>
            <g transform="translate(208 120)">
              <g className="cover__right"><Shape type={cover.rightShape} fill={cover.right} /></g>
            </g>
          </svg>
      )}
      {children}
    </div>
  )
}
