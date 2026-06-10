import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Modal,
    Alert,
    Platform,
} from "react-native";
import useGroupsStore from "../stores/useGroupsStore";
import ScreenWrapper from "../components/ui/ScreenWrapper";
import ModernHeader from "../components/ui/ModernHeader";
import ModernCard from "../components/ui/ModernCard";
import ModernButton from "../components/ui/ModernButton";
import { Icon } from "react-native-paper";
import useScrollAnimation from "../hooks/useScrollAnimation";
import DatingView from "../components/dating/DatingView";

const GroupsScreen = () => {
    const [viewMode, setViewMode] = useState("groups"); // 'groups' or 'dating'
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [showGroupModal, setShowGroupModal] = useState(false);
    const [selectedGroup, setSelectedGroup] = useState(null);

    const { handleScroll } = useScrollAnimation();
    const { groups, fetchGroups, joinGroup } = useGroupsStore();

    React.useEffect(() => {
        fetchGroups();
    }, []);

    const categories = ["All", "Academic", "Study", "Arts", "Social"];

    const getCategoryIcon = (category) => {
        switch (category) {
            case "Academic": return "book-open-variant";
            case "Study": return "pencil";
            case "Arts": return "palette";
            case "Social": return "account-group";
            default: return "bullhorn";
        }
    };

    const handleJoin = async (groupId) => {
        const g = groups.find((x) => x.id === groupId);
        const result = await joinGroup(groupId);
        if (result.success) {
            Alert.alert("Joined", `You joined ${g ? g.name : "the group"}`);
        } else {
            Alert.alert("Error", "Failed to join group");
        }
    };

    const filteredGroups = selectedCategory === "All"
        ? groups
        : groups.filter((g) => g.category === selectedCategory);

    return (
        <ScreenWrapper background={viewMode === 'dating' ? 'default' : 'gradient'} style={viewMode === 'dating' ? { backgroundColor: '#FFF' } : {}}>
            {viewMode === 'dating' ? (
                <DatingView onBack={() => setViewMode('groups')} />
            ) : (
                <>
                    <ModernHeader
                        title="Groups"
                        logo={require('../assets/splash-icon.png')}
                        rightIcon="plus"
                        onRightPress={() => Alert.alert("Create Group", "Create group flow")}
                        showProfile={true}
                    />
                    <ScrollView
                        style={styles.container}
                        contentContainerStyle={{ paddingBottom: 120, paddingTop: Platform.OS === 'ios' ? 60 : 80 }}
                        onScroll={handleScroll}
                        scrollEventThrottle={16}
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Modern Toggle Switch */}
                        <View style={styles.toggleWrapper}>
                            <View style={styles.toggleContainer}>
                                <TouchableOpacity
                                    style={[styles.toggleButton, viewMode === 'groups' && styles.toggleButtonActive]}
                                    onPress={() => setViewMode('groups')}
                                    activeOpacity={0.9}
                                >
                                    <Text style={[styles.toggleText, viewMode === 'groups' && styles.toggleTextActive]}>Groups</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.toggleButton, viewMode === 'dating' && styles.toggleButtonActive]}
                                    onPress={() => setViewMode('dating')}
                                    activeOpacity={0.9}
                                >
                                    <Text style={[styles.toggleText, viewMode === 'dating' && styles.toggleTextActive]}>Dating</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Modern Category Tabs */}
                        <View style={styles.categoriesContainer}>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{ paddingHorizontal: 16 }}
                            >
                                {categories.map((cat) => (
                                    <TouchableOpacity
                                        key={cat}
                                        style={[
                                            styles.categoryChip,
                                            selectedCategory === cat && styles.categoryChipActive,
                                        ]}
                                        onPress={() => setSelectedCategory(cat)}
                                    >
                                        <Text
                                            style={[
                                                styles.categoryText,
                                                selectedCategory === cat && styles.categoryTextActive,
                                            ]}
                                        >
                                            {cat}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>

                        {/* Groups List */}
                        <View style={styles.groupsList}>
                            {filteredGroups.map((group) => (
                                <TouchableOpacity
                                    key={group.id}
                                    onPress={() => {
                                        setSelectedGroup(group);
                                        setShowGroupModal(true);
                                    }}
                                    activeOpacity={0.9}
                                >
                                    <ModernCard style={styles.card} variant="glass">
                                        <View style={styles.cardHeader}>
                                            <View style={styles.groupIconContainer}>
                                                <Icon source={getCategoryIcon(group.category)} size={24} color="#000" />
                                            </View>
                                            <View style={styles.cardHeaderText}>
                                                <Text style={styles.groupName} numberOfLines={1}>{group.name}</Text>
                                                <View style={styles.memberBadge}>
                                                    <Icon source="account-group" size={12} color="#666" />
                                                    <Text style={styles.memberCount}>{group.members} members</Text>
                                                </View>
                                            </View>
                                            <View style={styles.categoryBadge}>
                                                <Text style={styles.categoryBadgeText}>{group.category}</Text>
                                            </View>
                                        </View>

                                        <Text style={styles.groupDescription} numberOfLines={2}>
                                            {group.description}
                                        </Text>

                                        <View style={styles.cardFooter}>
                                            <ModernButton
                                                title="Join Group"
                                                onPress={() => handleJoin(group.id)}
                                                style={styles.joinButton}
                                                textStyle={styles.joinButtonText}
                                            />
                                        </View>
                                    </ModernCard>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Modern Modal */}
                        <Modal
                            visible={showGroupModal}
                            transparent={true}
                            animationType="slide"
                            onRequestClose={() => setShowGroupModal(false)}
                        >
                            <View style={styles.modalOverlay}>
                                <View style={styles.modalContent}>
                                    {selectedGroup && (
                                        <>
                                            <View style={styles.modalHeader}>
                                                <View style={styles.modalTitleContainer}>
                                                    <Text style={styles.modalTitle}>{selectedGroup.name}</Text>
                                                    <View style={styles.modalCategoryTag}>
                                                        <Text style={styles.modalCategoryText}>{selectedGroup.category}</Text>
                                                    </View>
                                                </View>
                                                <TouchableOpacity
                                                    onPress={() => setShowGroupModal(false)}
                                                    style={styles.closeButton}
                                                >
                                                    <Icon source="close" size={24} color="#000" />
                                                </TouchableOpacity>
                                            </View>

                                            <View style={styles.modalStats}>
                                                <View style={styles.statItem}>
                                                    <Icon source="account-group" size={20} color="#666" />
                                                    <Text style={styles.statText}>{selectedGroup.members} Members</Text>
                                                </View>
                                                <View style={styles.statItem}>
                                                    <Icon source={getCategoryIcon(selectedGroup.category)} size={20} color="#666" />
                                                    <Text style={styles.statText}>{selectedGroup.category}</Text>
                                                </View>
                                            </View>

                                            <ScrollView style={styles.modalBody}>
                                                <Text style={styles.modalSectionTitle}>About</Text>
                                                <Text style={styles.modalDescription}>
                                                    {selectedGroup.description}
                                                </Text>
                                            </ScrollView>

                                            <View style={styles.modalActions}>
                                                <ModernButton
                                                    title="Join Group"
                                                    onPress={() => {
                                                        handleJoin(selectedGroup.id);
                                                        setShowGroupModal(false);
                                                    }}
                                                    style={styles.modalJoinButton}
                                                />
                                            </View>
                                        </>
                                    )}
                                </View>
                            </View>
                        </Modal>
                    </ScrollView>
                </>
            )}
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    toggleWrapper: {
        paddingHorizontal: 16,
        marginBottom: 20,
    },
    toggleContainer: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        borderRadius: 30,
        padding: 4,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    toggleButton: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 26,
    },
    toggleButtonActive: {
        backgroundColor: '#000',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    toggleText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#666',
    },
    toggleTextActive: {
        color: '#FFF',
    },
    categoriesContainer: {
        marginBottom: 24,
    },
    categoryChip: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 30,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        marginRight: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    categoryChipActive: {
        backgroundColor: '#000',
        borderColor: '#000',
    },
    categoryText: {
        color: '#333',
        fontSize: 14,
        fontWeight: '600',
    },
    categoryTextActive: {
        color: '#FFF',
    },
    groupsList: {
        paddingHorizontal: 16,
    },
    card: {
        marginBottom: 16,
        padding: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    groupIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(0,0,0,0.05)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    cardHeaderText: {
        flex: 1,
    },
    groupName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#000',
        marginBottom: 4,
    },
    memberBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    memberCount: {
        fontSize: 13,
        color: '#666',
    },
    categoryBadge: {
        backgroundColor: 'rgba(0,0,0,0.05)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
    },
    categoryBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#000',
    },
    groupDescription: {
        fontSize: 15,
        color: '#444',
        lineHeight: 22,
        marginBottom: 16,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    joinButton: {
        width: '100%',
        height: 44,
    },
    joinButtonText: {
        fontSize: 15,
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFF',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 24,
        height: '60%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 10,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 24,
    },
    modalTitleContainer: {
        flex: 1,
        marginRight: 16,
    },
    modalTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: '#000',
        marginBottom: 8,
        letterSpacing: -0.5,
    },
    modalCategoryTag: {
        backgroundColor: '#F5F5F5',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    modalCategoryText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#333',
    },
    closeButton: {
        padding: 4,
        backgroundColor: '#F5F5F5',
        borderRadius: 20,
    },
    modalStats: {
        flexDirection: 'row',
        gap: 24,
        marginBottom: 24,
        paddingBottom: 24,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    statText: {
        fontSize: 15,
        color: '#555',
        fontWeight: '500',
    },
    modalBody: {
        flex: 1,
    },
    modalSectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#000',
        marginBottom: 12,
    },
    modalDescription: {
        fontSize: 16,
        color: '#444',
        lineHeight: 26,
    },
    modalActions: {
        marginTop: 24,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    modalJoinButton: {
        width: '100%',
    },
});

export default GroupsScreen;
