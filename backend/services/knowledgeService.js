const fs = require('fs').promises;
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { fetchMenu } = require('./messService');

const prisma = new PrismaClient();
const DATA_DIR = path.join(__dirname, '../data');
const OUTPUT_FILE = path.join(DATA_DIR, 'world_state.json');

async function buildWorldState() {
    try {
        console.log("[KnowledgeService] Building world state...");

        // Helper to format date as YYYY-MM-DD in local time
        const formatDate = (d) => {
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        const now = new Date();
        const todayStr = formatDate(now);

        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = formatDate(tomorrow);

        // 1. Fetch Menu (Today & Tomorrow)
        // Broaden scope slightly to handle timezone edges
        // const yesterday = new Date(today); // This line is no longer needed
        // yesterday.setDate(yesterday.getDate() - 1); // This line is no longer needed
        // const yesterdayStr = yesterday.toISOString().split('T')[0]; // This line is no longer needed

        console.log(`[KnowledgeService] Fetching menu for: ${todayStr}, ${tomorrowStr}`);

        // Fetch from external API directly
        const [todayMenu, tomorrowMenu] = await Promise.all([
            fetchMenu(todayStr),
            fetchMenu(tomorrowStr)
        ]);

        const menu = [...todayMenu, ...tomorrowMenu];

        // 2. Fetch Events (Next 7 Days)
        const nextWeek = new Date(now); // Changed from 'today' to 'now'
        nextWeek.setDate(nextWeek.getDate() + 7);

        const events = await prisma.event.findMany({
            where: {
                startTime: {
                    gte: now,
                    lte: nextWeek
                }
            },
            orderBy: { startTime: 'asc' },
            take: 10
        });

        // 3. Fetch Groups (Active)
        const groups = await prisma.group.findMany({
            take: 10,
            orderBy: { createdAt: 'desc' } // Or some activity metric if available
        });

        // 4. Fetch Community Posts (Recent & Trending)
        const recentPosts = await prisma.post.findMany({
            take: 20,
            orderBy: { createdAt: 'desc' },
            include: {
                author: { select: { name: true } },
                _count: { select: { likes: true, comments: true } }
            }
        });

        // Simple trending logic: most likes in recent batch
        const trendingPosts = [...recentPosts]
            .sort((a, b) => b._count.likes - a._count.likes)
            .slice(0, 5);

        // 5. Fetch Public Users (For Friend Matching Context)
        // We fetch a summary of users who have public profiles and interests
        const publicUsers = await prisma.user.findMany({
            where: {
                profilePublic: true,
                interests: { not: null }
            },
            select: {
                id: true,
                name: true,
                course: true,
                year: true,
                interests: true
            },
            take: 50 // Limit to avoid massive file size, maybe random or active users in future
        });

        const worldState = {
            generatedAt: new Date().toISOString(),
            menu,
            events,
            groups,
            posts: {
                recent: recentPosts.map(p => ({
                    id: p.id,
                    content: p.content,
                    author: p.author.name,
                    likes: p._count.likes,
                    createdAt: p.createdAt
                })),
                trending: trendingPosts.map(p => ({
                    id: p.id,
                    content: p.content,
                    author: p.author.name,
                    likes: p._count.likes
                }))
            },
            users: publicUsers
        };

        // Ensure directory exists
        await fs.mkdir(DATA_DIR, { recursive: true });

        // Write to file
        await fs.writeFile(OUTPUT_FILE, JSON.stringify(worldState, null, 2));

        console.log(`[KnowledgeService] World state updated at ${worldState.generatedAt}`);
        return worldState;

    } catch (error) {
        console.error("[KnowledgeService] Failed to build world state:", error);
        throw error;
    }
}

module.exports = {
    buildWorldState
};
