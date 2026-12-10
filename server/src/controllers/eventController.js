import Event from "../models/Event.js"
import { getIO } from "../socket.js"
import { parseImage, validateImage } from "../utils/eventImage.js"

export const getEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .populate("createdBy", "name picture")
      .populate("attendees", "name picture")
      .sort({ date: 1 })

    res.status(200).json(events)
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

    res.status(200).json(event)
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
    const { title, description, date, location, category, image } = req.body

    if (!title || !description || !date || !location || !category) {
      return res.status(400).json({
        message: "Alle felt må fylles ut",
      })
    }

    const imageError = image ? validateImage(image) : null
    if (imageError) {
      return res.status(400).json({ message: imageError })
    }

    const existing = await Event.findOne({ title })
    if (existing) {
      return res.status(400).json({
        message: "Det finnes allerede et arrangement med denne tittelen.",
      })
    }

    const event = await Event.create({
      title,
      description,
      date,
      location,
      category,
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

    const editableFields = [
      "title",
      "description",
      "date",
      "location",
      "category",
    ]

    for (const field of editableFields) {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field]
      }
    }

    // Utelatt bilde betyr uendret, null betyr fjernet.
    if (req.body.image === null) {
      event.image = undefined
      event.imageUpdatedAt = undefined
    } else if (req.body.image !== undefined) {
      const imageError = validateImage(req.body.image)
      if (imageError) {
        return res.status(400).json({ message: imageError })
      }
      event.image = req.body.image
      event.imageUpdatedAt = new Date()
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


export const registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)

    if (!event) {
      return res.status(404).json({
        message: "Arrangement ikke funnet",
      })
    }

    const alreadyRegistered = event.attendees.some(
      (id) => id.toString() === req.user._id.toString()
    )

    if (alreadyRegistered) {
      return res.status(400).json({
        message: "Du er allerede registrert.",
      })
    }

    event.attendees.push(req.user._id)
    await event.save()

    const populated = await Event.findById(event._id)
      .populate("createdBy", "name picture")
      .populate("attendees", "name picture")

    const io = getIO()
    if (io) io.emit("eventRegistrationUpdated", populated)

    res.status(200).json(populated)
  } catch {
    res.status(500).json({
      message: "Kunne ikke registrere",
    })
  }
}

export const unregisterFromEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)

    if (!event) {
      return res.status(404).json({
        message: "Arrangement ikke funnet",
      })
    }

    event.attendees = event.attendees.filter(
      (id) => id.toString() !== req.user._id.toString()
    )

    await event.save()

    const populated = await Event.findById(event._id)
      .populate("createdBy", "name picture")
      .populate("attendees", "name picture")

    const io = getIO()
    if (io) io.emit("eventRegistrationUpdated", populated)

    res.status(200).json(populated)
  } catch {
    res.status(500).json({
      message: "Kunne ikke avregistrere",
    })
  }
}