import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  _id: ObjectId,
  eventCode: String,
  name: String,
  venue: String,
  category: String,
  date: Date,
  ticketPrice: Number,
  seatsAvailable: Number,
  createdAt: Date,
  updatedAt: Date,
});

const Event = mongoose.model("Event", eventSchema);
export default Event;
