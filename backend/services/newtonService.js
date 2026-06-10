const fetch = require('node-fetch'); // Ensure node-fetch is available or use global fetch in Node 18+

const BASE_URL = process.env.NEWTON_API_BASE_URL;
const COURSE_HASH = process.env.NEWTON_COURSE_HASH;
const HEADERS = {
    "accept": "application/json, text/plain, */*",
    "authorization": `Bearer ${process.env.NEWTON_BEARER_TOKEN}`,
    "client-id": process.env.NEWTON_CLIENT_ID,
    "client-secret": process.env.NEWTON_CLIENT_SECRET
};
const COURSE_HASHES = process.env.NEWTON_COURSE_HASHES;

// --- Get Detailed Attendance ---
async function getAttendance(userId) {
    try {
        // Note: In a real app, we might need to map userId to a Newton ID if they differ.
        // For now, we assume the credentials in .env allow access to the "self" performance 
        // or a specific user endpoint if available. 
        // The current .env uses "self_performance", which implies the token belongs to the user.
        // If the token is a master token, the endpoint might differ.
        // We will stick to the working endpoint from ai.js for now.

        const apiUrl = `${BASE_URL}/course/h/${COURSE_HASH}/self_performance/?metrics=lectures`;
        const response = await fetch(apiUrl, { headers: HEADERS });

        if (!response.ok) {
            throw new Error(`Newton API Error: ${response.status}`);
        }

        const data = await response.json();
        return data;
    } catch (e) {
        console.error("[NewtonService] Attendance fetch failed:", e.message);
        return null;
    }
}

// --- Get Classes for a Specific Date ---
async function getClasses(date = new Date()) {
    try {
        const targetDate = new Date(date);
        targetDate.setHours(0, 0, 0, 0);
        const startTimestamp = targetDate.getTime();

        const endDate = new Date(targetDate);
        endDate.setHours(23, 59, 59, 999);
        const endTimestamp = endDate.getTime();

        const apiUrl = `${BASE_URL}/course/h/${COURSE_HASH}/lecture_slot/all/?pagination=false&start_timestamp=${startTimestamp}&end_timestamp=${endTimestamp}&filter_course_hashes=${COURSE_HASHES}`;

        const response = await fetch(apiUrl, { headers: HEADERS });

        if (!response.ok) {
            console.warn(`[NewtonService] Classes fetch failed: ${response.status}`);
            return [];
        }

        const data = await response.json();

        const classes = (data || []).map(slot => {
            const course = slot.course || {};
            const lecture = slot.lecture || {};
            const room = slot.room || {};
            const instructor = slot.instructor_user || lecture.instructor_user || {};

            const topics = (slot.lecture_slot_topic_node_mappings || [])
                .map(mapping => mapping.topic_node?.title)
                .filter(Boolean);

            return {
                id: slot.hash,
                courseName: course.short_display_name || course.title || "Class",
                fullTitle: lecture.title || course.title,
                roomNumber: room.name || "TBA",
                startTime: slot.start_timestamp,
                endTime: slot.end_timestamp,
                timeRange: `${new Date(slot.start_timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(slot.end_timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
                instructorName: instructor.first_name && instructor.last_name
                    ? `${instructor.first_name} ${instructor.last_name}`
                    : null,
                isOffline: slot.is_offline_lecture || false,
                topics: topics.length > 0 ? topics : null,
                status: slot.status_text || null
            };
        });

        classes.sort((a, b) => a.startTime - b.startTime);
        return classes;

    } catch (e) {
        console.error("[NewtonService] Classes fetch failed:", e.message);
        return [];
    }
}

module.exports = {
    getAttendance,
    getClasses
};
