import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import adminMiddleware from "../middleware/admin.middleware.js";

import {
  getMyBookingsList,
  getAllBookingsList,
  cancel,
} from "../controller/booking.controller.js";

const router = express.Router();

// Get logged-in user's bookings
router.get("/me", authMiddleware, getMyBookingsList);
router.get("/admin", authMiddleware, adminMiddleware, getAllBookingsList);

// Cancel booking
router.post("/:id/cancel", authMiddleware, cancel);

export default router;
