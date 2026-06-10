const fetch = require('node-fetch'); // Assuming node-fetch is available or using global fetch in Node 18+

const BASE_URL = "http://localhost:4000";
let TOKEN = "";

async function test(name, fn) {
    try {
        console.log(`Testing ${name}...`);
        await fn();
        console.log(`✅ ${name} Passed`);
    } catch (err) {
        console.error(`❌ ${name} Failed:`, err.message);
        process.exit(1);
    }
}

async function request(path, method = "GET", body = null, token = null) {
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const options = { method, headers };
    if (body) options.body = JSON.stringify(body);

    const res = await fetch(`${BASE_URL}${path}`, options);
    const text = await res.text();

    try {
        return { ok: res.ok, status: res.status, data: JSON.parse(text) };
    } catch {
        return { ok: res.ok, status: res.status, data: text };
    }
}

async function main() {
    const timestamp = Date.now();
    const email = `testuser${timestamp}@example.com`;
    const password = "password123";

    await test("Signup", async () => {
        const res = await request("/auth/signup", "POST", {
            email,
            password,
            name: "Test User"
        });
        if (!res.ok) throw new Error(JSON.stringify(res.data));
        TOKEN = res.data.accessToken;
    });

    await test("Get Profile", async () => {
        const res = await request("/users/me", "GET", null, TOKEN);
        if (!res.ok) throw new Error(JSON.stringify(res.data));
        if (res.data.email !== email) throw new Error("Email mismatch");
    });

    await test("Get Mess Menu", async () => {
        const date = new Date().toISOString().split('T')[0];
        const res = await request(`/menu?date=${date}`, "GET", null, TOKEN);
        if (!res.ok) throw new Error(JSON.stringify(res.data));
        // Should return array
        if (!Array.isArray(res.data)) throw new Error("Menu is not an array");
    });

    await test("Get Events", async () => {
        const res = await request("/events", "GET", null, TOKEN);
        if (!res.ok) throw new Error(JSON.stringify(res.data));
        if (!Array.isArray(res.data)) throw new Error("Events is not an array");
    });

    await test("Get Posts", async () => {
        const res = await request("/posts", "GET", null, TOKEN);
        if (!res.ok) throw new Error(JSON.stringify(res.data));
        if (!Array.isArray(res.data)) throw new Error("Posts is not an array");
    });

    await test("Create Post", async () => {
        const res = await request("/posts", "POST", { content: "Hello World from Test Script" }, TOKEN);
        if (!res.ok) throw new Error(JSON.stringify(res.data));
    });

    await test("Get Groups", async () => {
        const res = await request("/groups", "GET", null, TOKEN);
        if (!res.ok) throw new Error(JSON.stringify(res.data));
        if (!Array.isArray(res.data)) throw new Error("Groups is not an array");
    });

    await test("AI Chat", async () => {
        const res = await request("/ai/chat", "POST", { message: "What is for lunch?" }, TOKEN);
        if (!res.ok) throw new Error(JSON.stringify(res.data));
        if (!res.data.text) throw new Error("AI response missing text");
        console.log("AI Response:", res.data.text);
    });

    console.log("\n🎉 All backend tests passed!");
}

main();
