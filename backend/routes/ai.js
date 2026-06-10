const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs').promises;
const path = require('path');

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const WORLD_STATE_FILE = path.join(__dirname, '../data/world_state.json');
const { findSimilarUsers } = require("../services/vectorService");
const { getAttendance, getClasses } = require("../services/newtonService");

// --- Helper: Attendance Calculator (Enhanced) ---
function formatAttendanceRisk(data) {
    if (!data || !data.total_lectures) return null;

    const total = data.total_lectures;
    const attended = data.total_lectures_attended;
    const currentPct = (attended / total) * 100;

    // Projection: What if I miss the next class?
    const ifMissNext = (attended / (total + 1)) * 100;

    // Projection: How many can I bunk to stay above 75%?
    let safeToBunk75 = Math.floor((attended / 0.75) - total);
    if (safeToBunk75 < 0) safeToBunk75 = 0;

    return {
        total,
        attended,
        currentPct: currentPct.toFixed(1) + "%",
        ifMissNext: ifMissNext.toFixed(1) + "%",
        safeToBunk75,
        status: currentPct >= 75 ? "Safe" : "Danger",
        raw: { currentPct, ifMissNext } // Keep raw numbers for AI reasoning
    };
}

// --- Helper: Friend Matcher (Jaccard Similarity) ---
function findMatchingUsers(currentUser, allUsers) {
    if (!currentUser || !currentUser.interests) return [];

    let myInterests = [];
    try {
        myInterests = JSON.parse(currentUser.interests);
    } catch (e) { return []; }

    if (!Array.isArray(myInterests) || myInterests.length === 0) return [];

    const matches = allUsers
        .filter(u => u.id !== currentUser.id && u.interests) // Exclude self and users without interests
        .map(u => {
            let theirInterests = [];
            try { theirInterests = JSON.parse(u.interests); } catch (e) { return null; }

            // Jaccard Index
            const intersection = myInterests.filter(x => theirInterests.includes(x));
            const union = [...new Set([...myInterests, ...theirInterests])];
            const score = intersection.length / union.length;

            return {
                name: u.name,
                course: u.course,
                year: u.year,
                sharedInterests: intersection,
                score: score
            };
        })
        .filter(u => u && u.score > 0) // Only return users with some overlap
        .sort((a, b) => b.score - a.score) // Sort by match score
        .slice(0, 5); // Top 5

    return matches;
}

// --- Main Context Gatherer ---
async function getContextData(prisma, userId) {
    // 1. Fetch User Specific Data (Real-Time Attendance, Classes & Profile)
    let attendance = null;
    let classes = [];
    try {
        const attendanceRaw = await getAttendance(userId);
        attendance = formatAttendanceRisk(attendanceRaw);

        // Fetch classes for Today and Tomorrow
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const [todayClasses, tomorrowClasses] = await Promise.all([
            getClasses(today),
            getClasses(tomorrow)
        ]);

        classes = {
            today: todayClasses,
            tomorrow: tomorrowClasses
        };
    } catch (e) {
        console.error("AI Context: Failed to fetch real-time data", e.message);
    }

    const currentUser = await prisma.user.findUnique({ where: { id: userId } });

    // 2. Load World State (Global Data)
    let worldState = { menu: [], events: [], groups: [], posts: { recent: [] }, users: [] };
    try {
        const data = await fs.readFile(WORLD_STATE_FILE, 'utf8');
        worldState = JSON.parse(data);
    } catch (e) {
        console.error("AI Context: Failed to load world state", e.message);
    }

    // 3. Process Friend Matches using Vector Search (Semantic)
    let friendMatches = [];
    try {
        // Use Vector Service for semantic matching
        friendMatches = await findSimilarUsers(userId, prisma);
    } catch (e) {
        console.error("AI Context: Failed to find similar users", e.message);
    }

    return {
        menu: worldState.menu,
        events: worldState.events,
        groups: worldState.groups,
        posts: worldState.posts.recent,
        attendance,
        classes, // Real-time classes
        friendMatches
    };
}

router.post("/chat", auth, async (req, res) => {
    const { message } = req.body;

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        // Fetch context to feed to the AI
        const context = await getContextData(req.prisma, req.user.sub);

        const { SAGE_SYSTEM_PROMPT } = require('../config/sagePrompts');

        const prompt = `${SAGE_SYSTEM_PROMPT}

- **Date**: ${new Date().toDateString()}
- **User's Attendance**: ${JSON.stringify(context.attendance)}
- **Classes (Today & Tomorrow)**: ${JSON.stringify(context.classes)}
- **Mess Menu (Today & Tomorrow)**: ${JSON.stringify(context.menu)}
- **Friend Matches**: ${JSON.stringify(context.friendMatches)}
- **Upcoming Events**: ${JSON.stringify(context.events)}
- **Recent Posts**: ${JSON.stringify(context.posts)}

### **USER QUERY**
"${message}"
        `;
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        let finalResponse;
        try {
            const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
            finalResponse = JSON.parse(cleaned);
        } catch (e) {
            finalResponse = { text: text };
        }

        res.json(finalResponse);

    } catch (err) {
        console.error("AI Error:", err);
        res.status(500).json({
            text: "My brain is buffering. Give me a sec and try again! 🤖",
            error: err.message
        });
    }
});

module.exports = router;
