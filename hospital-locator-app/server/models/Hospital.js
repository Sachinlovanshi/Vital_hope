// /models/Hospital.js
const mongoose = require("mongoose");

const hospitalSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  address: String,
  phone: String,
  location: {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], required: true }, // [lng, lat]
  },
  beds: {
    total: Number,
    available: Number,
  },
});

hospitalSchema.index({ location: "2dsphere" }); // Geo indexing

module.exports = mongoose.model("Hospital", hospitalSchema);
