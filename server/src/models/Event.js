import mongoose from "mongoose"

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    // Klokkeslettet på stedet, f.eks. 18:00. Eldre arrangementer har bare dato.
    time: { type: String },
    location: { type: String, required: true },

    category: { type: String },

    // Bildet hentes fra /api/events/:id/image, så listene slipper å sende det med.
    image: { type: String, select: false },
    imageUpdatedAt: { type: Date },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Maks antall deltakere. Uten verdi er det plass til alle.
    capacity: { type: Number },

    // I påmeldt rekkefølge. De første får plass, og resten står på venteliste.
    attendees: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.image
        return ret
      },
    },
  }
)

export default mongoose.model("Event", eventSchema)
