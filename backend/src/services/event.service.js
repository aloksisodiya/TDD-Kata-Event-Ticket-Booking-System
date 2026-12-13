import mongoose from 'mongoose';
import Event from '../models/event.model.js';
import Booking from '../models/booking.model.js';
import ApiError from '../utils/ApiError.js';

const validateEventId = (eventId) => {
    if (!mongoose.isValidObjectId(eventId)) {
        throw new ApiError(400, 'Invalid event ID');
    }
};

const validCategories = [
    'concert',
    'conference',
    'sports',
    'theatre'
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// CREATE EVENT
export const createEvent = async (eventData) => {
    const {
        eventCode,
        name,
        venue,
        category,
        date,
        ticketPrice,
        seatsAvailable
    } = eventData;

    // Check required fields
    if (
        !eventCode ||
        !name ||
        !venue ||
        !category ||
        !date ||
        ticketPrice === undefined ||
        seatsAvailable === undefined
    ) {
        throw new ApiError(400, 'All event fields are required');
    }

    // Validate category
    if (!validCategories.includes(category.toLowerCase())) {
        throw new ApiError(400, 'Invalid event category');
    }

    // Validate date
    const eventDate = new Date(date);

    if (Number.isNaN(eventDate.getTime()) || eventDate <= new Date()) {
        throw new ApiError(400, 'Event date must be in the future');
    }

    // Validate ticket price
    if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
        throw new ApiError(400, 'Invalid ticket price');
    }

    // Validate available seats
    if (!Number.isInteger(seatsAvailable) || seatsAvailable < 0) {
        throw new ApiError(400, 'Seats must be a non-negative integer');
    }

    // Check duplicate event code
    const existingEvent = await Event.findOne({
        eventCode: eventCode.trim().toUpperCase()
    });

    if (existingEvent) {
        throw new ApiError(409, 'Event code already exists');
    }

    try {
        const event = await Event.create({
            eventCode,
            name,
            venue,
            category: category.toLowerCase(),
            date: eventDate,
            ticketPrice,
            seatsAvailable
        });

        return event;

    } catch (error) {
        if (error.code === 11000) {
            throw new ApiError(409, 'Event code already exists');
        }

        throw error;
    }
};


// GET ALL UPCOMING EVENTS
export const getAllEvents = async ({ page = 1, limit = 10 } = {}) => {
    page = Math.max(1, Number(page) || 1);
    limit = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {
        date: { $gt: new Date() }
    };

    const [events, total] = await Promise.all([
        Event.find(filter)
            .sort({ date: 1 })
            .skip((page - 1) * limit)
            .limit(limit),

        Event.countDocuments(filter)
    ]);

    return {
        events,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};

export const getAdminEvents = async ({ page = 1, limit = 100 } = {}) => {
    page = Math.max(1, Number(page) || 1);
    limit = Math.min(100, Math.max(1, Number(limit) || 100));

    const [events, total] = await Promise.all([
        Event.find()
            .sort({ date: 1 })
            .skip((page - 1) * limit)
            .limit(limit),
        Event.countDocuments()
    ]);

    return {
        events,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};

export const getEventById = async (eventId) => {
    validateEventId(eventId);

    const event = await Event.findById(eventId);

    if (!event) {
        throw new ApiError(404, 'Event not found');
    }

    return event;
};


// SEARCH EVENTS
export const searchEvents = async (filters) => {
    const {
        name,
        venue,
        category,
        startDate,
        endDate,
        minPrice,
        maxPrice,
        page = 1,
        limit = 10,
        sortBy = 'date',
        order = 'asc'
    } = filters;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));

    const query = {
        date: { $gt: new Date() }
    };

    // Search by event name
    if (name) {
        const searchTerm = escapeRegex(name.trim());
        query.$or = [
            { name: { $regex: searchTerm, $options: 'i' } },
            { venue: { $regex: searchTerm, $options: 'i' } }
        ];
    }

    // Search by venue
    if (venue) {
        query.venue = {
            $regex: escapeRegex(venue.trim()),
            $options: 'i'
        };
    }

    // Filter by category
    if (category) {
        const normalizedCategory = category.toLowerCase();

        if (!validCategories.includes(normalizedCategory)) {
            throw new ApiError(400, 'Invalid event category');
        }

        query.category = normalizedCategory;
    }

    // Filter by date range
    if (startDate || endDate) {
        const dateFilter = { $gt: new Date() };

        if (startDate) {
            const start = new Date(startDate);

            if (Number.isNaN(start.getTime())) {
                throw new ApiError(400, 'Invalid start date');
            }

            dateFilter.$gte = start;
            delete dateFilter.$gt;
        }

        if (endDate) {
            const end = new Date(endDate);

            if (Number.isNaN(end.getTime())) {
                throw new ApiError(400, 'Invalid end date');
            }

            dateFilter.$lte = end;
        }

        if (
            startDate &&
            endDate &&
            new Date(startDate) > new Date(endDate)
        ) {
            throw new ApiError(400, 'Start date cannot be after end date');
        }

        query.date = dateFilter;
    }

    // Filter by ticket price
    if (minPrice !== undefined || maxPrice !== undefined) {
        const priceFilter = {};

        if (minPrice !== undefined) {
            const min = Number(minPrice);

            if (!Number.isFinite(min) || min < 0) {
                throw new ApiError(400, 'Invalid minimum price');
            }

            priceFilter.$gte = min;
        }

        if (maxPrice !== undefined) {
            const max = Number(maxPrice);

            if (!Number.isFinite(max) || max < 0) {
                throw new ApiError(400, 'Invalid maximum price');
            }

            priceFilter.$lte = max;
        }

        if (
            priceFilter.$gte !== undefined &&
            priceFilter.$lte !== undefined &&
            priceFilter.$gte > priceFilter.$lte
        ) {
            throw new ApiError(400, 'Minimum price cannot exceed maximum price');
        }

        query.ticketPrice = priceFilter;
    }

    // Allow only specific sorting fields
    const allowedSortFields = [
        'date',
        'ticketPrice',
        'name'
    ];

    if (!allowedSortFields.includes(sortBy)) {
        throw new ApiError(400, 'Invalid sort field');
    }

    if (!['asc', 'desc'].includes(order.toLowerCase())) {
        throw new ApiError(400, 'Invalid sort order');
    }

    const sortOrder = order.toLowerCase() === 'asc' ? 1 : -1;

    const [events, total] = await Promise.all([
        Event.find(query)
            .sort({ [sortBy]: sortOrder })
            .skip((currentPage - 1) * pageLimit)
            .limit(pageLimit),

        Event.countDocuments(query)
    ]);

    return {
        events,
        pagination: {
            total,
            page: currentPage,
            limit: pageLimit,
            totalPages: Math.ceil(total / pageLimit)
        }
    };
};


