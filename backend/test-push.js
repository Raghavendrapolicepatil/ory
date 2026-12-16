
require("dotenv").config();

const webpush = require("./config/webpush");
const PushSubscription = require("./models/PushSubscription");
const mongoose = require("mongoose");

async function testPush() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const subscription = await PushSubscription.findOne();

        if (!subscription) {
            console.log("No subscription found");
            return;
        }

        await webpush.sendNotification(
            {
                endpoint: subscription.endpoint,
                keys: subscription.keys
            },
            JSON.stringify({
                title: "Orymart Test",
                body: "Push notification is working!",
                url: "/admin/dashboard.html"
            })
        );

        console.log("PUSH SENT SUCCESSFULLY!");

    } catch (error) {
        console.log("STATUS:", error.statusCode);
        console.log("MESSAGE:", error.message);
        console.log("BODY:", error.body);
    } finally {
        await mongoose.disconnect();
    }
}

testPush();
