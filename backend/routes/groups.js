const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

// Get Groups
router.get("/", auth, async (req, res) => {
    try {
        const groups = await req.prisma.group.findMany({
            include: {
                _count: {
                    select: { members: true },
                },
                members: {
                    where: { userId: req.user.sub },
                    select: { role: true },
                },
            },
        });

        const formatted = groups.map(g => ({
            ...g,
            memberCount: g._count.members,
            isMember: g.members.length > 0,
        }));

        res.json(formatted);
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch groups" });
    }
});

// Join Group
router.post("/:id/join", auth, async (req, res) => {
    const groupId = req.params.id;
    const userId = req.user.sub;

    try {
        await req.prisma.groupMember.create({
            data: { groupId, userId },
        });
        res.json({ joined: true });
    } catch (err) {
        // Likely already joined (unique constraint)
        res.status(400).json({ message: "Already a member or failed to join" });
    }
});

module.exports = router;
