require("dotenv").config();

const mongoose = require("mongoose");
const PushSubscription = require("./models/PushSubscription");

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const subscriptions = await PushSubscription.find();

        console.log("Total subscriptions:", subscriptions.length);

        subscriptions.forEach((sub, index) => {
            console.log({
                device: index + 1,
                endpoint: sub.endpoint.slice(0, 80) + "..."
            });
        });

    } catch (error) {
        console.log(error);
    } finally {
        await mongoose.disconnect();
    }
}

check();