import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Event',
            required: true
        },

        tickets: {
            type: Number,
            required: true,
            min: [1, 'At least one ticket must be booked'],
            validate: {
                validator: Number.isInteger,
                message: 'Ticket count must be a whole number'
            }
        },

        ticketPrice: {
            type: Number,
            required: true,
            min: [0, 'Ticket price cannot be negative']
        },

        totalPrice: {
            type: Number,
            required: true,
            min: [0, 'Total price cannot be negative']
        },

        bookingDate: {
            type: Date,
            default: Date.now
        },

        status: {
            type: String,
            enum: ['confirmed', 'cancelled'],
            default: 'confirmed'
        }
    },
    {
        timestamps: true
    }
);

// Indexes for retrieving user bookings and event bookings
bookingSchema.index({ user: 1, bookingDate: -1 });
bookingSchema.index({ event: 1, status: 1 });

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