// UPDATE EVENT
export const updateEvent = async (eventId, updateData) => {
    validateEventId(eventId);

    const allowedFields = [
        'eventCode',
        'name',
        'venue',
        'category',
        'date',
        'ticketPrice'
    ];

    const updates = {};

    // Pick only allowed fields
    for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
            updates[field] = updateData[field];
        }
    }

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, 'No valid fields provided for update');
    }

    if (updates.eventCode !== undefined) {
        if (typeof updates.eventCode !== 'string' || !updates.eventCode.trim()) {
            throw new ApiError(400, 'Invalid event code');
        }

        updates.eventCode = updates.eventCode.trim().toUpperCase();
    }

    if (updates.name !== undefined) {
        if (typeof updates.name !== 'string' || !updates.name.trim()) {
            throw new ApiError(400, 'Invalid event name');
        }

        updates.name = updates.name.trim();
    }

    if (updates.venue !== undefined) {
        if (typeof updates.venue !== 'string' || !updates.venue.trim()) {
            throw new ApiError(400, 'Invalid venue');
        }

        updates.venue = updates.venue.trim();
    }

    if (updates.category !== undefined) {
        if (
            typeof updates.category !== 'string' ||
            !validCategories.includes(updates.category.toLowerCase())
        ) {
            throw new ApiError(400, 'Invalid event category');
        }

        updates.category = updates.category.toLowerCase();
    }

    if (updates.date !== undefined) {
        const eventDate = new Date(updates.date);

        if (
            Number.isNaN(eventDate.getTime()) ||
            eventDate <= new Date()
        ) {
            throw new ApiError(400, 'Event date must be in the future');
        }

        updates.date = eventDate;
    }

    if (updates.ticketPrice !== undefined) {
        if (
            typeof updates.ticketPrice !== 'number' ||
            !Number.isFinite(updates.ticketPrice) ||
            updates.ticketPrice < 0
        ) {
            throw new ApiError(400, 'Invalid ticket price');
        }
    }

    try {
        const event = await Event.findByIdAndUpdate(
            eventId,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!event) {
            throw new ApiError(404, 'Event not found');
        }

        return event;

    } catch (error) {
        if (error.code === 11000) {
            throw new ApiError(409, 'Event code already exists');
        }

        throw error;
    }
};


// DELETE EVENT
export const deleteEvent = async (eventId) => {
    validateEventId(eventId);

    const event = await Event.findById(eventId);

    if (!event) {
        throw new ApiError(404, 'Event not found');
    }

    // Do not delete events with confirmed bookings
    const activeBookings = await Booking.exists({
        event: eventId,
        status: 'confirmed'
    });

    if (activeBookings) {
        throw new ApiError(
            409,
            'Cannot delete an event with confirmed bookings'
        );
    }

    await Event.findByIdAndDelete(eventId);

    return {
        message: 'Event deleted successfully'
    };
};


// ADD SEATS TO EVENT
export const addSeats = async (eventId, seats) => {
    validateEventId(eventId);

    if (!Number.isInteger(seats) || seats <= 0) {
        throw new ApiError(400, 'Seats must be a positive integer');
    }

    const event = await Event.findOneAndUpdate(
        {
            _id: eventId,
            date: { $gt: new Date() }
        },
        {
            $inc: { seatsAvailable: seats }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!event) {
        const exists = await Event.exists({ _id: eventId });

        if (!exists) {
            throw new ApiError(404, 'Event not found');
        }

        throw new ApiError(400, 'Cannot add seats to a past event');
    }

    return event;
};
