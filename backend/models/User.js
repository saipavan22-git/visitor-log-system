const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: String,
    email: String,
    purpose: String, // Stores "School", "Office", or custom "Other"
    config: { type: [String], default: [] } // Stores your custom column names
});

module.exports = mongoose.model("User", userSchema);