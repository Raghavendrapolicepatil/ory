
const Analytics = require("../models/Analytics");

const IST = "Asia/Kolkata";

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

// Get current date in India timezone
function getISTDate() {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: IST,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const values = {};
    parts.forEach(part => {
        values[part.type] = part.value;
    });

    return `${values.year}-${values.month}-${values.day}`;
}

// Add or subtract calendar days
function addDays(dateString, amount) {
    const date = new Date(`${dateString}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + amount);
    return date.toISOString().slice(0, 10);
}

// Convert India midnight to UTC Date
function istStart(dateString) {
    return new Date(`${dateString}T00:00:00+05:30`);
}

// Get selected period range
function getDateRange(period, selectedDate) {
    const today = getISTDate();

    if (period === "yesterday") {
        const date = addDays(today, -1);

        return {
            start: istStart(date),
            end: istStart(today)
        };
    }

    if (period === "7days") {
        return {
            start: istStart(addDays(today, -6)),
            end: istStart(addDays(today, 1))
        };
    }

    if (period === "30days") {
        return {
            start: istStart(addDays(today, -29)),
            end: istStart(addDays(today, 1))
        };
    }

    if (period === "custom") {
        if (
            !selectedDate ||
            !/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)
        ) {
            throw new Error("Please select a valid date");
        }

        const date = new Date(`${selectedDate}T00:00:00Z`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== selectedDate
        ) {
            throw new Error("Invalid selected date");
        }

        return {
            start: istStart(selectedDate),
            end: istStart(addDays(selectedDate, 1))
        };
    }

    if (period === "all") {
        return {};
    }

    // Default: Today
    return {
        start: istStart(today),
        end: istStart(addDays(today, 1))
    };
}

// Build MongoDB date filter
function buildMatch(range) {
    const match = {};

    if (range.start || range.end) {
        match.createdAt = {};

        if (range.start) match.createdAt.$gte = range.start;
        if (range.end) match.createdAt.$lt = range.end;
    }

    return match;
}

// Get analytics counts for a date range
async function getStats(match) {
    const [
        totalEvents,
        sessions,
        productViews,
        addToCart,
        checkoutStarted,
        checkoutFailed,
        orderSuccess
    ] = await Promise.all([
        Analytics.countDocuments(match),
        Analytics.distinct("sessionId", match),
        Analytics.countDocuments({
            ...match,
            event: "product_view"
        }),
        Analytics.countDocuments({
            ...match,
            event: "add_to_cart"
        }),
        Analytics.countDocuments({
            ...match,
            event: "checkout_started"
        }),
        Analytics.countDocuments({
            ...match,
            event: "checkout_failed"
        }),
        Analytics.countDocuments({
            ...match,
            event: "order_success"
        })
    ]);

    return {
        totalEvents,
        totalSessions: sessions.length,
        productViews,
        addToCart,
        checkoutStarted,
        checkoutFailed,
        orderSuccess
    };
}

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
        const period = req.query.period || "today";
        const selectedDate = req.query.date;

        const allowedPeriods = [
            "today",
            "yesterday",
            "7days",
            "30days",
            "all",
            "custom"
        ];

        if (!allowedPeriods.includes(period)) {
            return res.status(400).json({
                success: false,
                message: "Invalid analytics period"
            });
        }

        const range = getDateRange(period, selectedDate);
        const match = buildMatch(range);

        const today = getISTDate();
        const yesterday = addDays(today, -1);

        const todayMatch = buildMatch({
            start: istStart(today),
            end: istStart(addDays(today, 1))
        });

        const yesterdayMatch = buildMatch({
            start: istStart(yesterday),
            end: istStart(today)
        });

        // Last 30 calendar days, including today
        const historyStart = addDays(today, -29);

        const history = await Analytics.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: istStart(historyStart),
                        $lt: istStart(addDays(today, 1))
                    }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            date: "$createdAt",
                            format: "%Y-%m-%d",
                            timezone: IST
                        }
                    },
                    totalEvents: { $sum: 1 },
                    productViews: {
                        $sum: {
                            $cond: [
                                { $eq: ["$event", "product_view"] },
                                1,
                                0
                            ]
                        }
                    },
                    addToCart: {
                        $sum: {
                            $cond: [
                                { $eq: ["$event", "add_to_cart"] },
                                1,
                                0
                            ]
                        }
                    },
                    orderSuccess: {
                        $sum: {
                            $cond: [
                                { $eq: ["$event", "order_success"] },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            { $sort: { _id: -1 } }
        ]);

        const [
            analytics,
            todayStats,
            yesterdayStats
        ] = await Promise.all([
            getStats(match),
            getStats(todayMatch),
            getStats(yesterdayMatch)
        ]);

        return res.json({
            success: true,
            timezone: IST,
            period,
            selectedDate: selectedDate || null,

            ...analytics,

            today: todayStats,
            yesterday: yesterdayStats,

            dailyHistory: history
        });

    } catch (error) {
        console.error("Analytics Overview Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to load analytics"
        });
    }
};

module.exports = {
    trackEvent,
    getAnalyticsOverview
};
