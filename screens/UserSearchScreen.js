import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Image,
    FlatList,
    Alert
} from "react-native";
import { useChatStore } from "../stores/useChatStore";
import ScreenWrapper from "../components/ui/ScreenWrapper";
import ModernHeader from "../components/ui/ModernHeader";
import { Icon } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";

export default function UserSearchScreen() {
    const navigation = useNavigation();
    const [searchTerm, setSearchTerm] = useState("");
    const [results, setResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const { searchUsers, createConversation, seedDemoUsers } = useChatStore();
    const [isSeeding, setIsSeeding] = useState(false);

    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchTerm.trim().length > 0) {
                setIsSearching(true);
                const users = await searchUsers(searchTerm);
                setResults(users);
                setIsSearching(false);
            } else {
                setResults([]);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const handleSeedUsers = async () => {
        setIsSeeding(true);
        await seedDemoUsers();
        setIsSeeding(false);
        Alert.alert("Success", "Demo users added! Try searching for 'Sarah' or 'Mike'.");
    };

    const handleUserPress = async (user) => {
        try {
            const conversationId = await createConversation(user);
            if (conversationId) {
                navigation.replace("Chat", { conversationId });
            }
        } catch (error) {
            console.error("Error starting chat:", error);
        }
    };

    const renderUserItem = ({ item }) => (
        <TouchableOpacity
            style={styles.userItem}
            onPress={() => handleUserPress(item)}
        >
            <View style={styles.avatarContainer}>
                {item.avatar ? (
                    <Image source={{ uri: item.avatar }} style={styles.avatar} />
                ) : (
                    <View style={[styles.avatar, styles.avatarPlaceholder]}>
                        <Text style={styles.avatarText}>
                            {item.name?.charAt(0).toUpperCase() || "?"}
                        </Text>
                    </View>
                )}
            </View>
            <View style={styles.userInfo}>
                <Text style={styles.userName}>{item.name}</Text>
                <Text style={styles.userHandle}>@{item.handle}</Text>
            </View>
            <Icon source="chevron-right" size={24} color="#CBD5E0" />
        </TouchableOpacity>
    );

    return (
        <ScreenWrapper background="default" style={{ backgroundColor: '#FFFFFF' }}>
            <ModernHeader
                title="New Message"
                leftIcon="arrow-left"
                onLeftPress={() => navigation.goBack()}
            />

            <View style={styles.container}>
                <View style={styles.searchContainer}>
                    <View style={styles.searchBar}>
                        <Icon source="magnify" size={20} color="#657786" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search for people"
                            placeholderTextColor="#657786"
                            value={searchTerm}
                            onChangeText={setSearchTerm}
                            autoFocus
                        />
                        {searchTerm.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchTerm("")}>
                                <Icon source="close-circle" size={16} color="#657786" />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                {isSearching ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color="#1DA1F2" />
                    </View>
                ) : (
                    <FlatList
                        data={results}
                        renderItem={renderUserItem}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={styles.listContent}
                        ListEmptyComponent={
                            searchTerm.length > 0 ? (
                                <View style={styles.emptyState}>
                                    <Text style={styles.emptyText}>No users found</Text>
                                </View>
                            ) : (
                                <View style={styles.emptyState}>
                                    <Text style={styles.emptyText}>Search for users to start chatting</Text>
                                    <TouchableOpacity
                                        onPress={handleSeedUsers}
                                        style={styles.seedButton}
                                        disabled={isSeeding}
                                    >
                                        {isSeeding ? (
                                            <ActivityIndicator size="small" color="#FFF" />
                                        ) : (
                                            <Text style={styles.seedButtonText}>Load Demo Users</Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            )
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
        paddingTop: 80,
    },
    searchContainer: {
        paddingHorizontal: 16,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#EFF3F4",
    },
    searchBar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#EFF3F4",
        borderRadius: 20,
        paddingHorizontal: 12,
        height: 40,
    },
    searchInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 16,
        color: "#14171A",
    },
    listContent: {
        paddingTop: 10,
    },
    userItem: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#EFF3F4",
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
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#14171A",
    },
    userHandle: {
        fontSize: 14,
        color: "#657786",
    },
    loadingContainer: {
        paddingTop: 40,
        alignItems: "center",
    },
    emptyState: {
        paddingTop: 40,
        alignItems: "center",
    },
    emptyText: {
        color: "#657786",
        fontSize: 16,
        marginBottom: 20,
    },
    seedButton: {
        backgroundColor: '#1DA1F2',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
    },
    seedButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
});
