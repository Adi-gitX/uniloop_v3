const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

// Get my dating profile
router.get("/profile", auth, async (req, res) => {
    try {
        const profile = await req.prisma.datingProfile.findUnique({
            where: { userId: req.user.sub },
            include: { user: { select: { name: true, avatar: true, email: true } } }
        });
        res.json(profile);
    } catch (err) {
        console.error("Get profile error:", err);
        res.status(500).json({ message: "Failed to fetch profile" });
    }
});

// Create or Update dating profile
router.post("/profile", auth, async (req, res) => {
    const { bio, gender, preference, passions, photos, birthDate } = req.body;
    try {
        const profile = await req.prisma.datingProfile.upsert({
            where: { userId: req.user.sub },
            update: { bio, gender, preference, passions: JSON.stringify(passions || []), photos: JSON.stringify(photos || []), birthDate: birthDate ? new Date(birthDate) : undefined },
            create: {
                userId: req.user.sub,
                bio,
                gender,
                preference,
                passions: JSON.stringify(passions || []),
                photos: JSON.stringify(photos || []),
                birthDate: birthDate ? new Date(birthDate) : undefined
            },
            include: { user: { select: { name: true, avatar: true, email: true } } }
        });
        res.json(profile);
    } catch (err) {
        console.error("Update profile error:", err);
        res.status(500).json({ message: "Failed to update profile" });
    }
});

// Get candidates to swipe
router.get("/candidates", auth, async (req, res) => {
    try {
        const userId = req.user.sub;

        // Get current user's profile to know preferences (optional, for now just show everyone)
        const myProfile = await req.prisma.datingProfile.findUnique({
            where: { userId }
        });

        if (!myProfile) {
            return res.status(400).json({ message: "Create a profile first" });
        }

        // Get IDs of users already swiped
        const swiped = await req.prisma.swipe.findMany({
            where: { swiperId: myProfile.id },
            select: { targetId: true }
        });
        const swipedIds = swiped.map(s => s.targetId);

        // Find candidates
        // - Has dating profile
        // - Not me
        // - Not swiped
        const candidates = await req.prisma.datingProfile.findMany({
            where: {
                id: { notIn: [...swipedIds, myProfile.id] },
                // Add gender filtering here if needed based on myProfile.preference
            },
            include: {
                user: { select: { name: true, avatar: true, year: true, course: true } }
            },
            take: 20
        });

        res.json(candidates);
    } catch (err) {
        console.error("Get candidates error:", err);
        res.status(500).json({ message: "Failed to fetch candidates" });
    }
});

// Swipe (Left or Right)
router.post("/swipe", auth, async (req, res) => {
    const { targetId, direction } = req.body; // direction: 'RIGHT' or 'LEFT'
    const userId = req.user.sub;

    try {
        const myProfile = await req.prisma.datingProfile.findUnique({ where: { userId } });
        if (!myProfile) return res.status(400).json({ message: "No profile" });

        // Record swipe
        await req.prisma.swipe.create({
            data: {
                swiperId: myProfile.id,
                targetId,
                direction
            }
        });

        let isMatch = false;

        // If swiped right, check for match
        if (direction === 'RIGHT') {
            const otherSwipe = await req.prisma.swipe.findUnique({
                where: {
                    swiperId_targetId: {
                        swiperId: targetId,
                        targetId: myProfile.id
                    }
                }
            });

            if (otherSwipe && otherSwipe.direction === 'RIGHT') {
                isMatch = true;
                // Create Match
                // Ensure consistent ordering for unique constraint if needed, but schema uses user1Id/user2Id
                // We'll just put smaller ID first or just use as is if schema allows.
                // Schema has @@unique([user1Id, user2Id]). Let's sort them.
                const [u1, u2] = [myProfile.id, targetId].sort();

                await req.prisma.match.create({
                    data: {
                        user1Id: u1,
                        user2Id: u2
                    }
                });
            }
        }

        res.json({ success: true, isMatch });
    } catch (err) {
        console.error("Swipe error:", err);
        res.status(500).json({ message: "Failed to swipe" });
    }
});

// Get Matches
router.get("/matches", auth, async (req, res) => {
    try {
        const userId = req.user.sub;
        const myProfile = await req.prisma.datingProfile.findUnique({ where: { userId } });
        if (!myProfile) return res.json([]);

        const matches = await req.prisma.match.findMany({
            where: {
                OR: [
                    { user1Id: myProfile.id },
                    { user2Id: myProfile.id }
                ]
            },
            include: {
                user1: { include: { user: { select: { name: true, avatar: true } } } },
                user2: { include: { user: { select: { name: true, avatar: true } } } }
            }
        });

        // Format matches to return the OTHER person
        const formatted = matches.map(m => {
            const isUser1 = m.user1Id === myProfile.id;
            const other = isUser1 ? m.user2 : m.user1;
            return {
                id: m.id,
                matchedAt: m.createdAt,
                profile: other
            };
        });

        res.json(formatted);
    } catch (err) {
        console.error("Get matches error:", err);
        res.status(500).json({ message: "Failed to fetch matches" });
    }
});

// Get Swipe History
router.get("/history", auth, async (req, res) => {
    try {
        const userId = req.user.sub;
        const myProfile = await req.prisma.datingProfile.findUnique({ where: { userId } });
        if (!myProfile) return res.json([]);

        const history = await req.prisma.swipe.findMany({
            where: { swiperId: myProfile.id },
            include: {
                target: {
                    include: { user: { select: { name: true, avatar: true } } }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json(history);
    } catch (err) {
        console.error("Get history error:", err);
        res.status(500).json({ message: "Failed to fetch history" });
    }
});

// Reset Swipes (For Demo/Testing)
router.post("/reset", auth, async (req, res) => {
    try {
        const userId = req.user.sub;
        const myProfile = await req.prisma.datingProfile.findUnique({ where: { userId } });
        if (!myProfile) return res.status(400).json({ message: "No profile" });

        // Delete all swipes by me
        await req.prisma.swipe.deleteMany({
            where: { swiperId: myProfile.id }
        });

        // Delete all matches involving me
        await req.prisma.match.deleteMany({
            where: {
                OR: [
                    { user1Id: myProfile.id },
                    { user2Id: myProfile.id }
                ]
            }
        });

        res.json({ success: true });
    } catch (err) {
        console.error("Reset error:", err);
        res.status(500).json({ message: "Failed to reset swipes" });
    }
});

module.exports = router;
