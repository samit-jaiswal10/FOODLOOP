
const express = require("express");
const Rescue = require("../models/Rescue");
const Food = require("../models/Food");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// =================================
// 1. CREATE RESCUE REQUEST
// =================================

router.post("/request/:foodId", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "receiver") {
            return res.status(403).json({
                message: "Only receivers can request food."
            });
        }

        const food = await Food.findById(req.params.foodId);

        if (!food) {
            return res.status(404).json({
                message: "Food donation not found."
            });
        }

        if (food.status !== "Available") {
            return res.status(400).json({
                message: "This food is no longer available."
            });
        }

        if (food.donor.toString() === req.user.id) {
            return res.status(400).json({
                message: "You cannot request your own food donation."
            });
        }

        const existingRequest = await Rescue.findOne({
            food: food._id,
            receiver: req.user.id,
            status: { $in: ["Pending", "Approved"] }
        });

        if (existingRequest) {
            return res.status(400).json({
                message: "You already have an active request for this food."
            });
        }

        const rescueRequest = new Rescue({
            food: food._id,
            receiver: req.user.id,
            donor: food.donor,
            requestMessage: req.body?.requestMessage || ""
        });

        await rescueRequest.save();

        res.status(201).json({
            message: "Rescue request sent successfully!",
            request: rescueRequest
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to send rescue request.",
            error: error.message
        });
    }
});

// =================================
// 2. GET RESCUE REQUESTS FOR DONOR
// =================================

router.get("/donor", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "donor") {
            return res.status(403).json({
                message: "Only donors can view these requests."
            });
        }

        const requests = await Rescue.find({
            donor: req.user.id
        })
        .populate("food", "foodName foodCategory foodQuantity foodLocation")
        .populate("receiver", "name email")
        .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Rescue requests fetched successfully!",
            totalRequests: requests.length,
            requests
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch rescue requests.",
            error: error.message
        });
    }
});

// =================================
// 3. APPROVE / REJECT / COMPLETE
// =================================

router.put("/update-status/:requestId", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "donor") {
            return res.status(403).json({
                message: "Only donors can update rescue requests."
            });
        }

        const { status } = req.body;

        if (!["Approved", "Rejected", "Completed"].includes(status)) {
            return res.status(400).json({
                message: "Invalid status."
            });
        }

        const request = await Rescue.findById(req.params.requestId);

        if (!request) {
            return res.status(404).json({
                message: "Rescue request not found."
            });
        }

        if (request.donor.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You cannot update this request."
            });
        }

        // APPROVE REQUEST
        if (status === "Approved") {

            if (request.status !== "Pending") {
                return res.status(400).json({
                    message: "Only pending requests can be approved."
                });
            }

            const reservedFood = await Food.findOneAndUpdate(
                {
                    _id: request.food,
                    donor: req.user.id,
                    status: "Available"
                },
                {
                    $set: { status: "Reserved" }
                },
                { new: true }
            );

            if (!reservedFood) {
                return res.status(409).json({
                    message: "This food is no longer available."
                });
            }

            request.status = "Approved";
            await request.save();

            await Rescue.updateMany(
                {
                    _id: { $ne: request._id },
                    food: request.food,
                    status: "Pending"
                },
                {
                    $set: { status: "Rejected" }
                }
            );
        }

        // REJECT REQUEST
        else if (status === "Rejected") {

            if (request.status !== "Pending") {
                return res.status(400).json({
                    message: "Only pending requests can be rejected."
                });
            }

            request.status = "Rejected";
            await request.save();
        }

        // MARK REQUEST AS COMPLETED
        else if (status === "Completed") {

            if (request.status !== "Approved") {
                return res.status(400).json({
                    message: "Only approved requests can be completed."
                });
            }

            const completedFood = await Food.findOneAndUpdate(
                {
                    _id: request.food,
                    donor: req.user.id,
                    status: "Reserved"
                },
                {
                    $set: { status: "Completed" }
                },
                { new: true }
            );

            if (!completedFood) {
                return res.status(409).json({
                    message: "Food must be reserved before completion."
                });
            }

            request.status = "Completed";
            await request.save();
        }

        res.status(200).json({
            message: `Rescue request ${status.toLowerCase()} successfully!`,
            request
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update rescue request.",
            error: error.message
        });
    }
});
// =================================
// 4. GET RESCUE REQUESTS FOR RECEIVER
// =================================

router.get("/receiver", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "receiver") {
            return res.status(403).json({
                message: "Only receivers can view their requests."
            });
        }

        const requests = await Rescue.find({
            receiver: req.user.id
        })
        .populate("food", "foodName foodCategory foodQuantity foodLocation pickupTime")
        .populate("donor", "name email")
        .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Your rescue requests fetched successfully!",
            totalRequests: requests.length,
            requests
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch your rescue requests.",
            error: error.message
        });
    }
});
module.exports = router;
