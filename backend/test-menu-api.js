require('dotenv').config();

async function testMenuApi() {
    const date = new Date().toISOString().split('T')[0];
    const apiUrl = `https://rishiverse-api.rishihood.edu.in/api/v1/mess?date=${date}`;
    const token = ""; // process.env.MESS_API_TOKEN;

    console.log(`Fetching from: ${apiUrl}`);
    console.log(`Token present: ${!!token}`);

    try {
        const response = await fetch(apiUrl, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        console.log(`Status: ${response.status}`);

        if (!response.ok) {
            const text = await response.text();
            console.error("Error body:", text);
            return;
        }

        const data = await response.json();
        console.log("Response Data Structure:", JSON.stringify(data, null, 2));

        if (Array.isArray(data)) {
            console.log("Data is an array. First item keys:", Object.keys(data[0] || {}));
        } else {
            console.log("Data is NOT an array.");
        }

    } catch (err) {
        console.error("Fetch failed:", err);
    }
}

testMenuApi();
