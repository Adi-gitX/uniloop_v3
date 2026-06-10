const { Pinecone } = require('@pinecone-database/pinecone');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

// Initialize Pinecone (Mock Mode if no key)
let pc;
let index;
const INDEX_NAME = 'uniloop-users';

if (process.env.PINECONE_API_KEY) {
    try {
        pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
        index = pc.index(INDEX_NAME);
        console.log("[VectorService] Pinecone initialized.");
    } catch (e) {
        console.error("[VectorService] Failed to init Pinecone:", e.message);
    }
} else {
    console.log("[VectorService] Running in MOCK MODE (No PINECONE_API_KEY)");
}

// --- Generate Embedding ---
async function generateEmbedding(text) {
    try {
        const model = genAI.getGenerativeModel({ model: "embedding-001" });
        const result = await model.embedContent(text);
        return result.embedding.values;
    } catch (e) {
        console.error("[VectorService] Embedding failed:", e.message);
        return new Array(768).fill(0); // Return zero vector on failure
    }
}

// --- Helper: Create Embedding Text ---
function createEmbeddingText(user) {
    return `
        Name: ${user.name}
        Course: ${user.course}
        Year: ${user.year}
        Bio: ${user.datingProfile?.bio || ''}
        Interests: ${user.interests || ''}
        Passions: ${user.datingProfile?.passions || ''}
    `.trim();
}

// --- Upsert User ---
async function upsertUser(user) {
    if (!pc) return; // Skip in mock mode

    const textToEmbed = createEmbeddingText(user);
    const embedding = await generateEmbedding(textToEmbed);

    try {
        await index.upsert([{
            id: user.id,
            values: embedding,
            metadata: {
                name: user.name,
                course: user.course,
                year: user.year,
                interests: user.interests
            }
        }]);
    } catch (e) {
        console.error("[VectorService] Upsert failed:", e.message);
    }
}

// --- Find Similar Users ---
async function findSimilarUsers(userId, prisma) {
    // 1. Get current user details
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { datingProfile: true }
    });

    if (!user) return [];

    // 2. Generate embedding for query
    const textToEmbed = createEmbeddingText(user);

    // MOCK MODE RETURN
    if (!pc) {
        // Return random users as mock "similar" users
        const mockUsers = await prisma.user.findMany({
            where: { id: { not: userId } },
            take: 5,
            select: { id: true, name: true, course: true, interests: true }
        });
        return mockUsers.map(u => ({
            ...u,
            score: 0.8 + Math.random() * 0.15 // Fake high score
        }));
    }

    // REAL MODE
    const embedding = await generateEmbedding(textToEmbed);

    try {
        const queryResponse = await index.query({
            vector: embedding,
            topK: 5,
            includeMetadata: true,
            filter: {
                // Optional: Filter by course or year if needed
            }
        });

        return queryResponse.matches
            .filter(match => match.id !== userId)
            .map(match => ({
                id: match.id,
                name: match.metadata.name,
                course: match.metadata.course,
                interests: match.metadata.interests,
                score: match.score
            }));

    } catch (e) {
        console.error("[VectorService] Query failed:", e.message);
        return [];
    }
}

module.exports = {
    upsertUser,
    findSimilarUsers
};
