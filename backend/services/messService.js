const fetch = require('node-fetch');

// Token from environment variables
const MESS_API_TOKEN = process.env.MESS_API_TOKEN;

async function fetchMenu(dateStr) {
    try {
        const apiUrl = `https://rishiverse-api.rishihood.edu.in/api/v1/mess?date=${dateStr}`;
        const response = await fetch(apiUrl, {
            headers: {
                "Authorization": `Bearer ${MESS_API_TOKEN}`,
                "Content-Type": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(`External API error: ${response.status}`);
        }

        const externalData = await response.json();
        const rawMenu = externalData.todaysmenu || externalData.menu || [];

        // Map to our format
        return rawMenu.map(item => ({
            name: item.menuItems,
            category: item.mealType,
            date: dateStr,
            rating: 4.0 // Default
        }));

    } catch (e) {
        console.error("[MessService] Menu fetch failed:", e.message);
        return [];
    }
}

module.exports = {
    fetchMenu
};
