const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { findSimilarUsers } = require("../services/vectorService");
const { getAttendance, getClasses } = require("../services/newtonService");

// --- GET /sage/similar-users/:id ---
router.get("/similar-users/:id", auth, async (req, res) => {
    try {
        const userId = req.params.id;
        // Ensure user can only query for themselves or admin (optional check)
        if (userId !== req.user.sub) {
            // For demo simplicity, we allow it, or restrict:
            // return res.status(403).json({ error: "Unauthorized" });
        }

        const matches = await findSimilarUsers(userId, req.prisma);
        res.json({ matches });
    } catch (err) {
        console.error("[SageAPI] Similar users error:", err);
        res.status(500).json({ error: "Failed to find similar users" });
    }
});

// --- GET /sage/attendance/:user_id/:course_id ---
// Note: course_id might be optional if we just want general attendance
router.get("/attendance/:user_id", auth, async (req, res) => {
    try {
        const userId = req.params.user_id;
        const data = await getAttendance(userId);

        if (!data) {
            return res.status(404).json({ error: "Attendance data not found" });
        }

        const total = data.total_lectures || 0;
        const attended = data.total_lectures_attended || 0;

        if (total === 0) {
            return res.json({
                current_pct: 0,
                projected_if_skip: 0,
                required_pct: 75,
                risk: "unknown",
                recommendation: "No class data available."
            });
        }

        const currentPct = (attended / total) * 100;
        const projectedIfSkip = (attended / (total + 1)) * 100;
        const requiredPct = 75;

        let risk = "low";
        let recommendation = "Safe to skip.";

        if (currentPct < requiredPct) {
            risk = "high";
            recommendation = "Do NOT skip. You are already below 75%.";
        } else if (projectedIfSkip < requiredPct) {
            risk = "medium";
            recommendation = "Risky. Skipping this class will drop you below 75%.";
        }

        res.json({
            current_pct: parseFloat(currentPct.toFixed(1)),
            projected_if_skip: parseFloat(projectedIfSkip.toFixed(1)),
            required_pct: requiredPct,
            risk,
            recommendation
        });

    } catch (err) {
        console.error("[SageAPI] Attendance error:", err);
        res.status(500).json({ error: "Failed to calculate attendance risk" });
    }
});

// --- GET /sage/classes/:user_id ---
router.get("/classes/:user_id", auth, async (req, res) => {
    try {
        // const userId = req.params.user_id; // Currently getClasses uses env token, but we could pass userId if needed
        const classes = await getClasses();
        res.json({ classes });
    } catch (err) {
        console.error("[SageAPI] Classes error:", err);
        res.status(500).json({ error: "Failed to fetch classes" });
    }
});

module.exports = router;
