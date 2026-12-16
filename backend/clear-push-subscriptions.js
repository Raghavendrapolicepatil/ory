require("dotenv").config();

const mongoose = require("mongoose");
const PushSubscription = require("./models/PushSubscription");

async function clearSubscriptions() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const result = await PushSubscription.deleteMany({});

        console.log("Deleted subscriptions:", result.deletedCount);

    } catch (error) {
        console.error(error);
    } finally {
        await mongoose.disconnect();
    }
}

clearSubscriptions();