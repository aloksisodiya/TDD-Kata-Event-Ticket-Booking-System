import mongoose from 'mongoose';

import Booking from '../models/booking.model.js';
import Event from '../models/event.model.js';
import ApiError from '../utils/ApiError.js';


// BOOK TICKETS
export const bookTickets = async (eventId, userId, tickets) => {

    // Validate ticket count
    if (!Number.isInteger(tickets) || tickets < 1) {
        throw new ApiError(400, 'Tickets must be a positive integer');
    }

    // Validate event ID
    if (!mongoose.isValidObjectId(eventId)) {
        throw new ApiError(400, 'Invalid event ID');
    }

    const session = await mongoose.startSession();

    let booking;

    try {
        await session.withTransaction(async () => {

            // Atomically check availability and decrease seats
            const event = await Event.findOneAndUpdate(
                {
                    _id: eventId,
                    date: { $gt: new Date() },
                    seatsAvailable: { $gte: tickets }
                },
                {
                    $inc: {
                        seatsAvailable: -tickets
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!event) {

                const existingEvent = await Event.findById(eventId)
                    .session(session);

                if (!existingEvent) {
                    throw new ApiError(404, 'Event not found');
                }

                if (existingEvent.date <= new Date()) {
                    throw new ApiError(400, 'Cannot book a past event');
                }

                throw new ApiError(
                    409,
                    'Not enough seats available'
                );
            }

            // Calculate total price
            const totalPrice = event.ticketPrice * tickets;

            // Create booking
            const createdBookings = await Booking.create(
                [
                    {
                        user: userId,
                        event: event._id,
                        tickets,
                        ticketPrice: event.ticketPrice,
                        totalPrice,
                        status: 'confirmed'
                    }
                ],
                { session }
            );

            booking = createdBookings[0];
        });

        return booking;

    } finally {
        await session.endSession();
    }
};


// GET LOGGED-IN USER BOOKINGS
export const getMyBookings = async (userId, { page = 1, limit = 10 } = {}) => {

    page = Math.max(1, Number(page) || 1);
    limit = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {
        user: userId
    };

    const [bookings, total] = await Promise.all([

        Booking.find(filter)
            .populate('event', 'eventCode name venue category date ticketPrice')
            .sort({ bookingDate: -1 })
            .skip((page - 1) * limit)
            .limit(limit),

        Booking.countDocuments(filter)
    ]);

    return {
        bookings,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};

export const getAllBookings = async ({ page = 1, limit = 100 } = {}) => {
    page = Math.max(1, Number(page) || 1);
    limit = Math.min(100, Math.max(1, Number(limit) || 100));

    const [bookings, total] = await Promise.all([
        Booking.find()
            .populate('event', 'eventCode name venue category date ticketPrice')
            .populate('user', 'name email')
            .sort({ bookingDate: -1 })
            .skip((page - 1) * limit)
            .limit(limit),
        Booking.countDocuments()
    ]);

    return {
        bookings,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};


// CANCEL BOOKING
export const cancelBooking = async (bookingId, userId) => {

    if (!mongoose.isValidObjectId(bookingId)) {
        throw new ApiError(400, 'Invalid booking ID');
    }

    const session = await mongoose.startSession();

    let cancelledBooking;

    try {
        await session.withTransaction(async () => {

            // Find booking
            const booking = await Booking.findById(bookingId)
                .session(session);

            if (!booking) {
                throw new ApiError(404, 'Booking not found');
            }

            // Verify booking ownership
            if (booking.user.toString() !== userId.toString()) {
                throw new ApiError(
                    403,
                    'You are not authorized to cancel this booking'
                );
            }

            // Check booking status
            if (booking.status === 'cancelled') {
                throw new ApiError(
                    400,
                    'Booking has already been cancelled'
                );
            }

            // Find associated event
            const event = await Event.findById(booking.event)
                .session(session);

            if (!event) {
                throw new ApiError(404, 'Associated event not found');
            }

            // Cancellation must happen before event starts
            if (event.date <= new Date()) {
                throw new ApiError(
                    400,
                    'Cannot cancel booking after event has started'
                );
            }

            // Change booking status only if still confirmed
            const updatedBooking = await Booking.findOneAndUpdate(
                {
                    _id: bookingId,
                    user: userId,
                    status: 'confirmed'
                },
                {
                    $set: {
                        status: 'cancelled'
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!updatedBooking) {
                throw new ApiError(
                    409,
                    'Booking is already cancelled or unavailable'
                );
            }

            // Restore seats to event
            const updatedEvent = await Event.findByIdAndUpdate(
                booking.event,
                {
                    $inc: {
                        seatsAvailable: booking.tickets
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!updatedEvent) {
                throw new ApiError(
                    404,
                    'Unable to restore event seats'
                );
            }

            cancelledBooking = updatedBooking;
        });

        return cancelledBooking;

    } finally {
        await session.endSession();
    }
};
