const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
    try {
        const courseHash = process.env.NEWTON_COURSE_HASH;

        const apiUrl = `${process.env.NEWTON_API_BASE_URL}/course/h/${courseHash}/self_performance/?metrics=lectures`;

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

        const totalLectures = data.total_lectures || 0;
        const attendedLectures = data.total_lectures_attended || 0;
        const attendancePercentage = totalLectures > 0
            ? ((attendedLectures / totalLectures) * 100).toFixed(1)
            : 0;

        let status = "Good";
        if (attendancePercentage < 60) {
            status = "Low";
        } else if (attendancePercentage < 75) {
            status = "Warning";
        }

        const result = {
            totalLectures,
            attendedLectures,
            attendancePercentage: parseFloat(attendancePercentage),
            status
        };

        console.log(`[Attendance API] ${attendedLectures}/${totalLectures} = ${attendancePercentage}% (${status})`);

        res.json(result);
    } catch (err) {
        console.error("Attendance fetch error:", err);
        res.status(500).json({ message: "Failed to fetch attendance from Newton School API" });
    }
});

// Get lecture history with attendance status
router.get("/lectures", auth, async (req, res) => {
    try {
        const { limit = 50, offset = 0 } = req.query;
        const courseHash = process.env.NEWTON_COURSE_HASH;

        const apiUrl = `${process.env.NEWTON_API_BASE_URL}/course/h/${courseHash}/lecture/all/?limit=${limit}&offset=${offset}&filter_topic_slugs=`;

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

        const lectures = (data.results || []).map(lecture => ({
            id: lecture.hash,
            title: lecture.title,
            courseName: lecture.course?.short_display_name || lecture.course?.title || "Class",
            startTime: lecture.start_timestamp,
            attended: lecture.attended || false,
            watched: lecture.watched || false,
        }));

        console.log(`[Attendance Lectures API] Returning ${lectures.length} lectures`);

        res.json({
            count: data.count || 0,
            lectures
        });
    } catch (err) {
        console.error("Lecture history fetch error:", err);
        res.status(500).json({ message: "Failed to fetch lecture history" });
    }
});

module.exports = router;
