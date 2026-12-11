
import express from 'express';

import authMiddleware from '../middleware/auth.middleware.js';

import {
    getMyBookingsList,
    cancel
} from '../controllers/booking.controller.js';

const router = express.Router();

// Get logged-in user's bookings
router.get('/me', authMiddleware, getMyBookingsList);

// Cancel booking
router.post('/:id/cancel', authMiddleware, cancel);

export default router;
