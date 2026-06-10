import { create } from "zustand";
import {
    collection,
    addDoc,
    getDocs,
    updateDoc,
    doc,
    query,
    where,
    orderBy,
    onSnapshot,
    serverTimestamp,
    setDoc,
    limit,
    or,
    and
} from "firebase/firestore";
import { db } from "../src/config/firebase";

export const useChatStore = create((set, get) => ({
    conversations: [],
    currentConversation: null,
    messages: [],
    loading: false,
    error: null,
    currentUserId: null,
    unsubscribeConversations: null,
    unsubscribeMessages: null,

    seedDemoUsers: async () => {
        const demoUsers = [
            {
                id: "sarah_dev",
                name: "Sarah Jenkins",
                handle: "sarah_dev",
                avatar: "https://i.pravatar.cc/150?img=5",
                email: "sarah@example.com"
            },
            {
                id: "mike_codes",
                name: "Mike Chen",
                handle: "mike_codes",
                avatar: "https://i.pravatar.cc/150?img=11",
                email: "mike@example.com"
            },
            {
                id: "emily_w",
                name: "Emily White",
                handle: "emily_w",
                avatar: "https://i.pravatar.cc/150?img=9",
                email: "emily@example.com"
            },
            {
                id: "david_k",
                name: "David Kim",
                handle: "david_k",
                avatar: "https://i.pravatar.cc/150?img=3",
                email: "david@example.com"
            },
            {
                id: "alex_t",
                name: "Alex Turner",
                handle: "alex_t",
                avatar: "https://i.pravatar.cc/150?img=8",
                email: "alex@example.com"
            }
        ];

        try {
            set({ loading: true });
            const batchPromises = demoUsers.map(user =>
                setDoc(doc(db, "users", user.id), {
                    ...user,
                    searchName: user.name.toLowerCase(),
                    createdAt: serverTimestamp(),
                    lastActive: serverTimestamp()
                }, { merge: true })
            );
            await Promise.all(batchPromises);
            console.log("Demo users seeded successfully!");
        } catch (error) {
            console.error("Error seeding demo users:", error);
        } finally {
            set({ loading: false });
        }
    },

    setCurrentUserId: (id) => set({ currentUserId: id }),

    // Sync user to Firestore for searchability
    syncUser: async (userData) => {
        if (!userData || !userData.id) return;
        try {
            const name = userData.fullName || userData.name || "User";
            await setDoc(doc(db, "users", userData.id), {
                id: userData.id,
                name: name,
                searchName: name.toLowerCase(),
                email: userData.email,
                avatar: userData.profileImage || userData.avatar || null,
                handle: userData.handle || "user",
                lastSeen: serverTimestamp(),
            }, { merge: true });
        } catch (err) {
            console.error("Sync user error:", err);
        }
    },

    // Connect/Listen to conversations
    connect: () => {
        const { currentUserId } = get();
        if (!currentUserId) return;

        // Unsubscribe if already listening
        if (get().unsubscribeConversations) {
            get().unsubscribeConversations();
        }

        try {
            const q = query(
                collection(db, "conversations"),
                where("participantIds", "array-contains", currentUserId),
                orderBy("updatedAt", "desc")
            );

            const unsubscribe = onSnapshot(q, (snapshot) => {
                const conversations = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data(),
                }));
                set({ conversations, loading: false });
            }, (err) => {
                console.error("Conversations listener error:", err);
                // If index error, we might need to handle it or just log
            });

            set({ unsubscribeConversations: unsubscribe });
        } catch (err) {
            console.error("Connect error:", err);
        }
    },

    disconnect: () => {
        if (get().unsubscribeConversations) get().unsubscribeConversations();
        if (get().unsubscribeMessages) get().unsubscribeMessages();
        set({ unsubscribeConversations: null, unsubscribeMessages: null });
    },

    // Create or get existing conversation
    createConversation: async (otherUser) => {
        const { currentUserId, conversations } = get();
        if (!currentUserId || !otherUser) return null;

        // Check if conversation already exists
        // Note: This simple check works for 1-1. Group chats need more logic.
        const existing = conversations.find(c =>
            !c.isGroup && c.participantIds.includes(otherUser.id) && c.participantIds.includes(currentUserId)
        );

        if (existing) {
            return existing.id;
        }

        try {
            // Create new conversation
            const docRef = await addDoc(collection(db, "conversations"), {
                participantIds: [currentUserId, otherUser.id],
                participants: [
                    { id: currentUserId }, // We can add more details if needed, but IDs are enough for now
                    { id: otherUser.id, name: otherUser.name, avatar: otherUser.avatar }
                ],
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                lastMessage: {
                    text: "Started a conversation",
                    createdAt: new Date(),
                },
                isGroup: false,
            });
            return docRef.id;
        } catch (err) {
            console.error("Create conversation error:", err);
            throw err;
        }
    },

    joinConversation: (conversationId) => {
        // Unsubscribe from previous messages
        if (get().unsubscribeMessages) {
            get().unsubscribeMessages();
        }

        set({ loading: true });

        try {
            const q = query(
                collection(db, "conversations", conversationId, "messages"),
                orderBy("createdAt", "desc"),
                limit(50)
            );

            const unsubscribe = onSnapshot(q, (snapshot) => {
                const messages = snapshot.docs.map(doc => {
                    const data = doc.data();
                    return {
                        _id: doc.id,
                        text: data.text,
                        createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
                        user: data.user,
                        sent: true,
                        received: true,
                    };
                });
                set({ messages, loading: false });
            });

            // Also fetch conversation details to set currentConversation
            // We can just find it in the list or fetch it
            const conversation = get().conversations.find(c => c.id === conversationId);
            set({ currentConversation: conversation, unsubscribeMessages: unsubscribe });

        } catch (err) {
            console.error("Join conversation error:", err);
            set({ loading: false });
        }
    },

    sendMessage: async (conversationId, text, user) => {
        if (!text.trim()) return;

        try {
            const messageData = {
                text: text.trim(),
                createdAt: serverTimestamp(),
                user: {
                    _id: user.id,
                    name: user.name,
                    avatar: user.avatar,
                },
                senderId: user.id,
            };

            // Add to messages subcollection
            await addDoc(collection(db, "conversations", conversationId, "messages"), messageData);

            // Update conversation last message
            await updateDoc(doc(db, "conversations", conversationId), {
                lastMessage: {
                    text: text.trim(),
                    createdAt: new Date(), // Use client time for immediate UI update, server time will overwrite eventually
                },
                updatedAt: serverTimestamp(),
            });

        } catch (err) {
            console.error("Send message error:", err);
        }
    },

    leaveConversation: () => {
        if (get().unsubscribeMessages) {
            get().unsubscribeMessages();
        }
        set({ currentConversation: null, messages: [], unsubscribeMessages: null });
    },

    // Search users
    searchUsers: async (searchTerm) => {
        if (!searchTerm.trim()) return [];
        try {
            const term = searchTerm.toLowerCase();
            const usersRef = collection(db, "users");
            const q = query(
                usersRef,
                where("searchName", ">=", term),
                where("searchName", "<=", term + '\uf8ff'),
                limit(20)
            );

            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => doc.data());
        } catch (err) {
            console.error("Search users error:", err);
            return [];
        }
    },
}));
