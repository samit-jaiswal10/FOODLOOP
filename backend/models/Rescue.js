
const mongoose = require("mongoose");

const rescueSchema = new mongoose.Schema({

    food: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Food",
        required: true
    },

    receiver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    donor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    requestMessage: {
        type: String,
        trim: true,
        default: ""
    },

    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected", "Completed"],
        default: "Pending"
    }

}, { timestamps: true });

module.exports = mongoose.model("Rescue", rescueSchema);
