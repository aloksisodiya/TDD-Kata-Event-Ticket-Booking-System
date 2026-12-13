import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import adminMiddleware from "../middleware/admin.middleware.js";
import { book } from "../controller/booking.controller.js";

import {
  create,
  getAll,
  getAllForAdmin,
  getById,
  search,
  update,
  remove,
  addEventSeats,
} from "../controller/event.controller.js";

const router = express.Router();

// Public routes
router.get("/", getAll);
router.get("/search", search);
router.get("/admin", authMiddleware, adminMiddleware, getAllForAdmin);
router.get("/:id", getById);

// Admin routes
router.post("/", authMiddleware, adminMiddleware, create);

router.put("/:id", authMiddleware, adminMiddleware, update);

router.delete("/:id", authMiddleware, adminMiddleware, remove);

router.post("/:id/add-seats", authMiddleware, adminMiddleware, addEventSeats);

// Booking route (authenticated users)
router.post("/:id/book", authMiddleware, book);

export default router;
