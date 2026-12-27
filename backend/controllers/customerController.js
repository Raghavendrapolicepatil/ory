const User = require("../models/user");
const Order = require("../models/order");

// ==========================================
// Get All Customers - Admin
// ==========================================

const getCustomers = async (req, res) => {

    try {

        // 1. Get registered customers
        const users = await User.find({
            role: "user"
        })
        .select("name phone phoneVerified createdAt")
        .sort({ createdAt: -1 })
        .lean();

        // 2. Get order statistics per customer
        const orderStats = await Order.aggregate([

            {
                $match: {
                    status: { $ne: "Cancelled" }
                }
            },

            {
                $sort: {
                    createdAt: 1
                }
            },

            {
                $group: {

                    _id: "$user",

                    totalOrders: {
                        $sum: 1
                    },

                    totalSpent: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Delivered"] },
                                { $ifNull: ["$totalAmount", 0] },
                                0
                            ]
                        }
                    },

                    lastOrderDate: {
                        $last: "$createdAt"
                    },

                    lastAddress: {
                        $last: "$address"
                    }

                }
            }

        ]);

        // 3. Create lookup map
        const statsMap = new Map();

        orderStats.forEach(order => {

            statsMap.set(
                order._id.toString(),
                order
            );

        });

        // 4. Connect users with orders
        const customers = users.map(user => {

            const stats = statsMap.get(
                user._id.toString()
            );

            return {

                _id: user._id,

                name: user.name || "Customer",

                phone: user.phone,

                phoneVerified: user.phoneVerified,

                joinedAt: user.createdAt,

                totalOrders: stats
                    ? stats.totalOrders
                    : 0,

                totalSpent: stats
                    ? stats.totalSpent
                    : 0,

                lastOrderDate: stats
                    ? stats.lastOrderDate
                    : null,

                address: stats
                    ? stats.lastAddress
                    : ""

            };

        });

        // 5. Dashboard statistics
        const totalUsers = users.length;

        const orderedCustomers = customers.filter(
            customer => customer.totalOrders > 0
        ).length;

        const totalOrders = customers.reduce(
            (sum, customer) =>
                sum + customer.totalOrders,
            0
        );

        const repeatCustomers = customers.filter(
            customer => customer.totalOrders >= 2
        ).length;

        // 6. Response
        res.json({

            success: true,

            stats: {

                totalUsers,

                orderedCustomers,

                totalOrders,

                repeatCustomers

            },

            customers

        });

    } catch (error) {

        console.error(
            "Customer API Error:",
            error
        );

        res.status(500).json({

            success: false,

            message: "Failed to load customers."

        });

    }

};

module.exports = {
    getCustomers
};