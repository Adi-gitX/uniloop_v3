// const fetch = require('node-fetch'); // Using built-in fetch

const BASE_URL = 'http://localhost:4000';

async function test() {
    console.log('Testing Backend...');

    // 1. Signup (to test if auth works at all)
    console.log('1. Signing up new user...');
    const signupRes = await fetch(`${BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test' + Date.now() + '@example.com', password: 'password123', name: 'Test User' }),
    });

    if (!signupRes.ok) {
        console.error('Signup failed:', await signupRes.text());
        // Try login if signup failed (maybe user exists)
        return;
    }

    const loginData = await signupRes.json();
    console.log('Signup success. Token:', loginData.accessToken.substring(0, 20) + '...');
    const token = loginData.accessToken;

    // 2. Get Profile
    console.log('2. Fetching Profile...');
    const profileRes = await fetch(`${BASE_URL}/users/me`, {
        headers: { 'Authorization': `Bearer ${token}` },
    });
    console.log('Profile:', await profileRes.json());

    // 3. Get Menu
    console.log('3. Fetching Menu...');
    const menuRes = await fetch(`${BASE_URL}/menu`, {
        headers: { 'Authorization': `Bearer ${token}` },
    });
    console.log('Menu items count:', (await menuRes.json()).length);

    // 4. Get Feed
    console.log('4. Fetching Feed...');
    const feedRes = await fetch(`${BASE_URL}/posts`, {
        headers: { 'Authorization': `Bearer ${token}` },
    });
    console.log('Feed posts count:', (await feedRes.json()).length);

    console.log('Backend verification complete.');
}

test().catch(console.error);
