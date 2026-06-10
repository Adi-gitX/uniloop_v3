import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000";

async function getHeaders() {
    const token = await AsyncStorage.getItem("accessToken");
    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
    };
}

export const chatService = {
    // Get all conversations for current user
    async getConversations() {
        try {
            const headers = await getHeaders();
            const response = await fetch(`${API_URL}/chat/conversations`, {
                headers,
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch conversations: ${response.status}`);
            }

            return await response.json();
        } catch (err) {
            console.error("[chatService] getConversations error:", err);
            throw err;
        }
    },

    // Get messages for a specific conversation
    async getMessages(conversationId, cursor = null, limit = 50) {
        try {
            const headers = await getHeaders();
            const url = new URL(`${API_URL}/chat/conversations/${conversationId}/messages`);

            if (cursor) url.searchParams.append("cursor", cursor);
            url.searchParams.append("limit", limit);

            const response = await fetch(url, { headers });

            if (!response.ok) {
                throw new Error(`Failed to fetch messages: ${response.status}`);
            }

            return await response.json();
        } catch (err) {
            console.error("[chatService] getMessages error:", err);
            throw err;
        }
    },

    // Create a new conversation
    async createConversation(userIds, name = null, isGroup = false) {
        try {
            const headers = await getHeaders();
            const response = await fetch(`${API_URL}/chat/conversations`, {
                method: "POST",
                headers,
                body: JSON.stringify({ userIds, name, isGroup }),
            });

            if (!response.ok) {
                throw new Error(`Failed to create conversation: ${response.status}`);
            }

            return await response.json();
        } catch (err) {
            console.error("[chatService] createConversation error:", err);
            throw err;
        }
    },

    // Add user to group conversation
    async addUserToConversation(conversationId, userId) {
        try {
            const headers = await getHeaders();
            const response = await fetch(
                `${API_URL}/chat/conversations/${conversationId}/users`,
                {
                    method: "POST",
                    headers,
                    body: JSON.stringify({ userId }),
                }
            );

            if (!response.ok) {
                throw new Error(`Failed to add user: ${response.status}`);
            }

            return await response.json();
        } catch (err) {
            console.error("[chatService] addUserToConversation error:", err);
            throw err;
        }
    },

    // Remove user from group conversation
    async removeUserFromConversation(conversationId, userId) {
        try {
            const headers = await getHeaders();
            const response = await fetch(
                `${API_URL}/chat/conversations/${conversationId}/users/${userId}`,
                {
                    method: "DELETE",
                    headers,
                }
            );

            if (!response.ok) {
                throw new Error(`Failed to remove user: ${response.status}`);
            }

            return await response.json();
        } catch (err) {
            console.error("[chatService] removeUserFromConversation error:", err);
            throw err;
        }
    },
};
