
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

const crypto = require("crypto");

const publicKey = process.env.VAPID_PUBLIC_KEY || "";

console.log("VAPID RUNTIME CHECK:", {
    publicKeyFingerprint: crypto
        .createHash("sha256")
        .update(publicKey)
        .digest("hex")
        .slice(0, 12),

    publicKeyLength: Buffer.from(publicKey, "base64url").length,

    privateKeyLoaded: !!process.env.VAPID_PRIVATE_KEY
});

webpush.setVapidDetails(
    process.env.VAPID_SUBJECT,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
);

module.exports = webpush;
