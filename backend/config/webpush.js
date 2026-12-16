
const webpush = require("web-push");

console.log("VAPID CHECK:", {
    subject: process.env.VAPID_SUBJECT,
    publicKeyLoaded: !!process.env.VAPID_PUBLIC_KEY,
    privateKeyLoaded: !!process.env.VAPID_PRIVATE_KEY,
    publicKeyLength: Buffer.from(
        process.env.VAPID_PUBLIC_KEY || "",
        "base64url"
    ).length
});

webpush.setVapidDetails(
    process.env.VAPID_SUBJECT,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
);

module.exports = webpush;
