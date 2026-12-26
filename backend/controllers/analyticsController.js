const Analytics = requirerequire("../models/Analytics")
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

// Track customer event
const trackEvent = async (req, res) => {
    try {
        const { event, sessionId, details, page } = req.body;

        if (!allowedEvents.includes(event)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event"
            });
        }

        if (
            typeof sessionId !== "string" ||
            sessionId.length < 5 ||
            sessionId.length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid session ID"
            });
        }

        await Analytics.create({
            event,
            sessionId,
            user: req.user?._id || null,
            details:
                details && typeof details === "object"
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
            success: false,
            message: "Tracking failed"
        });
    }
};

// Admin analytics overview
const getAnalyticsOverview = async (req, res) => {
    try {
        const [
            totalEvents,
            sessions,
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

        return res.json({
            success: true,
            totalEvents,
            totalSessions: sessions.length,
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