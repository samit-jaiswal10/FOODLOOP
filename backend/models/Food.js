
const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema({

    foodName: {
        type: String,
        required: true,
        trim: true
    },

    foodCategory: {
        type: String,
        required: true,
        enum: [
            "Cooked Food",
            "Bakery",
            "Fruits & Vegetables",
            "Dairy Products",
            "Packaged Food"
        ]
    },

    foodQuantity: {
        type: Number,
        required: true,
        min: 0.1
    },

    pickupTime: {
        type: Date,
        required: true
    },

    foodLocation: {
        type: String,
        required: true,
        trim: true
    },

    foodDescription: {
        type: String,
        trim: true
    },

    donor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    status: {
        type: String,
        enum: ["Available", "Reserved", "Completed"],
        default: "Available"
    }

}, { timestamps: true });

module.exports = mongoose.model("Food", foodSchema);
