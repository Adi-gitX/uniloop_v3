import React, { useEffect, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    Animated,
    Dimensions,
    Image,
    SafeAreaView,
    ScrollView,
} from "react-native";
import { Icon } from "react-native-paper";
import { BlurView } from "expo-blur";

import useVerificationStore from "../../stores/useVerificationStore";

const { width, height } = Dimensions.get("window");
const SIDEBAR_WIDTH = width * 0.8;

const Sidebar = ({ visible, onClose, navigation }) => {
    const slideAnim = useRef(new Animated.Value(-SIDEBAR_WIDTH)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const { userData } = useVerificationStore();

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: -SIDEBAR_WIDTH,
                    duration: 250,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

    const menuItems = [
        { icon: "account-outline", label: "Profile", route: "Profile" },
        { icon: "star-outline", label: "Premium", route: null },
        { icon: "bookmark-outline", label: "Bookmarks", route: null },
        { icon: "format-list-bulleted", label: "Lists", route: null },
        { icon: "microphone-outline", label: "Spaces", route: null },
        { icon: "cash-multiple", label: "Monetization", route: null },
    ];

    const bottomItems = [
        { icon: "rocket-launch-outline", label: "Professional Tools" },
        { icon: "cog-outline", label: "Settings & Support" },
    ];

    const handleNavigation = (route) => {
        if (route) {
            onClose();
            navigation.navigate(route);
        }
    };

    if (!visible) return null;

    return (
        <Modal transparent visible={visible} onRequestClose={onClose}>
            <View style={styles.overlayContainer}>
                <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
                    <TouchableOpacity style={styles.backdropTouch} onPress={onClose} />
                </Animated.View>

                <Animated.View
                    style={[
                        styles.sidebar,
                        { transform: [{ translateX: slideAnim }] },
                    ]}
                >
                    <SafeAreaView style={styles.safeArea}>
                        <ScrollView contentContainerStyle={styles.scrollContent}>
                            {/* Profile Header */}
                            <View style={styles.header}>
                                <Image
                                    source={userData.profileImage ? { uri: userData.profileImage } : { uri: "https://i.pravatar.cc/150?img=11" }}
                                    style={styles.avatar}
                                />
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                    <Text style={styles.name}>{userData.fullName || "Student Name"}</Text>
                                    {(userData.isVerified || userData.verificationStatus === 'approved') && (
                                        <Icon source="check-decagram" size={16} color="#1DA1F2" />
                                    )}
                                </View>
                                <Text style={styles.handle}>{userData.handle || "@student"}</Text>

                                <View style={styles.statsRow}>
                                    <Text style={styles.statNumber}>{userData.following || 0} <Text style={styles.statLabel}>Following</Text></Text>
                                    <Text style={styles.statNumber}>{userData.followers || 0} <Text style={styles.statLabel}>Followers</Text></Text>
                                </View>
                            </View>

                            <View style={styles.divider} />

                            {/* Menu Items */}
                            <View style={styles.menuContainer}>
                                {menuItems.map((item, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        style={styles.menuItem}
                                        onPress={() => handleNavigation(item.route)}
                                    >
                                        <Icon source={item.icon} size={26} color="#000" />
                                        <Text style={styles.menuLabel}>{item.label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <View style={styles.divider} />

                            {/* Bottom Items */}
                            <View style={styles.bottomContainer}>
                                {bottomItems.map((item, index) => (
                                    <TouchableOpacity key={index} style={styles.menuItem}>
                                        <Text style={styles.menuLabel}>{item.label}</Text>
                                        <Icon source="chevron-down" size={20} color="#000" />
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </ScrollView>

                        <View style={styles.footer}>
                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => {
                                    onClose();
                                    navigation.navigate("Profile");
                                }}
                            >
                                <Icon source="account-outline" size={24} color="#0F1419" />
                                <Text style={styles.menuText}>Profile</Text>
                            </TouchableOpacity>
                        </View>
                    </SafeAreaView>
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlayContainer: {
        flex: 1,
        flexDirection: "row",
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0,0,0,0.4)",
    },
    backdropTouch: {
        flex: 1,
    },
    sidebar: {
        width: SIDEBAR_WIDTH,
        height: "100%",
        backgroundColor: "#FFF",
        shadowColor: "#000",
        shadowOffset: { width: 2, height: 0 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 10,
    },
    safeArea: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
    },
    header: {
        marginBottom: 24,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginBottom: 12,
    },
    name: {
        fontSize: 18,
        fontWeight: "700",
        color: "#000",
        marginBottom: 2,
    },
    handle: {
        fontSize: 14,
        color: "#666",
        marginBottom: 16,
    },
    statsRow: {
        flexDirection: "row",
        gap: 16,
    },
    statNumber: {
        fontSize: 14,
        fontWeight: "700",
        color: "#000",
    },
    statLabel: {
        fontWeight: "400",
        color: "#666",
    },
    divider: {
        height: 1,
        backgroundColor: "#EAEAEA",
        marginVertical: 12,
    },
    menuContainer: {
        gap: 8,
    },
    menuItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        gap: 16,
    },
    menuLabel: {
        fontSize: 18,
        fontWeight: "600",
        color: "#000",
    },
    bottomContainer: {
        marginTop: 12,
        gap: 8,
    },
    footer: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: "#EAEAEA",
        flexDirection: "row",
        justifyContent: "space-between",
    },
    footerIcon: {
        padding: 8,
    },
});

export default Sidebar;
