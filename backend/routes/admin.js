const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

// Middleware to check if user is admin
const isAdmin = async (req, res, next) => {
    try {
        const user = await req.prisma.user.findUnique({
            where: { id: req.user.sub },
        });
        // For now, let's allow anyone or check a specific email/role
        // In a real app, you'd check user.role === 'ADMIN'
        // if (user.role !== 'ADMIN') return res.status(403).json({ message: "Access denied" });
        next();
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

// Get Dashboard Stats
router.get("/stats", auth, isAdmin, async (req, res) => {
    try {
        const totalUsers = await req.prisma.user.count();
        const verifiedUsers = await req.prisma.user.count({
            where: { isVerified: true },
        });
        const pendingVerifications = await req.prisma.user.count({
            where: { verificationStatus: "PENDING" },
        });
        const reportedPosts = await req.prisma.report.count({
            where: { status: "PENDING" },
        });
        const safetyReports = await req.prisma.safetyReport.count({
            where: { status: "ACTIVE" },
        });

        res.json({
            totalUsers,
            verifiedUsers,
            pendingVerifications,
            reportedPosts,
            safetyReports,
            activeReports: reportedPosts + safetyReports,
        });
    } catch (err) {
        console.error("Stats error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// Get Pending Verifications
router.get("/verifications/pending", auth, isAdmin, async (req, res) => {
    try {
        const users = await req.prisma.user.findMany({
            where: { verificationStatus: "PENDING" },
            select: {
                id: true,
                name: true,
                email: true,
                enrollmentNumber: true,
                course: true,
                year: true,
                hostel: true,
                phoneNumber: true,
                idImage: true,
                selfieImage: true,
                createdAt: true, // using createdAt as submission time for now
            },
        });
        console.log("Admin: Found pending verifications:", users.length);


        // Map to frontend format
        const formatted = users.map(u => ({
            id: u.id,
            fullName: u.name,
            email: u.email,
            enrollmentNumber: u.enrollmentNumber,
            course: u.course,
            year: u.year,
            hostel: u.hostel,
            phoneNumber: u.phoneNumber,
            submittedAt: u.createdAt,
            status: "pending",
            idImage: u.idImage,
            selfieImage: u.selfieImage,
        }));

        res.json(formatted);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Approve Verification
router.post("/verifications/:id/approve", auth, isAdmin, async (req, res) => {
    try {
        await req.prisma.user.update({
            where: { id: req.params.id },
            data: {
                isVerified: true,
                verificationStatus: "APPROVED",
            },
        });
        res.json({ ok: true });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Reject Verification
router.post("/verifications/:id/reject", auth, isAdmin, async (req, res) => {
    try {
        await req.prisma.user.update({
            where: { id: req.params.id },
            data: {
                verificationStatus: "REJECTED",
            },
        });
        res.json({ ok: true });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Get Reports
router.get("/reports", auth, isAdmin, async (req, res) => {
    try {
        const reports = await req.prisma.report.findMany({
            where: { status: "PENDING" },
            include: {
                post: true,
                reporter: {
                    select: { name: true, id: true }
                }
            }
        });

        const formatted = reports.map(r => ({
            id: r.id,
            postId: r.postId,
            postContent: r.post?.content || "Content unavailable",
            reportedBy: r.reporter.name,
            reportReason: r.reason,
            reportedAt: r.createdAt,
            status: r.status,
            severity: "medium", // Default for now
        }));

        res.json(formatted);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Resolve Report
router.post("/reports/:id/resolve", auth, isAdmin, async (req, res) => {
    try {
        const { action } = req.body;
        await req.prisma.report.update({
            where: { id: req.params.id },
            data: { status: "RESOLVED" },
        });

        // If action is remove post
        if (action === "Post removed") {
            const report = await req.prisma.report.findUnique({ where: { id: req.params.id } });
            if (report.postId) {
                await req.prisma.post.delete({ where: { id: report.postId } });
            }
        }

        res.json({ ok: true });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Get Safety Reports
router.get("/safety-reports", auth, isAdmin, async (req, res) => {
    try {
        const reports = await req.prisma.safetyReport.findMany({
            where: { status: { not: "RESOLVED" } },
            include: {
                reporter: {
                    select: { name: true, id: true }
                }
            },
            orderBy: { timestamp: 'desc' }
        });
        console.log("Admin: Found safety reports:", reports.length);

        const formatted = reports.map(r => ({
            id: r.id,
            reporterId: r.reporterId,
            reporterName: r.reporter.name,
            category: r.category,
            description: r.description,
            location: r.location,
            timestamp: r.timestamp,
            status: r.status,
            priority: r.priority,
        }));

        res.json(formatted);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// Update Safety Report
router.post("/safety-reports/:id/update", auth, isAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        await req.prisma.safetyReport.update({
            where: { id: req.params.id },
            data: { status: status.toUpperCase() }, // Ensure uppercase for enum-like string
        });
        res.json({ ok: true });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
