const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

// Get all conversations for the current user
router.get("/conversations", auth, async (req, res) => {
    try {
        const conversations = await req.prisma.conversation.findMany({
            where: {
                participants: {
                    some: {
                        userId: req.user.sub,
                    },
                },
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                avatar: true,
                            },
                        },
                    },
                },
                messages: {
                    orderBy: { createdAt: "desc" },
                    take: 1,
                    include: {
                        sender: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
                _count: {
                    select: {
                        messages: true,
                    },
                },
            },
            orderBy: {
                updatedAt: "desc",
            },
        });

        // Format conversations with last message
        const formatted = conversations.map((conv) => ({
            id: conv.id,
            name: conv.name,
            isGroup: conv.isGroup,
            participants: conv.participants.map((p) => p.user),
            lastMessage: conv.messages[0] || null,
            messageCount: conv._count.messages,
            updatedAt: conv.updatedAt,
        }));

        res.json(formatted);
    } catch (err) {
        console.error("Get conversations error:", err);
        res.status(500).json({ message: "Failed to fetch conversations" });
    }
});

// Get messages for a specific conversation
router.get("/conversations/:id/messages", auth, async (req, res) => {
    const { id } = req.params;
    const { cursor, limit = 50 } = req.query;

    try {
        // Verify user is participant
        const conversation = await req.prisma.conversation.findFirst({
            where: {
                id,
                participants: {
                    some: {
                        userId: req.user.sub,
                    },
                },
            },
        });

        if (!conversation) {
            return res.status(404).json({ message: "Conversation not found" });
        }

        const messages = await req.prisma.message.findMany({
            where: { conversationId: id },
            take: parseInt(limit),
            skip: cursor ? 1 : 0,
            cursor: cursor ? { id: cursor } : undefined,
            orderBy: { createdAt: "desc" },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                    },
                },
            },
        });

        res.json(messages.reverse());
    } catch (err) {
        console.error("Get messages error:", err);
        res.status(500).json({ message: "Failed to fetch messages" });
    }
});

// Create a new conversation
router.post("/conversations", auth, async (req, res) => {
    const { userIds, name, isGroup } = req.body;

    try {
        // Include current user in participants
        const allParticipants = [...new Set([req.user.sub, ...userIds])];

        // For 1-1 chats, check if conversation already exists
        if (!isGroup && allParticipants.length === 2) {
            const existing = await req.prisma.conversation.findFirst({
                where: {
                    isGroup: false,
                    participants: {
                        every: {
                            userId: {
                                in: allParticipants,
                            },
                        },
                    },
                },
                include: {
                    participants: true,
                },
            });

            if (existing && existing.participants.length === 2) {
                return res.json(existing);
            }
        }

        const conversation = await req.prisma.conversation.create({
            data: {
                name: isGroup ? name : null,
                isGroup: !!isGroup,
                participants: {
                    create: allParticipants.map((userId) => ({
                        userId,
                    })),
                },
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                avatar: true,
                            },
                        },
                    },
                },
            },
        });

        res.json(conversation);
    } catch (err) {
        console.error("Create conversation error:", err);
        res.status(500).json({ message: "Failed to create conversation" });
    }
});

// Add user to group conversation
router.post("/conversations/:id/users", auth, async (req, res) => {
    const { id } = req.params;
    const { userId } = req.body;

    try {
        const conversation = await req.prisma.conversation.findFirst({
            where: {
                id,
                isGroup: true,
                participants: {
                    some: {
                        userId: req.user.sub,
                    },
                },
            },
        });

        if (!conversation) {
            return res.status(404).json({ message: "Group conversation not found" });
        }

        await req.prisma.userOnConversation.create({
            data: {
                userId,
                conversationId: id,
            },
        });

        res.json({ success: true });
    } catch (err) {
        console.error("Add user error:", err);
        res.status(500).json({ message: "Failed to add user to conversation" });
    }
});

// Remove user from group conversation
router.delete("/conversations/:id/users/:userId", auth, async (req, res) => {
    const { id, userId } = req.params;

    try {
        const conversation = await req.prisma.conversation.findFirst({
            where: {
                id,
                isGroup: true,
                participants: {
                    some: {
                        userId: req.user.sub,
                    },
                },
            },
        });

        if (!conversation) {
            return res.status(404).json({ message: "Group conversation not found" });
        }

        await req.prisma.userOnConversation.delete({
            where: {
                userId_conversationId: {
                    userId,
                    conversationId: id,
                },
            },
        });

        res.json({ success: true });
    } catch (err) {
        console.error("Remove user error:", err);
        res.status(500).json({ message: "Failed to remove user from conversation" });
    }
});

module.exports = router;
