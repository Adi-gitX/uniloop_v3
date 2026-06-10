const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

// Get current user profile
router.get("/me", auth, async (req, res) => {
    try {
        const user = await req.prisma.user.findUnique({
            where: { id: req.user.sub },
        });
        if (!user) return res.status(404).json({ message: "User not found" });

        // Remove password hash
        const { password_hash, ...rest } = user;
        res.json(rest);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Update profile
router.put("/me", auth, async (req, res) => {
    try {
        const {
            name,
            year,
            course,
            hostel,
            interests,
            phoneNumber,
            enrollmentNumber,
            bio,
            handle,
            website,
            bannerImage,
            profileImage, // Frontend sends profileImage, we map to avatar
            roomNumber
        } = req.body;

        const updateData = {
            name,
            year,
            course,
            hostel,
            phoneNumber,
            enrollmentNumber,
            bio,
            handle,
            website,
            bannerImage,
            roomNumber,
            interests: interests ? JSON.stringify(interests) : undefined,
        };

        if (profileImage) {
            updateData.avatar = profileImage;
        }

        const updated = await req.prisma.user.update({
            where: { id: req.user.sub },
            data: updateData,
        });

        const { password_hash, ...rest } = updated;
        res.json({ ok: true, user: rest });
    } catch (err) {
        console.error("Update failed:", err);
        res.status(500).json({ message: "Update failed" });
    }
});

// Get another user's profile (public info only)
router.get("/:id", auth, async (req, res) => {
    try {
        const user = await req.prisma.user.findUnique({
            where: { id: req.params.id },
        });
        if (!user) return res.status(404).json({ message: "User not found" });

        // Filter sensitive info based on privacy settings
        const publicProfile = {
            id: user.id,
            name: user.name,
            year: user.year,
            course: user.course,
            avatar: user.avatar,
            // Only show these if allowed
            email: user.showEmail ? user.email : undefined,
            interests: user.shareInterests ? user.interests : undefined,
        };

        res.json(publicProfile);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Request Verification
router.post("/me/verify", auth, async (req, res) => {
    console.log("Received verification request for user:", req.user.sub);
    try {
        const updated = await req.prisma.user.update({
            where: { id: req.user.sub },
            data: {
                verificationStatus: "PENDING",
                // We assume images are already uploaded via PUT /me or separate upload
            },
        });
        console.log("Verification status updated for:", req.user.sub);
        res.json({ ok: true, user: updated });
    } catch (err) {
        console.error("Verification request failed:", err);
        res.status(500).json({ message: "Verification request failed", error: err.message });
    }
});

// Verify user (Admin only - ideally)
router.post("/:id/verify", auth, async (req, res) => {
    try {
        const updated = await req.prisma.user.update({
            where: { id: req.params.id },
            data: { isVerified: true },
        });
        res.json({ ok: true, user: updated });
    } catch (err) {
        res.status(500).json({ message: "Verification failed" });
    }
});

// Submit Safety Report
router.post("/me/safety-reports", auth, async (req, res) => {
    try {
        const { category, description, priority, location } = req.body;

        const report = await req.prisma.safetyReport.create({
            data: {
                reporterId: req.user.sub,
                category,
                description,
                priority: priority ? priority.toUpperCase() : "MEDIUM",
                location,
                status: "ACTIVE"
            }
        });

        console.log("Safety report created:", report.id);
        res.json({ ok: true, report });
    } catch (err) {
        console.error("Safety report creation failed:", err);
        res.status(500).json({ message: "Failed to submit report" });
    }
});

module.exports = router;
