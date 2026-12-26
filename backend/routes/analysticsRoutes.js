
const express = require("express");
const router = express.Router();

const {
    trackEvent,
    getAnalyticsOverview
} = require("../controllers/analyticsController");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

// Customer event tracking
router.post("/track", trackEvent);

// Admin-only analytics
router.get("/overview", protect, admin, getAnalyticsOverview);

module.exports = router;
