import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    Dimensions,
    PanResponder,
    Animated,
    TouchableOpacity,
    Modal,
    TextInput,
    ScrollView,
    Alert,
    ActivityIndicator,
    SafeAreaView,
    Platform,
    TouchableWithoutFeedback,
    LogBox
} from 'react-native';
import { Icon } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { apiFetch } from '../../src/services/api';
import { chatService } from '../../src/services/chatService';
import DatingOnboarding from './onboarding/DatingOnboarding';

LogBox.ignoreLogs(['ImagePicker.MediaTypeOptions']);


const { width, height } = Dimensions.get('window');
const CARD_HEIGHT = height * 0.58;
const CARD_WIDTH = width - 20;

const DatingView = ({ onBack }) => {
    const navigation = useNavigation();
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState(null);
    const [candidates, setCandidates] = useState([]);
    const [matches, setMatches] = useState([]);
    const [showMatches, setShowMatches] = useState(false);
    const [newMatch, setNewMatch] = useState(null);
    const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
    const [showProfileDetail, setShowProfileDetail] = useState(false);
    const [selectedCandidate, setSelectedCandidate] = useState(null);
    const [showHistory, setShowHistory] = useState(false);
    const [history, setHistory] = useState([]);

    // Form State
    const [bio, setBio] = useState('');
    const [gender, setGender] = useState('MALE');
    const [preference, setPreference] = useState('FEMALE');

    // Animation
    const position = useRef(new Animated.ValueXY()).current;
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        setLoading(true);
        const res = await apiFetch('/dating/profile');
        if (res.ok && res.data) {
            setProfile(res.data);
            loadCandidates();
        } else {
            setProfile(null); // Needs creation
        }
        setLoading(false);
    };

    const createProfile = async () => {
        if (!bio) return Alert.alert("Error", "Please enter a bio");

        setLoading(true);
        const res = await apiFetch('/dating/profile', {
            method: 'POST',
            body: JSON.stringify({
                bio,
                gender,
                preference,
                photos: [] // Using avatar for now
            })
        });

        if (res.ok) {
            setProfile(res.data);
            loadCandidates();
        } else {
            Alert.alert("Error", "Failed to create profile");
        }
        setLoading(false);
    };

    const loadCandidates = async () => {
        const res = await apiFetch('/dating/candidates');
        if (res.ok) {
            setCandidates(res.data || []);
            setCurrentIndex(0);
            setCurrentPhotoIndex(0);
        }
    };

    const loadMatches = async () => {
        const res = await apiFetch('/dating/matches');
        if (res.ok) {
            setMatches(res.data || []);
        }
    };

    const loadHistory = async () => {
        const res = await apiFetch('/dating/history');
        if (res.ok) {
            setHistory(res.data || []);
        }
    };

    const handleMessage = async (match) => {
        try {
            // Create conversation with the matched user
            // match.profile.userId is the ID of the other user
            // We need to pass an array of user IDs (excluding ourselves, as the backend handles that usually, 
            // but chatService.createConversation expects an array of userIds to add)
            // Actually chatService.createConversation takes [userIds]

            // We need to make sure we have the correct ID. 
            // match.profile is the dating profile. match.profile.userId is the user ID.
            const targetUserId = match.profile.userId;

            const conversation = await chatService.createConversation([targetUserId]);

            setShowMatches(false);
            setNewMatch(null);

            navigation.navigate('ChatScreen', {
                conversationId: conversation.id,
                name: match.profile.user?.name
            });
        } catch (error) {
            console.error("Failed to start chat", error);
            Alert.alert("Error", "Failed to start chat");
        }
    };

    const handleSwipe = async (direction) => {
        if (currentIndex >= candidates.length) return;

        const target = candidates[currentIndex];
        const targetId = target.id;

        // Optimistic update
        setCurrentIndex(prev => prev + 1);
        setCurrentPhotoIndex(0); // Reset photo index for next card
        position.setValue({ x: 0, y: 0 });

        const res = await apiFetch('/dating/swipe', {
            method: 'POST',
            body: JSON.stringify({ targetId, direction })
        });

        if (res.ok && res.data.isMatch) {
            setNewMatch(target);
            loadMatches();
        }
    };

    const forceSwipe = (direction) => {
        const x = direction === 'RIGHT' ? width + 100 : -width - 100;
        Animated.timing(position, {
            toValue: { x, y: 0 },
            duration: 250,
            useNativeDriver: true
        }).start(() => handleSwipe(direction));
    };

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onPanResponderMove: (_, gesture) => {
                position.setValue({ x: gesture.dx, y: gesture.dy });
            },
            onPanResponderRelease: (_, gesture) => {
                if (gesture.dx > 120) {
                    Animated.spring(position, {
                        toValue: { x: width + 100, y: gesture.dy },
                        useNativeDriver: true
                    }).start(() => handleSwipe('RIGHT'));
                } else if (gesture.dx < -120) {
                    Animated.spring(position, {
                        toValue: { x: -width - 100, y: gesture.dy },
                        useNativeDriver: true
                    }).start(() => handleSwipe('LEFT'));
                } else {
                    Animated.spring(position, {
                        toValue: { x: 0, y: 0 },
                        friction: 4,
                        useNativeDriver: true
                    }).start();
                }
            }
        })
    ).current;

    const rotate = position.x.interpolate({
        inputRange: [-width / 2, 0, width / 2],
        outputRange: ['-10deg', '0deg', '10deg'],
        extrapolate: 'clamp'
    });

    const likeOpacity = position.x.interpolate({
        inputRange: [0, width / 4],
        outputRange: [0, 1],
        extrapolate: 'clamp'
    });

    const nopeOpacity = position.x.interpolate({
        inputRange: [-width / 4, 0],
        outputRange: [1, 0],
        extrapolate: 'clamp'
    });

    const nextCardScale = position.x.interpolate({
        inputRange: [-width / 2, 0, width / 2],
        outputRange: [1, 0.96, 1],
        extrapolate: 'clamp'
    });

    const handleTap = (evt, photosLength) => {
        const locationX = evt.nativeEvent.locationX;
        if (locationX < CARD_WIDTH / 2) {
            // Previous photo
            if (currentPhotoIndex > 0) {
                setCurrentPhotoIndex(prev => prev - 1);
            }
        } else {
            // Next photo
            if (currentPhotoIndex < photosLength - 1) {
                setCurrentPhotoIndex(prev => prev + 1);
            } else {
                // If last photo, maybe show profile detail?
                // For now just stay on last photo
            }
        }
    };

    const renderCard = (item, index) => {
        if (index < currentIndex) return null;

        const isFirst = index === currentIndex;
        const isNext = index === currentIndex + 1;

        if (!isFirst && !isNext) return null;

        const cardStyle = isFirst ? {
            transform: [{ rotate }, ...position.getTranslateTransform()],
            zIndex: 2
        } : {
            transform: [{ scale: nextCardScale }],
            zIndex: 1
        };

        // Parse photos
        let photos = [];
        try {
            photos = JSON.parse(item.photos || '[]');
        } catch (e) { }
        if (photos.length === 0) photos = [item.user?.avatar || 'https://via.placeholder.com/400x600'];

        const activePhoto = isFirst ? photos[currentPhotoIndex] : photos[0];

        return (
            <Animated.View key={item.id} style={[styles.cardContainer, cardStyle]} {...(isFirst ? panResponder.panHandlers : {})}>
                <TouchableWithoutFeedback onPress={(e) => isFirst && handleTap(e, photos.length)}>
                    <View style={styles.card}>
                        <Image source={{ uri: activePhoto }} style={styles.cardImage} />

                        {/* Photo Indicators */}
                        {isFirst && photos.length > 1 && (
                            <View style={styles.indicatorsContainer}>
                                {photos.map((_, idx) => (
                                    <View
                                        key={idx}
                                        style={[
                                            styles.indicator,
                                            { backgroundColor: idx === currentPhotoIndex ? '#FFF' : 'rgba(255,255,255,0.5)' }
                                        ]}
                                    />
                                ))}
                            </View>
                        )}

                        <LinearGradient
                            colors={['transparent', 'rgba(0,0,0,0.9)']}
                            style={styles.cardGradient}
                        >
                            <View style={styles.cardContent}>
                                <View style={styles.nameRow}>
                                    <Text style={styles.cardName}>{item.user?.name || 'Unknown'}</Text>
                                    <Text style={styles.cardAge}>20</Text>
                                    <TouchableOpacity onPress={() => { setSelectedCandidate(item); setShowProfileDetail(true); }}>
                                        <Icon source="information" size={24} color="#FFF" style={{ marginLeft: 10 }} />
                                    </TouchableOpacity>
                                </View>
                                <Text style={styles.cardBio} numberOfLines={2}>{item.bio || 'No bio yet'}</Text>
                                <View style={styles.cardTags}>
                                    <View style={styles.tag}><Text style={styles.tagText}>{item.user?.course || 'Student'}</Text></View>
                                    <View style={styles.tag}><Text style={styles.tagText}>{item.user?.year || 'Year ?'}</Text></View>
                                </View>
                            </View>
                        </LinearGradient>

                        {isFirst && (
                            <>
                                <Animated.View style={[styles.overlayLabel, styles.likeLabel, { opacity: likeOpacity }]}>
                                    <Text style={styles.likeText}>LIKE</Text>
                                </Animated.View>
                                <Animated.View style={[styles.overlayLabel, styles.nopeLabel, { opacity: nopeOpacity }]}>
                                    <Text style={styles.nopeText}>NOPE</Text>
                                </Animated.View>
                            </>
                        )}
                    </View>
                </TouchableWithoutFeedback>
            </Animated.View>
        );
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#007AFF" />
            </View>
        );
    }

    if (!profile) {
        return <DatingOnboarding onComplete={loadProfile} onBack={onBack} />;
    }

    if (showHistory) {
        return (
            <SafeAreaView style={styles.matchesContainer}>
                <View style={styles.matchesHeader}>
                    <TouchableOpacity onPress={() => setShowHistory(false)}>
                        <Icon source="arrow-left" size={28} color="#007AFF" />
                    </TouchableOpacity>
                    <Text style={styles.matchesTitle}>History</Text>
                    <View style={{ width: 28 }} />
                </View>

                <ScrollView contentContainerStyle={styles.matchesList}>
                    {history.map((swipe, index) => (
                        <View key={index} style={styles.historyItem}>
                            <Image
                                source={swipe.target?.user?.avatar ? { uri: swipe.target.user.avatar } : require('../../assets/splash-icon.png')}
                                style={styles.historyAvatar}
                            />
                            <View style={styles.historyInfo}>
                                <Text style={styles.historyName}>{swipe.target?.user?.name || 'Unknown'}</Text>
                                <Text style={styles.historyDate}>{new Date(swipe.createdAt).toLocaleDateString()}</Text>
                            </View>
                            <View style={[styles.historyBadge, swipe.direction === 'RIGHT' ? styles.badgeLike : styles.badgeNope]}>
                                <Text style={styles.historyBadgeText}>{swipe.direction === 'RIGHT' ? 'LIKE' : 'NOPE'}</Text>
                            </View>
                        </View>
                    ))}
                    {history.length === 0 && (
                        <View style={styles.center}>
                            <Text style={styles.emptyText}>No history yet</Text>
                        </View>
                    )}
                </ScrollView>
            </SafeAreaView>
        );
    }

    if (showMatches) {
        return (
            <SafeAreaView style={styles.matchesContainer}>
                <View style={styles.matchesHeader}>
                    <TouchableOpacity onPress={() => setShowMatches(false)}>
                        <Icon source="arrow-left" size={28} color="#007AFF" />
                    </TouchableOpacity>
                    <Text style={styles.matchesTitle}>Matches</Text>
                    <View style={{ width: 28 }} />
                </View>

                <ScrollView contentContainerStyle={styles.matchesList}>
                    <Text style={styles.sectionTitle}>New Matches</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.newMatchesRow}>
                        {matches.map(match => (
                            <TouchableOpacity key={match.id} style={styles.newMatchItem}>
                                <Image
                                    source={match.profile.user?.avatar ? { uri: match.profile.user.avatar } : require('../../assets/splash-icon.png')}
                                    style={styles.newMatchAvatar}
                                />
                                <Text style={styles.newMatchName} numberOfLines={1}>{match.profile.user?.name || 'User'}</Text>
                            </TouchableOpacity>
                        ))}
                        {matches.length === 0 && <Text style={styles.emptyText}>No new matches</Text>}
                    </ScrollView>

                    <Text style={styles.sectionTitle}>Messages</Text>
                    {matches.map(match => (
                        <TouchableOpacity key={match.id} style={styles.messageItem} onPress={() => handleMessage(match)}>
                            <Image
                                source={match.profile.user?.avatar ? { uri: match.profile.user.avatar } : require('../../assets/splash-icon.png')}
                                style={styles.messageAvatar}
                            />
                            <View style={styles.messageInfo}>
                                <Text style={styles.messageName}>{match.profile.user?.name || 'User'}</Text>
                                <Text style={styles.messagePreview}>Say hello! 👋</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </SafeAreaView>
        );

    }



    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.topBar}>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity onPress={onBack} style={styles.headerButton}>
                        <Icon source="arrow-left" size={24} color="#555" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => navigation.navigate('DatingProfile')} style={styles.headerButton}>
                        <Icon source="account" size={24} color="#555" />
                    </TouchableOpacity>
                </View>

                <Icon source="fire" size={32} color="#007AFF" />

                <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity onPress={() => { loadHistory(); setShowHistory(true); }} style={styles.headerButton}>
                        <Icon source="history" size={24} color="#555" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => { loadMatches(); setShowMatches(true); }} style={styles.headerButton}>
                        <Icon source="message-processing" size={24} color="#555" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Card Stack */}
            <View style={styles.deckContainer}>
                {candidates.length > currentIndex ? (
                    candidates.map((item, index) => renderCard(item, index)).reverse()
                ) : (
                    <View style={styles.center}>
                        <View style={styles.pulseCircle}>
                            <Image
                                source={profile.user?.avatar ? { uri: profile.user.avatar } : require('../../assets/splash-icon.png')}
                                style={styles.pulseAvatar}
                            />
                        </View>
                        <Text style={styles.emptyText}>There's no one new around you.</Text>
                        <TouchableOpacity style={styles.refreshButton} onPress={async () => {
                            setLoading(true);
                            await apiFetch('/dating/reset', { method: 'POST' });
                            loadCandidates();
                            setLoading(false);
                        }}>
                            <Text style={styles.refreshButtonText}>Refresh Candidates</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.refreshButton, { marginTop: 10, backgroundColor: '#F0F0F0' }]} onPress={() => navigation.navigate('DatingProfileEdit')}>
                            <Text style={[styles.refreshButtonText, { color: '#666' }]}>Edit Preferences</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsContainer}>
                <TouchableOpacity style={styles.actionButtonSmall} onPress={loadCandidates}>
                    <Icon source="refresh" size={24} color="#F5BF26" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButtonLarge} onPress={() => forceSwipe('LEFT')}>
                    <Icon source="close" size={32} color="#007AFF" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButtonSmall} onPress={() => {
                    // Super Like / Star implementation
                    // For now, treat as a special like
                    forceSwipe('RIGHT');
                }}>
                    <Icon source="star" size={24} color="#25C3FA" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButtonLarge} onPress={() => forceSwipe('RIGHT')}>
                    <Icon source="heart" size={32} color="#4CD964" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButtonSmall} onPress={() => {
                    // Boost / Lightning implementation
                    Alert.alert("Boost", "Boost feature coming soon!");
                }}>
                    <Icon source="lightning-bolt" size={24} color="#A755F7" />
                </TouchableOpacity>
            </View>

            {/* Match Modal */}
            <Modal visible={!!newMatch} transparent animationType="slide">
                <View style={styles.matchOverlay}>
                    <Text style={styles.matchTitle}>It's a Match!</Text>
                    <Text style={styles.matchSubtitle}>You and {newMatch?.user?.name} like each other.</Text>

                    <View style={styles.matchAvatarsRow}>
                        <Image
                            source={profile.user?.avatar ? { uri: profile.user.avatar } : require('../../assets/splash-icon.png')}
                            style={styles.matchAvatarLarge}
                        />
                        <Image
                            source={newMatch?.user?.avatar ? { uri: newMatch.user.avatar } : require('../../assets/splash-icon.png')}
                            style={styles.matchAvatarLarge}
                        />
                    </View>

                    <TouchableOpacity style={styles.matchButtonPrimary} onPress={() => handleMessage(newMatch)}>
                        <Text style={styles.matchButtonText}>Send a Message</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.matchButtonSecondary} onPress={() => setNewMatch(null)}>
                        <Text style={styles.matchButtonTextSecondary}>Keep Swiping</Text>
                    </TouchableOpacity>
                </View>
            </Modal>

            {/* Profile Detail Modal */}
            <Modal visible={showProfileDetail} animationType="slide" presentationStyle="pageSheet">
                {selectedCandidate && (
                    <ScrollView style={styles.detailContainer}>
                        <Image
                            source={{ uri: JSON.parse(selectedCandidate.photos || '[]')[0] || selectedCandidate.user?.avatar }}
                            style={styles.detailImage}
                        />
                        <View style={styles.detailContent}>
                            <Text style={styles.detailName}>{selectedCandidate.user?.name}, 20</Text>
                            <Text style={styles.detailBio}>{selectedCandidate.bio}</Text>

                            <View style={styles.detailSection}>
                                <Text style={styles.detailSectionTitle}>Course</Text>
                                <Text style={styles.detailText}>{selectedCandidate.user?.course}</Text>
                            </View>

                            <View style={styles.detailSection}>
                                <Text style={styles.detailSectionTitle}>Year</Text>
                                <Text style={styles.detailText}>{selectedCandidate.user?.year}</Text>
                            </View>

                            <TouchableOpacity style={styles.closeDetailButton} onPress={() => setShowProfileDetail(false)}>
                                <Text style={styles.closeDetailText}>Close Profile</Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                )}
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: 'transparent' }, // Transparent to let gradient show
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

    // Header
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 10 : 30,
        paddingBottom: 10,
    },
    headerButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3
    },

    // Deck
    deckContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
        marginBottom: 20
    },
    cardContainer: {
        position: 'absolute',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        borderRadius: 32, // Match ModernCard
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
    },
    card: {
        flex: 1,
        borderRadius: 32,
        overflow: 'hidden',
        backgroundColor: '#FFF', // Keep card white for content contrast
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.5)'
    },
    cardImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover'
    },
    // ... (indicators, gradient, content, tags, overlays remain same)

    // Actions
    actionsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
        paddingBottom: 100,
        paddingHorizontal: 10,
        marginBottom: 0
    },
    actionButtonSmall: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(255,255,255,0.8)', // Glassy
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        borderWidth: 1,
        borderColor: '#FFF'
    },
    actionButtonLarge: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: 'rgba(255,255,255,0.9)', // Glassy
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 6,
        borderWidth: 1,
        borderColor: '#FFF'
    },

    // Setup
    setupContainer: { padding: 30, flexGrow: 1, justifyContent: 'center' },
    setupTitle: { fontSize: 32, fontWeight: '800', marginBottom: 10, color: '#007AFF' },
    setupSubtitle: { fontSize: 18, color: '#666', marginBottom: 40 },
    formGroup: { marginBottom: 24 },
    label: { fontSize: 16, fontWeight: '700', marginBottom: 12, color: '#333' },
    input: {
        backgroundColor: '#F5F5F5',
        padding: 16,
        borderRadius: 12,
        fontSize: 16,
        minHeight: 100,
        textAlignVertical: 'top'
    },
    row: { flexDirection: 'row', gap: 10 },
    optionBtn: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 30,
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#DDD',
        alignItems: 'center'
    },
    optionBtnActive: {
        backgroundColor: '#FFF',
        borderColor: '#007AFF',
        borderWidth: 2
    },
    optionText: { fontWeight: '600', color: '#666' },
    optionTextActive: { color: '#007AFF' },
    createButton: { marginTop: 20, borderRadius: 30, overflow: 'hidden' },
    gradientButton: { paddingVertical: 16, alignItems: 'center' },
    createButtonText: { color: '#FFF', fontSize: 18, fontWeight: '700' },

    // Matches Screen
    matchesContainer: { flex: 1, backgroundColor: '#FFF' },
    matchesHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0'
    },
    matchesTitle: { fontSize: 18, fontWeight: '700', color: '#007AFF' },
    matchesList: { padding: 16 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: '#007AFF', marginBottom: 12, marginTop: 10 },
    newMatchesRow: { flexDirection: 'row', marginBottom: 24 },
    newMatchItem: { marginRight: 16, alignItems: 'center', width: 70 },
    newMatchAvatar: { width: 70, height: 70, borderRadius: 35, marginBottom: 6 },
    newMatchName: { fontSize: 12, fontWeight: '600', color: '#333' },
    messageItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    messageAvatar: { width: 60, height: 60, borderRadius: 30, marginRight: 16 },
    messageInfo: { flex: 1 },
    messageName: { fontSize: 16, fontWeight: '700', color: '#333' },
    messagePreview: { fontSize: 14, color: '#999' },

    // Match Modal
    matchOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.95)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 30
    },
    matchTitle: { fontSize: 48, fontWeight: '800', color: '#4CD964', fontStyle: 'italic', marginBottom: 10 },
    matchSubtitle: { fontSize: 16, color: '#FFF', marginBottom: 40 },
    matchAvatarsRow: { flexDirection: 'row', gap: 20, marginBottom: 50 },
    matchAvatarLarge: { width: 120, height: 120, borderRadius: 60, borderWidth: 4, borderColor: '#FFF' },
    matchButtonPrimary: {
        width: '100%',
        backgroundColor: '#FFF',
        paddingVertical: 16,
        borderRadius: 30,
        alignItems: 'center',
        marginBottom: 16
    },
    matchButtonText: { color: '#007AFF', fontSize: 16, fontWeight: '700' },
    matchButtonSecondary: { padding: 10 },
    matchButtonTextSecondary: { color: '#FFF', fontSize: 16, fontWeight: '600' },

    // Empty State
    pulseCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(0, 122, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20
    },
    pulseAvatar: { width: 60, height: 60, borderRadius: 30 },
    refreshButton: {
        marginTop: 20,
        paddingHorizontal: 24,
        paddingVertical: 12,
        backgroundColor: '#FFF',
        borderRadius: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3
    },
    refreshButtonText: { color: '#007AFF', fontWeight: '600' },

    // Detail Modal
    detailContainer: { flex: 1, backgroundColor: '#FFF' },
    detailImage: { width: '100%', height: 400, resizeMode: 'cover' },
    detailContent: { padding: 20 },
    detailName: { fontSize: 32, fontWeight: '700', color: '#333', marginBottom: 8 },
    detailBio: { fontSize: 16, color: '#666', lineHeight: 24, marginBottom: 24 },
    detailSection: { marginBottom: 20 },
    detailSectionTitle: { fontSize: 14, fontWeight: '700', color: '#999', marginBottom: 4, textTransform: 'uppercase' },
    detailText: { fontSize: 18, color: '#333', fontWeight: '500' },
    closeDetailButton: {
        marginTop: 20,
        paddingVertical: 16,
        backgroundColor: '#F0F0F0',
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 40
    },
    closeDetailText: { fontSize: 16, fontWeight: '700', color: '#333' },

    // History Styles
    historyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0'
    },
    historyAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: 12
    },
    historyInfo: {
        flex: 1
    },
    historyName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000'
    },
    historyDate: {
        fontSize: 12,
        color: '#999'
    },
    historyBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1
    },
    badgeLike: {
        backgroundColor: 'rgba(76, 217, 100, 0.1)',
        borderColor: '#4CD964'
    },
    badgeNope: {
        backgroundColor: 'rgba(254, 60, 114, 0.1)',
        borderColor: '#FE3C72'
    },
    historyBadgeText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#000'
    }
});

export default DatingView;
