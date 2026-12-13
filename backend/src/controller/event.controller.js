import { createEvent, getAllEvents, getAdminEvents, getEventById, searchEvents, updateEvent, deleteEvent, addSeats} from '../services/event.service.js';

// CREATE EVENT (ADMIN)
export const create = async (req, res, next) => {
    try {
        const event = await createEvent(req.body);

        return res.status(201).json({
            success: true,
            message: 'Event created successfully',
            data: event
        });

    } catch (error) {
        next(error);
    }
};


// GET ALL UPCOMING EVENTS
export const getAll = async (req, res, next) => {
    try {
        const result = await getAllEvents(req.query);

        return res.status(200).json({
            success: true,
            message: 'Events fetched successfully',
            data: result
        });

    } catch (error) {
        next(error);
    }
};

export const getById = async (req, res, next) => {
    try {
        const event = await getEventById(req.params.id);

        return res.status(200).json({
            success: true,
            message: 'Event fetched successfully',
            data: event
        });
    } catch (error) {
        next(error);
    }
};

export const getAllForAdmin = async (req, res, next) => {
    try {
        const result = await getAdminEvents(req.query);

        return res.status(200).json({
            success: true,
            message: 'Admin events fetched successfully',
            data: result
        });
    } catch (error) {
        next(error);
    }
};


// SEARCH EVENTS
export const search = async (req, res, next) => {
    try {
        const result = await searchEvents(req.query);

        return res.status(200).json({
            success: true,
            message: 'Events searched successfully',
            data: result
        });

    } catch (error) {
        next(error);
    }
};


// UPDATE EVENT (ADMIN)
export const update = async (req, res, next) => {
    try {
        const event = await updateEvent(
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: 'Event updated successfully',
            data: event
        });

    } catch (error) {
        next(error);
    }
};


// DELETE EVENT (ADMIN)
export const remove = async (req, res, next) => {
    try {
        const result = await deleteEvent(req.params.id);

        return res.status(200).json({
            success: true,
            message: result.message
        });

    } catch (error) {
        next(error);
    }
};


// ADD SEATS TO EVENT (ADMIN)
export const addEventSeats = async (req, res, next) => {
    try {
        const event = await addSeats(
            req.params.id,
            req.body.seats
        );

        return res.status(200).json({
            success: true,
            message: 'Seats added successfully',
            data: event
        });

    } catch (error) {
        next(error);
    }
};
