const mongoose = require("mongoose");

const visitorSchema = new mongoose.Schema({
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Links visitor to the admin
    data: { type: Map, of: String }, // Flexible object to store dynamic fields (Name, Car No, etc)
    entryTime: String,
    exitTime: String,
    date: String,
    status: String
});

module.exports = mongoose.model("Visitor", visitorSchema);