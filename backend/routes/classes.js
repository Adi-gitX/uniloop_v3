const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();

    targetDate.setHours(0, 0, 0, 0);
    const startTimestamp = targetDate.getTime();

    const endDate = new Date(targetDate);
    endDate.setHours(23, 59, 59, 999);
    const endTimestamp = endDate.getTime();

    try {
        const courseHashes = process.env.NEWTON_COURSE_HASHES;
        const courseHash = process.env.NEWTON_COURSE_HASH;

        const apiUrl = `${process.env.NEWTON_API_BASE_URL}/course/h/${courseHash}/lecture_slot/all/?pagination=false&start_timestamp=${startTimestamp}&end_timestamp=${endTimestamp}&filter_course_hashes=${courseHashes}`;

        const response = await fetch(apiUrl, {
            headers: {
                "accept": "application/json, text/plain, */*",
                "authorization": `Bearer ${process.env.NEWTON_BEARER_TOKEN}`,
                "client-id": process.env.NEWTON_CLIENT_ID,
                "client-secret": process.env.NEWTON_CLIENT_SECRET
            }
        });

        if (!response.ok) {
            throw new Error(`Newton API error: ${response.status}`);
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
                instructorName: instructor.first_name && instructor.last_name
                    ? `${instructor.first_name} ${instructor.last_name}`
                    : null,
                isOffline: slot.is_offline_lecture || false,
                topics: topics.length > 0 ? topics : null,
                status: slot.status_text || null
            };
        });

        classes.sort((a, b) => a.startTime - b.startTime);

        console.log(`[Classes API] Returning ${classes.length} classes for ${targetDate.toISOString().split('T')[0]}`);
        if (classes.length > 0) {
            console.log(`[Classes API] First class: ${classes[0].courseName} at ${classes[0].roomNumber}`);
        }

        res.json(classes);
    } catch (err) {
        console.error("Classes fetch error:", err);
        res.status(500).json({ message: "Failed to fetch classes from Newton School API" });
    }
});

module.exports = router;
