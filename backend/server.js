
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

// Import Routes
const rescueRoutes = require("./routes/rescueRoutes");
const foodRoutes = require("./routes/foodRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.use("/api/auth", (req, res, next) => {
    console.log("AUTH REQUEST RECEIVED:", req.method, req.originalUrl);
    next();
});
// API Routes
app.use("/api/food", foodRoutes);
app.use("/api/rescue", rescueRoutes);
app.use("/api/auth", authRoutes);
console.log(
    "REGISTERED AUTH ROUTES:",
    authRoutes.stack.map(layer => ({
        path: layer.route?.path,
        methods: layer.route?.methods
    }))
);
console.log("Auth routes loaded successfully!");
console.log("Profile API: GET /api/auth/profile");

// Test Route
app.get("/", (req, res) => {
    res.send("FOODLOOP Backend is running! 🚀");
});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully! ✅");

        const PORT = process.env.PORT || 5050;

        app.listen(PORT, () => {
            console.log(`FOODLOOP server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Failed:", error.message);
    });
