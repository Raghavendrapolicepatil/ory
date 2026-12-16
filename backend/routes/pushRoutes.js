
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const PushSubscription = require("../models/PushSubscription");

router.use(protect);
router.use(admin);

// Save admin device subscription
router.post("/subscribe", async (req, res) => {
    try {
        const subscription = req.body;

        if (
            !subscription ||
            !subscription.endpoint ||
            !subscription.keys ||
            !subscription.keys.p256dh ||
            !subscription.keys.auth
        ) {
            return res.status(400).json({
                message: "Invalid push subscription"
            });
        }

        await PushSubscription.findOneAndUpdate(
            { endpoint: subscription.endpoint },
            {
                endpoint: subscription.endpoint,
                keys: subscription.keys
            },
            { upsert: true, new: true, runValidators: true }
        );

        res.status(201).json({
            message: "Notification device registered successfully"
        });

    } catch (error) {
        console.error("Push subscription error:", error);

        res.status(500).json({
            message: "Failed to register notification device"
        });
    }
});

module.exports = router;
