const Analytics = require("../models/Analytics");

console.log("ANALYTICS DEBUG:", {
    resolvedPath: require.resolve("../models/Analytics"),
    modelName: Analytics.modelName,
    countDocuments: typeof Analytics.countDocuments,
    distinct: typeof Analytics.distinct,
    create: typeof Analytics.create
});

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
            typeof sessionId !== "string" ||
            !sessionId.trim() ||
            sessionId.length > 100
        ) {
            return res.status(400).json({
                message: "Invalid session ID"
            });
        }

        await Analytics.create({
            event,
            sessionId,
            user: req.user ? req.user._id : null,
            details: details && typeof details === "object" && !Array.isArray(details)
                ? details
                : {},
            page: typeof page === "string"
                ? page.slice(0, 200)
                : ""
        });

        return res.status(201).json({
            success: true,
            message: "Event tracked"
        });

    } catch (error) {
        console.error("Analytics Track Error:", error);

        return res.status(500).json({
            message: "Analytics tracking failed"
        });
    }
};


// ==========================================
// Admin Analytics Overview
// ==========================================

const getAnalyticsOverview = async (req, res) => {
    try {
        const [
            totalEvents,
            totalSessions,
            productViews,
            addToCart,
            checkoutStarted,
            checkoutFailed,
            orderSuccess
        ] = await Promise.all([
            Analytics.countDocuments({}),
            Analytics.distinct("sessionId"),
            Analytics.countDocuments({ event: "product_view" }),
            Analytics.countDocuments({ event: "add_to_cart" }),
            Analytics.countDocuments({ event: "checkout_started" }),
            Analytics.countDocuments({ event: "checkout_failed" }),
            Analytics.countDocuments({ event: "order_success" })
        ]);

        return res.status(200).json({
            success: true,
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

        return res.status(500).json({
            success: false,
            message: "Unable to load analytics"
        });
    }
};

module.exports = {
    trackEvent,
    getAnalyticsOverview
};
