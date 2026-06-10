const admin = require("firebase-admin");

if (!process.env.FIREBASE_PRIVATE_KEY) {
    console.warn("⚠️  FIREBASE_PRIVATE_KEY is missing. Firebase Admin not initialized.");
} else {
    try {
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.FIREBASE_PROJECT_ID,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                // Handle newlines in private key if they are escaped
                privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
            }),
        });
        console.log("✅ Firebase Admin Initialized");
    } catch (error) {
        console.error("❌ Firebase Admin Initialization Failed:", error);
    }
}

module.exports = admin;
