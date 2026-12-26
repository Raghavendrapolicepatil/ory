
const Analytics = require("../models/Analytics");

// ==========================================
// Track Customer Event
// ==========================================

const trackEvent = async (req, res) => {

    try {

        const { event, sessionId, details, page } = req.body;

        const allowedEvents = [
            "add_to_cart",
            "remove_from_cart",
            "quantity_increased",
            "quantity_decreased",
            "product_view",
            "checkout_started",
            "checkout_failed",
            "order_success"
        ];

        if (!allowedEvents.includes(event)) {
            return res.status(400).json({
                message: "Invalid analytics event"
            });
        }

        if (
            !sessionId ||
            typeof sessionId !== "string" ||
            sessionId.length > 100
        ) {
            return res.status(400).json({
                message: "Invalid session ID"
            });
        }

        const analytics = await Analytics.create({

            event,
            sessionId,

            user: req.user ? req.user._id : null,

            details:
                details && typeof details === "object"
                    ? details
                    : {},

            page:
                typeof page === "string"
                    ? page.slice(0, 200)
                    : ""

        });

        res.status(201).json({
            success: true,
            message: "Event tracked"
        });

    } catch (error) {

        console.error("Analytics Error:", error);

        res.status(500).json({
            message: "Analytics tracking failed"
        });

    }

};


// ==========================================
// Admin Analytics Overview
// ==========================================

const getAnalyticsOverview = async (req, res) => {

    try {

        const totalEvents = await Analytics.countDocuments();

        const totalSessions = await Analytics.distinct("sessionId");

        const addToCart = await Analytics.countDocuments({
            event: "add_to_cart"
        });

        const productViews = await Analytics.countDocuments({
            event: "product_view"
        });

        const checkoutStarted = await Analytics.countDocuments({
            event: "checkout_started"
        });

        const checkoutFailed = await Analytics.countDocuments({
            event: "checkout_failed"
        });

        const orderSuccess = await Analytics.countDocuments({
            event: "order_success"
        });

        res.json({

            totalEvents,
            totalSessions: totalSessions.length,
            productViews,
            addToCart,
            checkoutStarted,
            checkoutFailed,
            orderSuccess

        });

    } catch (error) {

        console.error("Analytics Overview Error:", error);

        res.status(500).json({
            message: "Unable to load analytics"
        });

    }

};

module.exports = {
    trackEvent,
    getAnalyticsOverview
};
