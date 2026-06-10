const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth");

// Sync Firebase User with Local DB
router.post("/sync", authMiddleware, async (req, res) => {
    try {
        const { uid, email, name, picture } = req.user; // From Firebase Token

        if (!email) {
            return res.status(400).json({ message: "Email is required from Firebase provider" });
        }

        // Check if user exists
        let user = await req.prisma.user.findUnique({ where: { email } });

        if (!user) {
            // Create new user
            console.log(`Creating new user for ${email}`);
            user = await req.prisma.user.create({
                data: {
                    id: uid, // Use Firebase UID as local ID for consistency
                    email,
                    name: name || "Student",
                    avatar: picture,
                    isVerified: true, // Firebase handles verification mostly
                },
            });
        } else {
            // Update existing user metadata if needed
            // Optional: Update avatar or name if changed in Firebase
            // For now, we just return the user
        }

        res.json({ user });
    } catch (err) {
        console.error("Sync Error:", err);
        res.status(500).json({ message: "Failed to sync user" });
    }
});

module.exports = router;
