const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
dotenv.config()
const app = express();
app.use(cors());
app.use(express.json());

// DB connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URL);
    console.log("MongoDB connected: " + conn.connection.name);
  } catch (err) {
    console.error("MongoDB connection error: " + err.message);
  }
};
connectDB();

// Schema
const eventSchema = new mongoose.Schema({
  eventId: Number,
  eventName: String,
  venue: String,
  capacity: Number
});

const Event = mongoose.model("Events", eventSchema);

// Routes
app.get("/", (req, res) => {
  res.send("Event Management API Running");
});

// Get all events
app.get("/events", async (req, res) => {
  try {
    const events = await Event.find({}, { _id: 0, __v: 0 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Get one event
app.get("/events/:eventId", async (req, res) => {
  const id = parseInt(req.params.eventId);
  try {
    const event = await Event.findOne({ eventId: id }, { _id: 0, __v: 0 });
    if (!event) return res.status(404).json({ msg: "Event Not Found" });

    res.json(event);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Add event
app.post("/events", async (req, res) => {
  try {
    const newEvent = new Event(req.body);
    await newEvent.save();
    res.json({ msg: "Event Added Successfully", event: newEvent });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Update event
app.put("/events/:eventId", async (req, res) => {
  const id = parseInt(req.params.eventId);
  try {
    const result = await Event.updateOne({ eventId: id }, { $set: req.body });

    if (result.matchedCount === 0)
      return res.status(404).json({ msg: "Event Not Found" });

    res.json({ msg: "Event Updated Successfully" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Delete event
app.delete("/events/:eventId", async (req, res) => {
  const id = parseInt(req.params.eventId);

  try {
    const result = await Event.deleteOne({ eventId: id });

    if (result.deletedCount === 0)
      return res.status(404).json({ msg: "Event Not Found" });

    res.json({ msg: "Event Deleted Successfully" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

app.listen(3000, () => console.log("Server running on port 3000"));
