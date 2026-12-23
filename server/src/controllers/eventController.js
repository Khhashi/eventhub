import Event from "../models/Event.js"
import { getIO } from "../socket.js"
import { parseImage, validateImage } from "../utils/image.js"
import validateEvent from "../utils/validateEvent.js"

const DAY_MS = 24 * 60 * 60 * 1000

// Sluttiden er ikke kjent, så påmeldingen er åpen hele dagen.
const hasEnded = (event) => Date.now() > event.date.getTime() + DAY_MS

// Hvem som deltar er personopplysninger. Besøkende som ikke er logget inn får bare antallet.
const forViewer = (event, user) => {
  if (user) return event
  const plain = event.toJSON()
  return {
    ...plain,
    attendees: plain.attendees.map((_, index) => ({ _id: `skjult-${index}` })),
  }
}

export const getEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .populate("createdBy", "name picture")
      .populate("attendees", "name picture")
      .sort({ date: 1 })

    res.status(200).json(events.map((event) => forViewer(event, req.user)))
  } catch {
    res.status(500).json({
      message: "Kunne ikke hente arrangementer",
    })
  }
}

export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("createdBy", "name picture")
      .populate("attendees", "name picture")

    if (!event) {
      return res.status(404).json({
        message: "Arrangement ikke funnet",
      })
    }

    res.status(200).json(forViewer(event, req.user))
  } catch {
    res.status(500).json({
      message: "Serverfeil ved henting",
    })
  }
}

export const getEventImage = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).select("+image")
    const image = parseImage(event?.image)

    if (!image) {
      return res.status(404).json({
        message: "Bildet finnes ikke",
      })
    }

    // Adressen inneholder tidspunktet for siste endring, så bildet kan mellomlagres lenge.
    res.set("Cache-Control", "public, max-age=31536000, immutable")
    res.set("Cross-Origin-Resource-Policy", "cross-origin")
    res.type(image.type).send(image.data)
  } catch {
    res.status(500).json({
      message: "Kunne ikke hente bildet",
    })
  }
}

export const createEvent = async (req, res) => {
  try {
    const { title, description, date, time, location, category, capacity, image } = req.body ?? {}

    if (!title || !description || !date || !location || !category) {
      return res.status(400).json({
        message: "Alle felt må fylles ut",
      })
    }

    const error =
      validateEvent({ title, description, date, time, location, category, capacity }) ||
      (image ? validateImage(image) : null)
    if (error) {
      return res.status(400).json({ message: error })
    }

    const existing = await Event.findOne({ title: { $eq: title } })
    if (existing) {
      return res.status(400).json({
        message: "Det finnes allerede et arrangement med denne tittelen.",
      })
    }

    const event = await Event.create({
      title,
      description,
      date,
      time,
      location,
      category,
      capacity,
      ...(image && { image, imageUpdatedAt: new Date() }),
      createdBy: req.user._id,
      attendees: [],
    })

    const populated = await event.populate("createdBy", "name picture")

    const io = getIO()
    if (io) io.emit("eventCreated", populated)

    res.status(201).json(populated)
  } catch {
    res.status(500).json({
      message: "Kunne ikke opprette arrangement",
    })
  }
}

export const updateEvent = async (req, res) => {
  try {
    // Bildet må være hentet for at Mongoose skal slette det når det fjernes.
    const event = await Event.findById(req.params.id).select("+image")

    if (!event) {
      return res.status(404).json({
        message: "Arrangement ikke funnet",
      })
    }

    if (
      event.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Ingen tilgang",
      })
    }

    const changes = req.body ?? {}
    const error =
      validateEvent(changes) || (changes.image ? validateImage(changes.image) : null)
    if (error) {
      return res.status(400).json({ message: error })
    }

    const editableFields = [
      "title",
      "description",
      "date",
      "time",
      "location",
      "category",
      "capacity",
    ]

    for (const field of editableFields) {
      if (changes[field] !== undefined) {
        event[field] = changes[field]
      }
    }

    // Utelatt bilde betyr uendret, null betyr fjernet.
    if (changes.image) {
      event.image = changes.image
      event.imageUpdatedAt = new Date()
    } else if (changes.image === null) {
      event.image = undefined
      event.imageUpdatedAt = undefined
    }

    await event.save()

    const populated = await event.populate("createdBy", "name picture")

    const io = getIO()
    if (io) io.emit("eventUpdated", populated)

    res.status(200).json(populated)
  } catch {
    res.status(500).json({
      message: "Kunne ikke oppdatere",
    })
  }
}

export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)

    if (!event) {
      return res.status(404).json({
        message: "Arrangement ikke funnet",
      })
    }

    if (
      event.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Ingen tilgang",
      })
    }

    await event.deleteOne()

    const io = getIO()
    if (io) io.emit("eventDeleted", req.params.id)

    res.status(200).json({
      message: "Arrangement slettet",
    })
  } catch {
    res.status(500).json({
      message: "Kunne ikke slette",
    })
  }
}

const populateEvent = (query) =>
  query.populate("createdBy", "name picture").populate("attendees", "name picture")

// Påmelding og avmelding gjøres i én databaseoperasjon, så samtidige endringer ikke overskriver hverandre.
export const registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)

    if (!event) {
      return res.status(404).json({
        message: "Arrangement ikke funnet",
      })
    }

    if (hasEnded(event)) {
      return res.status(400).json({
        message: "Arrangementet er over.",
      })
    }

    const updated = await populateEvent(
      Event.findOneAndUpdate(
        { _id: event._id, attendees: { $ne: req.user._id } },
        { $addToSet: { attendees: req.user._id } },
        { returnDocument: "after" }
      )
    )

    if (!updated) {
      return res.status(400).json({
        message: "Du er allerede registrert.",
      })
    }

    const io = getIO()
    if (io) io.emit("eventRegistrationUpdated", updated)

    res.status(200).json(updated)
  } catch {
    res.status(500).json({
      message: "Kunne ikke registrere",
    })
  }
}

export const unregisterFromEvent = async (req, res) => {
  try {
    const updated = await populateEvent(
      Event.findOneAndUpdate(
        { _id: req.params.id },
        { $pull: { attendees: req.user._id } },
        { returnDocument: "after" }
      )
    )

    if (!updated) {
      return res.status(404).json({
        message: "Arrangement ikke funnet",
      })
    }

    const io = getIO()
    if (io) io.emit("eventRegistrationUpdated", updated)

    res.status(200).json(updated)
  } catch {
    res.status(500).json({
      message: "Kunne ikke avregistrere",
    })
  }
}
