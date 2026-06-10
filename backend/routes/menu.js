const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

// Get Menu for a date (default today)
router.get("/", auth, async (req, res) => {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    const dateStr = targetDate.toISOString().split('T')[0];

    try {
        const apiUrl = `https://rishiverse-api.rishihood.edu.in/api/v1/mess?date=${dateStr}`;
        const response = await fetch(apiUrl, {
            headers: {
                "Authorization": `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6OTExLCJyb2xlIjoiU1RVREVOVCIsIlJlZiI6IjIzMDE0NSIsImlhdCI6MTc1NzUyMjg1NywiZXhwIjoxODgzNzUzMjU3fQ.uYEyson0RegG1eI5qoGSKSsAxNoqOPk6nYlT7GObG1Y`,
                "Content-Type": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(`External API error: ${response.status}`);
        }

        const externalData = await response.json();
        const rawMenu = externalData.todaysmenu || externalData.menu || [];

        // Get or create menu items with ratings from database
        const menuItemsWithRatings = await Promise.all(rawMenu.map(async (item) => {
            // Try to find existing menu item in database
            let menuItem = await req.prisma.menuItem.findFirst({
                where: {
                    name: item.menuItems,
                    date: dateStr
                }
            });

            // If doesn't exist, create it with 4.0 default rating
            if (!menuItem) {
                menuItem = await req.prisma.menuItem.create({
                    data: {
                        name: item.menuItems,
                        category: item.mealType,
                        date: dateStr,
                        rating: 4.0,
                        ratingCount: 0
                    }
                });
            }

            return {
                id: menuItem.id,
                name: menuItem.name,
                category: menuItem.category,
                rating: menuItem.rating || 4.0,
                ratingCount: menuItem.ratingCount || 0
            };
        }));

        res.json(menuItemsWithRatings);
    } catch (err) {
        console.error("Menu fetch error:", err);
        res.status(500).json({ message: "Failed to fetch menu from external source" });
    }
});

// Rate Item
router.post("/:id/rate", auth, async (req, res) => {
    const { rating } = req.body;
    const itemId = req.params.id;

    try {
        const item = await req.prisma.menuItem.findUnique({ where: { id: itemId } });
        if (!item) return res.status(404).json({ message: "Item not found" });

        const currentRating = item.rating || 0;
        const currentCount = item.ratingCount || 0;

        const newCount = currentCount + 1;
        const newRating = ((currentRating * currentCount) + rating) / newCount;

        const updated = await req.prisma.menuItem.update({
            where: { id: itemId },
            data: {
                rating: newRating,
                ratingCount: newCount,
            },
        });

        res.json(updated);
    } catch (err) {
        console.error("Rating update error:", err);
        res.status(500).json({ message: "Rating failed" });
    }
});

module.exports = router;
