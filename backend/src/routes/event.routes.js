import express from 'express';

import authMiddleware from '../middleware/auth.middleware.js';
import adminMiddleware from '../middleware/admin.middleware.js';
import { book } from '../controllers/booking.controller.js';

import {
    create,
    getAll,
    search,
    update,
    remove,
    addEventSeats
} from '../controllers/event.controller.js';

const router = express.Router();

// Public routes
router.get('/', getAll);
router.get('/search', search);

// Admin routes
router.post('/', authMiddleware, adminMiddleware, create);

router.put('/:id', authMiddleware, adminMiddleware, update);

router.delete('/:id', authMiddleware, adminMiddleware, remove);

router.post(
    '/:id/add-seats',
    authMiddleware,
    adminMiddleware,
    addEventSeats
);

// Booking route (authenticated users)
router.post('/:id/book', authMiddleware, book);

export default router;
