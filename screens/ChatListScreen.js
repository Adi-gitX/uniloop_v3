import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Image
} from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useChatStore } from "../stores/useChatStore";
import useVerificationStore from "../stores/useVerificationStore";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import ScreenWrapper from "../components/ui/ScreenWrapper";
import ModernHeader from "../components/ui/ModernHeader";
import { Icon } from "react-native-paper";

dayjs.extend(relativeTime);

export default function ChatListScreen({ navigation }) {
    const {
        conversations,
        loading,
        connect,
        disconnect,
        setCurrentUserId,
        syncUser
    } = useChatStore();

    const { userData } = useVerificationStore();

    useEffect(() => {
        if (userData && userData.id) {
            setCurrentUserId(userData.id);
            syncUser(userData);
            connect();
        }
        return () => disconnect();
    }, [userData]);

    const openChat = (conversation) => {
        navigation.navigate("Chat", { conversationId: conversation.id });
    };

    const getOtherParticipant = (conversation) => {
        if (!userData) return null;
        return conversation.participants.find(p => p.id !== userData.id) || conversation.participants[0];
    };

    const renderConversation = ({ item }) => {
        const otherUser = getOtherParticipant(item);
        const lastMsgTime = item.lastMessage?.createdAt?.seconds
            ? new Date(item.lastMessage.createdAt.seconds * 1000)
            : new Date();

        return (
            <TouchableOpacity
                style={styles.conversationItem}
                onPress={() => openChat(item)}
            >
                <View style={styles.avatarContainer}>
                    {otherUser?.avatar ? (
                        <Image source={{ uri: otherUser.avatar }} style={styles.avatar} />
                    ) : (
                        <View style={[styles.avatar, styles.avatarPlaceholder]}>
                            <Text style={styles.avatarText}>
                                {otherUser?.name?.charAt(0).toUpperCase() || "?"}
                            </Text>
                        </View>
                    )}
                </View>

                <View style={styles.conversationContent}>
                    <View style={styles.conversationHeader}>
                        <Text style={styles.conversationName} numberOfLines={1}>
                            {otherUser?.name || "Unknown User"}
                        </Text>
                        <Text style={styles.timestamp}>
                            {dayjs(lastMsgTime).fromNow()}
                        </Text>
                    </View>

                    <Text style={styles.lastMessage} numberOfLines={1}>
                        {item.lastMessage?.text || "No messages yet"}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <ScreenWrapper background="default" style={{ backgroundColor: '#FFFFFF' }}>
            <ModernHeader
                title="Messages"
                rightIcon="plus"
                onRightPress={() => navigation.navigate("UserSearch")}
                leftIcon="arrow-left"
                onLeftPress={() => navigation.goBack()}
            />

            <View style={styles.container}>
                {loading && conversations.length === 0 ? (
                    <View style={styles.centered}>
                        <ActivityIndicator size="large" color="#1DA1F2" />
                    </View>
                ) : (
                    <FlashList
                        data={conversations}
                        estimatedItemSize={80}
                        keyExtractor={(item) => item.id}
                        renderItem={renderConversation}
                        contentContainerStyle={conversations.length === 0 ? styles.emptyContainer : styles.listContent}
                        ListEmptyComponent={
                            <View style={styles.emptyState}>
                                <Icon source="message-text-outline" size={64} color="#E1E8ED" />
                                <Text style={styles.emptyText}>No messages yet</Text>
                                <Text style={styles.emptySubtext}>
                                    Start a conversation with someone!
                                </Text>
                                <TouchableOpacity
                                    style={styles.startChatButton}
                                    onPress={() => navigation.navigate("UserSearch")}
                                >
                                    <Text style={styles.startChatButtonText}>Start New Chat</Text>
                                </TouchableOpacity>
                            </View>
                        }
                    />
                )}
            </View>
        </ScreenWrapper>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 110, // Adjusted for absolute header
    },
    listContent: {
        paddingBottom: 100,
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    conversationItem: {
        flexDirection: "row",
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#EFF3F4",
        backgroundColor: "#FFFFFF",
    },
    avatarContainer: {
        marginRight: 12,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    avatarPlaceholder: {
        backgroundColor: "#E1E8ED",
        justifyContent: "center",
        alignItems: "center",
    },
    avatarText: {
        color: "#657786",
        fontSize: 20,
        fontWeight: "bold",
    },
    conversationContent: {
        flex: 1,
        justifyContent: "center",
    },
    conversationHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 4,
    },
    conversationName: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#14171A",
        flex: 1,
    },
    timestamp: {
        fontSize: 12,
        color: "#657786",
    },
    lastMessage: {
        fontSize: 14,
        color: "#657786",
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyState: {
        alignItems: "center",
        paddingHorizontal: 32,
        marginTop: 100,
    },
    emptyText: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#14171A",
        marginTop: 16,
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 15,
        color: "#657786",
        textAlign: "center",
        marginBottom: 24,
    },
    startChatButton: {
        backgroundColor: "#1DA1F2",
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 24,
    },
    startChatButtonText: {
        color: "#FFF",
        fontWeight: "bold",
        fontSize: 16,
    },
});
