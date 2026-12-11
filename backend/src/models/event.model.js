import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
    {
        eventCode: {
            type: String,
            required: [true, 'Event code is required'],
            unique: true,
            trim: true,
            uppercase: true
        },

        name: {
            type: String,
            required: [true, 'Event name is required'],
            trim: true
        },

        venue: {
            type: String,
            required: [true, 'Event venue is required'],
            trim: true
        },

        category: {
            type: String,
            required: [true, 'Event category is required'],
            enum: ['concert', 'conference', 'sports', 'theatre']
        },

        date: {
            type: Date,
            required: [true, 'Event date is required']
        },

        ticketPrice: {
            type: Number,
            required: [true, 'Ticket price is required'],
            min: [0, 'Ticket price cannot be negative']
        },

        seatsAvailable: {
            type: Number,
            required: [true, 'Available seats are required'],
            min: [0, 'Seats cannot be negative'],
            validate: {
                validator: Number.isInteger,
                message: 'Available seats must be a whole number'
            }
        }
    },
    {
        timestamps: true
    }
);

// Indexes for event searching
eventSchema.index({ category: 1 });
eventSchema.index({ venue: 1 });
eventSchema.index({ date: 1 });
eventSchema.index({ ticketPrice: 1 });

const Event = mongoose.model('Event', eventSchema);

export default Event;
