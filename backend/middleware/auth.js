const admin = require("../config/firebaseAdmin");

module.exports = async function (req, res, next) {
    const header = req.headers.authorization;
    if (!header) {
        return res.status(401).json({ message: "Missing auth header" });
    }

    const token = header.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "Missing token" });
    }

    try {
        // Verify Firebase ID Token
        const decodedToken = await admin.auth().verifyIdToken(token);
        req.user = decodedToken; // { uid, email, ... }

        // Optional: Attach local DB user if needed (requires DB lookup)
        // For now, we trust the Firebase token and let routes handle DB syncing if needed.

        next();
    } catch (err) {
        console.error("Auth Error:", err.message);
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};
