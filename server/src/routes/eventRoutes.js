import express from "express"

import {
  getEvents,
  getEventById,
  getEventImage,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  unregisterFromEvent,
} from "../controllers/eventController.js"

import { protect, authorize } from "../middleware/authMiddleware.js"
import validateId from "../middleware/validateId.js"

const router = express.Router()

router.param("id", validateId)


router.get("/", getEvents)

router.get("/:id", getEventById)

router.get("/:id/image", getEventImage)

router.post(
  "/",
  protect,
  authorize("organizer", "admin"),
  createEvent
)


router.put("/:id", protect, updateEvent)


router.delete("/:id", protect, deleteEvent)


router.post("/:id/register", protect, registerForEvent)


router.post("/:id/unregister", protect, unregisterFromEvent)

export default router
