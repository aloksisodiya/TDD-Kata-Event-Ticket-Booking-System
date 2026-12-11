import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  _id: ObjectId,
  user: ObjectId,
  event: ObjectId,
  tickets: Number,
  ticketPrice: Number,
  totalPrice: Number,
  bookingDate: Date,
  status: "confirmed" | "cancelled",
  createdAt: Date,
  updatedAt: Date,
});

const Booking = mongoose.Schema("Booking",bookingSchema);
export default Booking;
