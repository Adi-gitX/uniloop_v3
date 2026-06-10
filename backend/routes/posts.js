const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

// Get Feed
router.get("/", auth, async (req, res) => {
    const { limit = 20, cursor } = req.query;

    try {
        const posts = await req.prisma.post.findMany({
            take: parseInt(limit),
            skip: cursor ? 1 : 0,
            cursor: cursor ? { id: cursor } : undefined,
            orderBy: { createdAt: "desc" },
            include: {
                author: {
                    select: { id: true, name: true, avatar: true },
                },
                _count: {
                    select: { likes: true, comments: true },
                },
                likes: {
                    where: { userId: req.user.sub },
                    select: { userId: true },
                },
            },
        });

        const formatted = posts.map(p => ({
            ...p,
            isLiked: p.likes.length > 0,
            author: p.isAnonymous ? { name: "Anonymous", avatar: null } : p.author,
        }));

        res.json(formatted);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch feed" });
    }
});

// Create Post
router.post("/", auth, async (req, res) => {
    const { content, isAnonymous, tags } = req.body;

    try {
        const post = await req.prisma.post.create({
            data: {
                content,
                isAnonymous: !!isAnonymous,
                tags,
                authorId: req.user.sub,
            },
            include: {
                author: { select: { id: true, name: true, avatar: true } },
            },
        });

        res.json(post);
    } catch (err) {
        res.status(500).json({ message: "Failed to create post" });
    }
});

// Like Post
router.post("/:id/like", auth, async (req, res) => {
    const postId = req.params.id;
    const userId = req.user.sub;

    try {
        // Toggle like
        const existing = await req.prisma.like.findUnique({
            where: { postId_userId: { postId, userId } },
        });

        if (existing) {
            await req.prisma.like.delete({
                where: { postId_userId: { postId, userId } },
            });
            res.json({ liked: false });
        } else {
            await req.prisma.like.create({
                data: { postId, userId },
            });
            res.json({ liked: true });
        }
    } catch (err) {
        res.status(500).json({ message: "Action failed" });
    }
});

module.exports = router;
