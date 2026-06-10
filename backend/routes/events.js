const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

// Get Events
router.get("/", auth, async (req, res) => {
    try {
        const events = await req.prisma.event.findMany({
            where: {
                startTime: {
                    gte: new Date(), // Only future events
                },
            },
            orderBy: { startTime: "asc" },
            include: {
                rsvps: {
                    where: { userId: req.user.sub },
                },
            },
        });

        const formatted = events.map(e => ({
            ...e,
            userRsvp: e.rsvps.length > 0 ? e.rsvps[0].status : null,
        }));

        res.json(formatted);
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch events" });
    }
});

// RSVP
router.post("/:id/rsvp", auth, async (req, res) => {
    const { status } = req.body; // GOING, INTERESTED, or null to remove
    const eventId = req.params.id;
    const userId = req.user.sub;

    try {
        if (!status) {
            await req.prisma.eventRSVP.deleteMany({
                where: { eventId, userId },
            });
            return res.json({ status: null });
        }

        const rsvp = await req.prisma.eventRSVP.upsert({
            where: { eventId_userId: { eventId, userId } },
            update: { status },
            create: { eventId, userId, status },
        });

        res.json({ status: rsvp.status });
    } catch (err) {
        res.status(500).json({ message: "RSVP failed" });
    }
});

module.exports = router;
