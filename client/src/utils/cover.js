import arbeidsfellesskap from "../assets/covers/arbeidsfellesskap.webp"
import bibliotek from "../assets/covers/bibliotek.webp"
import boker from "../assets/covers/boker.webp"
import fjell from "../assets/covers/fjell.webp"
import fotball from "../assets/covers/fotball.webp"
import gitar from "../assets/covers/gitar.webp"
import hagefest from "../assets/covers/hagefest.webp"
import idrettshall from "../assets/covers/idrettshall.webp"
import kafe from "../assets/covers/kafe.webp"
import klaer from "../assets/covers/klaer.webp"
import konsert from "../assets/covers/konsert.webp"
import kyst from "../assets/covers/kyst.webp"
import marked from "../assets/covers/marked.webp"
import sommer from "../assets/covers/sommer.webp"
import spill from "../assets/covers/spill.webp"
import trening from "../assets/covers/trening.webp"
import tur from "../assets/covers/tur.webp"
import vinter from "../assets/covers/vinter.webp"
import workshop from "../assets/covers/workshop.webp"

export const PAGE_PHOTOS = {
  login: [hagefest, trening, marked, idrettshall],
  notFound: [fjell],
  profile: [sommer],
  error: [vinter],
}

// Vises på forsiden når ingen arrangementer er på vei. Vinter fra november til mars, ellers kyst.
export const homePhoto = (date = new Date()) => ([10, 11, 0, 1, 2].includes(date.getMonth()) ? vinter : kyst)

// Hvor langt fra venstre motivet ligger. Da viser smale skjermer det samme som brede.
const FOCUS = new Map([
  [arbeidsfellesskap, "66%"],
  [bibliotek, "12%"],
  [boker, "70%"],
  [fjell, "92%"],
  [hagefest, "82%"],
  [idrettshall, "90%"],
  [klaer, "32%"],
  [konsert, "42%"],
  [kyst, "88%"],
  [marked, "88%"],
  [sommer, "100%"],
  [spill, "40%"],
  [trening, "18%"],
  [tur, "48%"],
  [vinter, "84%"],
  [workshop, "45%"],
])

export const photoPosition = (photo) => `${FOCUS.get(photo) || "50%"} center`

// Første treff vinner, så de mest bestemte temaene står øverst.
const THEMES = [
  [/fotball|football|cup/, [fotball]],
  [/yoga|trening|pilates|styrke/, [trening]],
  [/konsert|band|festival|\bkor\b|jam/, [konsert]],
  [/gitar|musikk|\bsang/, [gitar]],
  [/klær|klesbytte|\bklede/, [klaer]],
  [/marked|loppis|\bbasar/, [marked]],
  [/\bbok|bøker|\blese|litteratur/, [boker, bibliotek]],
  [/spill|quiz|sjakk/, [spill]],
  [/\bjul|vinter|nyttår|\bski\b|skitur/, [vinter]],
  [/fjell|\btopptur/, [fjell, tur]],
  [/\btur\b|\w*tur i |vandring|\bgåtur|fottur|friluft|\bmarka\b/, [tur]],
  [/kafe|kafé|kaffe|språk/, [kafe]],
  [/fest|middag|\bgrill|bursdag|bryllup/, [hagefest]],
  [/\bkode|hackathon|programmering|teknologi/, [arbeidsfellesskap, workshop]],
  [/kurs|workshop|foredrag|seminar|\bmøte\b/, [workshop]],
]

const CATEGORIES = {
  Music: [konsert, gitar],
  Sports: [idrettshall, fotball, trening],
  Tech: [arbeidsfellesskap, workshop],
}

const GENERAL = [hagefest, kafe, sommer, marked]

const hash = (text) => {
  let value = 0
  for (const character of text) value = (value * 31 + character.codePointAt(0)) >>> 0
  return value
}

// Velger et stemningsbilde ut fra tittel og kategori. Samme arrangement får alltid samme bilde.
export function getCoverPhoto({ title = "", category = "" }) {
  const findTheme = (text) => THEMES.find(([pattern]) => pattern.test(text.toLowerCase()))?.[1]
  const photos =
    findTheme(title) || CATEGORIES[category] || findTheme(category || "") || GENERAL

  return photos[hash(title) % photos.length]
}
