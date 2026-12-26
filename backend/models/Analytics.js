const mongoose = require("mongoose");

const analyticsSchema = new mongoose.Schema(
    {
        event: {
            type: String,
            required: true,
            index: true
        },
        sessionId: {
            type: String,
            required: true,
            index: true
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        details: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        },
        page: {
            type: String,
            default: ""
        }
    },
    { timestamps: true }
);

module.exports =
    mongoose.models.Analytics ||
    mongoose.model("Analytics", analyticsSchema);