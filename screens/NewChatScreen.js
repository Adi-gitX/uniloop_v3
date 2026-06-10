import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    TextInput,
    ActivityIndicator,
} from "react-native";
import { chatService } from "../src/services/chatService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import ScreenWrapper from "../components/ui/ScreenWrapper";
import ModernHeader from "../components/ui/ModernHeader";
import ModernButton from "../components/ui/ModernButton";
import { Icon } from "react-native-paper";

export default function NewChatScreen({ navigation }) {
    const [users, setUsers] = useState([]);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [isGroupMode, setIsGroupMode] = useState(false);
    const [groupName, setGroupName] = useState("");

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            // This would typically come from a users API endpoint
            // For now, using a placeholder - you'll need to add GET /users endpoint
            const response = await fetch(
                `${process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000"}/users`,
                {
                    headers: {
                        Authorization: `Bearer ${await AsyncStorage.getItem("accessToken")}`,
                    },
                }
            );
            const data = await response.json();
            setUsers(data);
        } catch (err) {
            console.error("Failed to load users:", err);
        } finally {
            setLoading(false);
        }
    };

    const toggleUserSelection = (user) => {
        setSelectedUsers((prev) => {
            const isSelected = prev.find((u) => u.id === user.id);
            if (isSelected) {
                return prev.filter((u) => u.id !== user.id);
            } else {
                return [...prev, user];
            }
        });
    };

    const createConversation = async () => {
        if (selectedUsers.length === 0) return;

        try {
            setCreating(true);
            const userIds = selectedUsers.map((u) => u.id);
            const conversation = await chatService.createConversation(
                userIds,
                isGroupMode ? groupName : null,
                isGroupMode
            );

            // Navigate to the new conversation
            navigation.replace("Chat", { conversationId: conversation.id });
        } catch (err) {
            console.error("Failed to create conversation:", err);
            alert("Failed to create conversation");
        } finally {
            setCreating(false);
        }
    };

    const filteredUsers = users.filter((user) =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderUser = ({ item }) => {
        const isSelected = selectedUsers.find((u) => u.id === item.id);

        return (
            <TouchableOpacity
                style={[styles.userItem, isSelected && styles.userItemSelected]}
                onPress={() => toggleUserSelection(item)}
            >
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {item.name.charAt(0).toUpperCase()}
                    </Text>
                </View>

                <View style={styles.userInfo}>
                    <Text style={styles.userName}>{item.name}</Text>
                    {item.email && (
                        <Text style={styles.userEmail}>{item.email}</Text>
                    )}
                </View>

                {isSelected && (
                    <View style={styles.checkmark}>
                        <Icon source="check" size={16} color="#fff" />
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#EDEDED" />
            </View>
        );
    }

    return (
        <ScreenWrapper>
            <ModernHeader title="New Chat" />
            <View style={styles.container}>
                <View style={styles.header}>
                    <View style={styles.searchContainer}>
                        <Icon source="magnify" size={20} color="#666" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search users..."
                            placeholderTextColor="#666"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>

                    {selectedUsers.length > 1 && (
                        <TouchableOpacity
                            style={styles.groupToggle}
                            onPress={() => setIsGroupMode(!isGroupMode)}
                        >
                            <Text style={styles.groupToggleText}>
                                {isGroupMode ? "Switch to Individual" : "Create Group Chat"}
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>

                {isGroupMode && (
                    <View style={styles.groupNameContainer}>
                        <TextInput
                            style={styles.groupNameInput}
                            placeholder="Group name (optional)"
                            placeholderTextColor="#666"
                            value={groupName}
                            onChangeText={setGroupName}
                        />
                    </View>
                )}

                {selectedUsers.length > 0 && (
                    <View style={styles.selectedContainer}>
                        <Text style={styles.selectedText}>
                            Selected: {selectedUsers.map((u) => u.name).join(", ")}
                        </Text>
                    </View>
                )}

                <FlatList
                    data={filteredUsers}
                    keyExtractor={(item) => item.id}
                    renderItem={renderUser}
                    contentContainerStyle={filteredUsers.length === 0 ? styles.emptyContainer : styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>No users found</Text>
                        </View>
                    }
                />

                {selectedUsers.length > 0 && (
                    <View style={styles.footer}>
                        <ModernButton
                            title={isGroupMode ? "Create Group" : "Start Chat"}
                            onPress={createConversation}
                            loading={creating}
                        />
                    </View>
                )}
            </View>
        </ScreenWrapper>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 80,
    },
    listContent: {
        paddingBottom: 100,
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#0A0A0A",
    },
    header: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#222",
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#1A1A1A",
        borderRadius: 12,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: "#333",
    },
    searchInput: {
        flex: 1,
        padding: 12,
        fontSize: 16,
        color: "#EDEDED",
    },
    groupToggle: {
        marginTop: 12,
        padding: 10,
        backgroundColor: "rgba(0,112,243,0.1)",
        borderRadius: 8,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "rgba(0,112,243,0.3)",
    },
    groupToggleText: {
        color: "#0070F3",
        fontWeight: "600",
        fontSize: 14,
    },
    groupNameContainer: {
        padding: 16,
        paddingTop: 0,
    },
    groupNameInput: {
        backgroundColor: "#1A1A1A",
        borderRadius: 12,
        padding: 12,
        fontSize: 16,
        color: "#EDEDED",
        borderWidth: 1,
        borderColor: "#333",
        marginTop: 16,
    },
    selectedContainer: {
        padding: 12,
        backgroundColor: "#111",
        borderBottomWidth: 1,
        borderBottomColor: "#222",
    },
    selectedText: {
        fontSize: 14,
        color: "#0070F3",
    },
    userItem: {
        flexDirection: "row",
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#222",
        alignItems: "center",
        backgroundColor: "#0A0A0A",
    },
    userItemSelected: {
        backgroundColor: "#1A1A1A",
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#1A1A1A",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
        borderWidth: 1,
        borderColor: "#333",
    },
    avatarText: {
        color: "#EDEDED",
        fontSize: 16,
        fontWeight: "bold",
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: 16,
        fontWeight: "600",
        color: "#EDEDED",
    },
    userEmail: {
        fontSize: 14,
        color: "#666",
        marginTop: 2,
    },
    checkmark: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: "#0070F3",
        justifyContent: "center",
        alignItems: "center",
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
    },
    emptyState: {
        alignItems: "center",
    },
    emptyText: {
        fontSize: 16,
        color: "#666",
    },
    footer: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: "#222",
        backgroundColor: "#0A0A0A",
    },
});
