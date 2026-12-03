
const express = require("express");
const Food = require("../models/Food");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Create Food Donation
router.post("/add", authMiddleware, async (req, res) => {
    try {
        console.log("FOOD API BODY:", req.body);

        if (!req.body) {
            return res.status(400).json({
                message: "Request body is missing."
            });
        }

        if (req.user.role !== "donor") {
            return res.status(403).json({
                message: "Only donors can add food donations."
            });
        }

        const {
            foodName,
            foodCategory,
            foodQuantity,
            pickupTime,
            foodLocation,
            foodDescription
        } = req.body;

        const newFood = new Food({
            foodName,
            foodCategory,
            foodQuantity,
            pickupTime,
            foodLocation,
            foodDescription,
            donor: req.user.id
        });

        await newFood.save();

        res.status(201).json({
            message: "Food donation added successfully!",
            food: newFood
        });

    } catch (error) {
        console.log("FOOD DONATION ERROR:", error);

        res.status(500).json({
            message: "Failed to add food donation.",
            error: error.message
        });
    }
});


// Get All Available Food Donations
router.get("/all", async (req, res) => {
    try {
        const foods = await Food.find({
            status: "Available"
        })
        .populate("donor", "name email")
        .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Food donations fetched successfully!",
            totalFoods: foods.length,
            foods: foods
        });

    } catch (error) {
        console.log("GET FOOD ERROR:", error);

        res.status(500).json({
            message: "Failed to fetch food donations.",
            error: error.message
        });
    }
});
// Get Donor's Own Food Listings
router.get("/my-listings", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "donor") {
            return res.status(403).json({
                message: "Only donors can view their food listings."
            });
        }

        const foods = await Food.find({
            donor: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            message: "Your food listings fetched successfully!",
            totalFoods: foods.length,
            foods: foods
        });

    } catch (error) {
        console.log("MY LISTINGS ERROR:", error);

        res.status(500).json({
            message: "Failed to fetch your food listings.",
            error: error.message
        });
    }
});

// Update Food Donation Status
router.patch("/:foodId/status", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "donor") {
            return res.status(403).json({
                message: "Only donors can update food status."
            });
        }

        const { status } = req.body;

        if (!["Available", "Completed"].includes(status)) {
            return res.status(400).json({
                message: "Invalid status. Use Available or Completed."
            });
        }

        const food = await Food.findOneAndUpdate(
            {
                _id: req.params.foodId,
                donor: req.user.id
            },
            { status: status },
            { new: true, runValidators: true }
        );

        if (!food) {
            return res.status(404).json({
                message: "Food listing not found."
            });
        }

        res.status(200).json({
            message: "Food status updated successfully!",
            food: food
        });

    } catch (error) {
        console.log("UPDATE FOOD STATUS ERROR:", error);

        res.status(500).json({
            message: "Failed to update food status.",
            error: error.message
        });
    }
});

module.exports = router;

