import React, { useEffect, useState, useCallback, useRef } from "react";
import { View, ActivityIndicator, StyleSheet, KeyboardAvoidingView, Platform, Text, TouchableOpacity, Image, Animated } from "react-native";
import { GiftedChat, Bubble, InputToolbar, Send, Composer } from "react-native-gifted-chat";
import { useChatStore } from "../stores/useChatStore";
import useVerificationStore from "../stores/useVerificationStore";
import ScreenWrapper from "../components/ui/ScreenWrapper";
import { Icon } from "react-native-paper";
import useScrollAnimation from "../hooks/useScrollAnimation";
import useUIStore from "../stores/useUIStore";

export default function ChatScreen({ route, navigation }) {
    const { conversationId } = route.params;
    const {
        messages,
        sendMessage,
        joinConversation,
        leaveConversation,
        loading,
        currentConversation,
        currentUserId
    } = useChatStore();

    const { userData } = useVerificationStore();

    const { isNavBarVisible } = useUIStore();
    const translateY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(translateY, {
            toValue: isNavBarVisible ? 0 : -100,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [isNavBarVisible]);

    useEffect(() => {
        // Join the conversation room
        joinConversation(conversationId);

        return () => {
            // Leave conversation when unmounting
            leaveConversation();
        };
    }, [conversationId]);

    const onSend = useCallback((newMessages = []) => {
        const [message] = newMessages;
        if (message?.text && userData) {
            sendMessage(conversationId, message.text, {
                id: userData.id,
                name: userData.fullName || "User",
                avatar: userData.profileImage
            });
        }
    }, [conversationId, userData]);

    const getOtherParticipant = () => {
        if (!currentConversation || !userData) return null;
        return currentConversation.participants.find(p => p.id !== userData.id) || currentConversation.participants[0];
    };

    const otherUser = getOtherParticipant();

    const renderBubble = (props) => {
        return (
            <Bubble
                {...props}
                wrapperStyle={{
                    right: {
                        backgroundColor: "#1DA1F2",
                        borderWidth: 0,
                    },
                    left: {
                        backgroundColor: "#F5F5F5",
                        borderWidth: 1,
                        borderColor: "#EAEAEA",
                    },
                }}
                textStyle={{
                    right: {
                        color: "#fff",
                    },
                    left: {
                        color: "#000000",
                    },
                }}
            />
        );
    };

    const renderInputToolbar = (props) => {
        return (
            <InputToolbar
                {...props}
                containerStyle={styles.inputToolbar}
                primaryStyle={styles.inputPrimary}
            />
        );
    };

    const renderSend = (props) => {
        return (
            <Send {...props}>
                <View style={styles.sendButton}>
                    <Icon source="send" size={20} color="#1DA1F2" />
                </View>
            </Send>
        );
    };

    const renderComposer = (props) => {
        return (
            <Composer
                {...props}
                textInputStyle={styles.composer}
                placeholderTextColor="#999"
            />
        );
    };

    if (loading && messages.length === 0) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#1DA1F2" />
            </View>
        );
    }

    return (
        <ScreenWrapper background="default" style={{ backgroundColor: '#FFFFFF' }}>
            {/* Custom Header */}
            <Animated.View style={[styles.header, { transform: [{ translateY: translateY }] }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.7} style={styles.headerLeft}>
                    <Icon source="arrow-left" size={24} color="#0F1419" />
                </TouchableOpacity>

                <View style={styles.headerCenterContainer} pointerEvents="box-none">
                    <TouchableOpacity style={styles.contactInfo}>
                        {otherUser?.avatar ? (
                            <Image
                                source={{ uri: otherUser.avatar }}
                                style={styles.contactAvatar}
                            />
                        ) : (
                            <View style={[styles.contactAvatar, styles.avatarPlaceholder]}>
                                <Text style={styles.avatarText}>
                                    {otherUser?.name?.charAt(0).toUpperCase() || "?"}
                                </Text>
                            </View>
                        )}
                        <View>
                            <Text style={styles.contactName}>{otherUser?.name || "User"}</Text>
                            <Text style={styles.contactStatus}>Online</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                <View style={styles.headerRight}>
                    <TouchableOpacity style={styles.headerIcon}>
                        <Icon source="phone" size={24} color="#0F1419" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.headerIcon}>
                        <Icon source="video" size={24} color="#0F1419" />
                    </TouchableOpacity>
                </View>
            </Animated.View>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
            >
                <GiftedChat
                    messages={messages}
                    onSend={onSend}
                    user={{
                        _id: userData?.id,
                    }}
                    renderBubble={renderBubble}
                    renderInputToolbar={renderInputToolbar}
                    renderSend={renderSend}
                    renderComposer={renderComposer}
                    alwaysShowSend
                    scrollToBottom
                    infiniteScroll
                    listViewProps={{
                        style: { backgroundColor: 'transparent' },
                        contentContainerStyle: { paddingBottom: 20 },
                    }}
                />
            </KeyboardAvoidingView>
        </ScreenWrapper>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 80,
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
    },
    inputToolbar: {
        backgroundColor: "#FFFFFF",
        borderTopWidth: 1,
        borderTopColor: "#EAEAEA",
        paddingTop: 6,
        paddingBottom: 6,
    },
    inputPrimary: {
        alignItems: "center",
        backgroundColor: "#FFFFFF",
    },
    composer: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "#EAEAEA",
        paddingHorizontal: 12,
        paddingTop: 8,
        marginLeft: 10,
        marginRight: 10,
    },
    sendButton: {
        justifyContent: "center",
        alignItems: "center",
        marginRight: 10,
        marginBottom: 5,
    },
    bubble: {
        borderRadius: 15,
    },
    // Header styles
    // Header styles
    header: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: Platform.OS === 'ios' ? 50 : 20,
        paddingBottom: 12,
        paddingHorizontal: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
    },
    headerLeft: {
        padding: 8,
        // Removed background for cleaner look
    },
    headerCenterContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },
    contactInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'rgba(0,0,0,0.03)',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
    },
    contactAvatar: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#E5E7EB',
    },
    avatarPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#E1E8ED',
    },
    avatarText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#657786',
    },
    contactName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#0F1419',
    },
    contactStatus: {
        fontSize: 11,
        color: '#10B981',
        fontWeight: '500',
    },
    headerRight: {
        flexDirection: 'row',
        gap: 8,
    },
    headerIcon: {
        padding: 8,
        // Removed background for cleaner look
    },
});
