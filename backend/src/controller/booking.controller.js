import {bookTickets, getMyBookings, getAllBookings, cancelBooking} from "../services/booking.service.js";

export const book = async (req, res, next) => {
  try {
    const booking = await bookTickets(
      req.params.id,
      req.user.id,
      req.body.tickets,
    );

    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyBookingsList = async (req, res, next) => {
  try {
    const result = await getMyBookings(req.user.id, req.query);

    return res.status(200).json({
      success: true,
      message: "Bookings fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllBookingsList = async (req, res, next) => {
  try {
    const result = await getAllBookings(req.query);

    return res.status(200).json({
      success: true,
      message: "All bookings fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const cancel = async (req, res, next) => {
  try {
    const booking = await cancelBooking(req.params.id, req.user.id);

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};
