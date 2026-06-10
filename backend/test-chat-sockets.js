const io = require("socket.io-client");
const jwt = require("jsonwebtoken");

const API_URL = "http://localhost:4000";

async function testChatSystem() {
    console.log("🧪 Testing Chat System...\n");

    // Create test JWT tokens for two users
    const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

    const user1Token = jwt.sign(
        { sub: "test-user-1", name: "Alice" },
        JWT_SECRET,
        { expiresIn: "1h" }
    );

    const user2Token = jwt.sign(
        { sub: "test-user-2", name: "Bob" },
        JWT_SECRET,
        { expiresIn: "1h" }
    );

    // Connect User 1
    console.log("👤 Connecting User 1 (Alice)...");
    const socket1 = io(API_URL, {
        auth: { token: user1Token },
        transports: ["websocket"],
    });

    // Connect User 2
    console.log("👤 Connecting User 2 (Bob)...");
    const socket2 = io(API_URL, {
        auth: { token: user2Token },
        transports: ["websocket"],
    });

    // Test conversation ID (you'll need to create this via REST API first)
    const testConversationId = "test-conv-123";

    socket1.on("connect", () => {
        console.log("✅ User 1 connected");

        // Join conversation
        socket1.emit("join_conversation", testConversationId);
        console.log("📥 User 1 joined conversation:", testConversationId);

        // Send a message after 1 second
        setTimeout(() => {
            console.log("📤 User 1 sending message...");
            socket1.emit("send_message", {
                conversationId: testConversationId,
                text: "Hello from Alice!",
            });
        }, 1000);
    });

    socket2.on("connect", () => {
        console.log("✅ User 2 connected");

        // Join same conversation
        socket2.emit("join_conversation", testConversationId);
        console.log("📥 User 2 joined conversation:", testConversationId);
    });

    // Listen for messages on both sockets
    socket1.on("new_message", (message) => {
        console.log("📨 User 1 received message:", message.text);
    });

    socket2.on("new_message", (message) => {
        console.log("📨 User 2 received message:", message.text);

        // Reply after 1 second
        setTimeout(() => {
            console.log("📤 User 2 replying...");
            socket2.emit("send_message", {
                conversationId: testConversationId,
                text: "Hi Alice! This is Bob.",
            });

            // Disconnect after reply
            setTimeout(() => {
                console.log("\n✅ Test completed!");
                socket1.disconnect();
                socket2.disconnect();
                process.exit(0);
            }, 1000);
        }, 1000);
    });

    socket1.on("error", (err) => {
        console.error("❌ User 1 error:", err);
    });

    socket2.on("error", (err) => {
        console.error("❌ User 2 error:", err);
    });

    socket1.on("connect_error", (err) => {
        console.error("❌ User 1 connection error:", err.message);
        process.exit(1);
    });

    socket2.on("connect_error", (err) => {
        console.error("❌ User 2 connection error:", err.message);
        process.exit(1);
    });
}

console.log("⚠️  Make sure the backend server is running on http://localhost:4000\n");
console.log("💡 You may need to create a conversation first via the REST API\n");

testChatSystem();
