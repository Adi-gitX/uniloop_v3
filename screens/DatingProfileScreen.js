import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Alert, Dimensions, Animated } from 'react-native';
import { Icon } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { apiFetch } from '../src/services/api';
import ScreenWrapper from '../components/ui/ScreenWrapper';
import DatingGuidelinesModal from '../components/dating/DatingGuidelinesModal';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

const GUIDELINES = [
    {
        title: "Community Guidelines",
        text: "Uniloop Dating is for making genuine connections. Use it to find friends, partners, or just have fun meeting new people."
    },
    {
        title: "Be Respectful",
        text: "Treat everyone with kindness and respect. Harassment, hate speech, and bullying are strictly prohibited."
    },
    {
        title: "Stay Safe",
        text: "Protect your personal information. Never share financial details or private addresses with strangers."
    },
    {
        title: "Honesty Matters",
        text: "Be yourself! Authentic profiles lead to better matches and more meaningful connections."
    },
    {
        title: "Report Bad Behavior",
        text: "If you see something inappropriate, please report it. Help us keep the community safe for everyone."
    }
];

const DatingProfileScreen = () => {
    const navigation = useNavigation();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentGuideline, setCurrentGuideline] = useState(0);
    const [showGuidelines, setShowGuidelines] = useState(false);
    const fadeAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        loadProfile();

        // Carousel Timer
        const interval = setInterval(() => {
            Animated.sequence([
                Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
                Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true })
            ]).start();

            setTimeout(() => {
                setCurrentGuideline(prev => (prev + 1) % GUIDELINES.length);
            }, 300);
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    const loadProfile = async () => {
        setLoading(true);
        try {
            const res = await apiFetch('/dating/profile');
            if (res.ok && res.data) {
                setProfile(res.data);
            }
        } catch (error) {
            console.error("Failed to load profile", error);
        } finally {
            setLoading(false);
        }
    };

    const getAvatar = () => {
        if (profile?.photos) {
            try {
                const photos = JSON.parse(profile.photos);
                if (photos.length > 0) return { uri: photos[0] };
            } catch (e) { }
        }
        return profile?.user?.avatar ? { uri: profile.user.avatar } : require('../assets/splash-icon.png');
    };

    const getAge = () => {
        if (!profile?.birthDate) return 18; // Default
        const birthDate = new Date(profile.birthDate);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    const calculateCompletion = () => {
        if (!profile) return 0;
        let score = 0;

        // Basic Info (20%)
        if (profile.gender) score += 10;
        if (profile.preference) score += 10;

        // Photos (30%)
        let photoCount = 0;
        try { photoCount = JSON.parse(profile.photos || '[]').length; } catch (e) { }
        if (photoCount >= 1) score += 10;
        if (photoCount >= 3) score += 10;
        if (photoCount >= 6) score += 10;

        // Bio (20%)
        if (profile.bio && profile.bio.length > 10) score += 20;

        // Passions (20%)
        let passionCount = 0;
        try { passionCount = JSON.parse(profile.passions || '[]').length; } catch (e) { }
        if (passionCount >= 3) score += 20;

        // Birth Date (10%)
        if (profile.birthDate) score += 10;

        return Math.min(score, 100);
    };

    const completion = calculateCompletion();
    const age = getAge();

    // Calculate progress ring rotation based on completion
    // 100% = 360deg, but we want to show a partial ring. 
    // Let's just use the completion percentage for the text and maybe a visual indicator if possible.
    // For now, we'll keep the static ring style but maybe update color based on completion?
    // Or just keep the text accurate.

    return (
        <ScreenWrapper background="default" style={{ backgroundColor: '#F5F7FA' }}>
            <ScrollView contentContainerStyle={styles.container}>

                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Icon source="arrow-left" size={28} color="#333" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Profile</Text>
                    <View style={{ width: 28 }} />
                </View>

                {/* Profile Avatar Section */}
                <View style={styles.profileSection}>
                    <View style={styles.avatarContainer}>
                        {/* Progress Ring Background */}
                        <View style={[styles.progressRingBg, { borderTopColor: completion === 100 ? '#00C6FF' : '#007AFF', borderRightColor: completion > 50 ? '#007AFF' : '#E0E0E0' }]} />

                        {/* Avatar */}
                        <Image source={getAvatar()} style={styles.avatar} />

                        {/* Completion Badge */}
                        <LinearGradient
                            colors={['#007AFF', '#00C6FF']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.completionBadge}
                        >
                            <Text style={styles.completionText}>{completion}% complete</Text>
                        </LinearGradient>
                    </View>

                    <View style={styles.nameContainer}>
                        <Text style={styles.name}>
                            {profile?.user?.name || 'User'}, {age}
                        </Text>
                        <Icon source="check-decagram" size={20} color="#007AFF" />
                    </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionsRow}>
                    <TouchableOpacity style={styles.actionButton} onPress={() => Alert.alert("Settings", "Settings coming soon")}>
                        <View style={styles.actionIconCircle}>
                            <Icon source="cog" size={24} color="#666" />
                        </View>
                        <Text style={styles.actionLabel}>Settings</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButtonMain} onPress={() => navigation.navigate('DatingProfileEdit')}>
                        <View style={styles.actionIconCircleMain}>
                            <Icon source="pencil" size={32} color="#000" />
                        </View>
                        <Text style={styles.actionLabelMain}>Edit profile</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('DatingProfileEdit')}>
                        <View style={styles.actionIconCircle}>
                            <Icon source="camera" size={24} color="#FFF" />
                            <View style={[styles.absoluteFill, { backgroundColor: '#007AFF', borderRadius: 30, opacity: 1, zIndex: -1 }]} />
                            <View style={styles.plusBadge}>
                                <Icon source="plus" size={12} color="#FFF" />
                            </View>
                        </View>
                        <Text style={styles.actionLabel}>Add media</Text>
                    </TouchableOpacity>
                </View>

                {/* Community Guidelines Carousel */}
                <BlurView intensity={40} tint="dark" style={styles.premiumCard}>
                    <View style={styles.premiumContent}>
                        <Animated.View style={{ opacity: fadeAnim, alignItems: 'center' }}>
                            <Text style={styles.premiumTitle}>{GUIDELINES[currentGuideline].title}</Text>
                            <Text style={styles.premiumSubtitle}>{GUIDELINES[currentGuideline].text}</Text>
                        </Animated.View>

                        <View style={styles.dotsRow}>
                            {GUIDELINES.map((_, index) => (
                                <View
                                    key={index}
                                    style={[styles.dot, currentGuideline === index && styles.dotActive]}
                                />
                            ))}
                        </View>

                        <TouchableOpacity style={styles.premiumButton} onPress={() => setShowGuidelines(true)}>
                            <LinearGradient
                                colors={['#007AFF', '#00C6FF']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.gradientButton}
                            >
                                <Text style={styles.premiumButtonText}>READ GUIDELINES</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </BlurView>

                <View style={{ height: 40 }} />

            </ScrollView>

            <DatingGuidelinesModal
                visible={showGuidelines}
                onClose={() => setShowGuidelines(false)}
            />
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingBottom: 40,
        alignItems: 'center'
    },
    header: {
        width: '100%',
        paddingTop: 20,
        paddingBottom: 10,
        backgroundColor: '#F5F7FA',
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#333'
    },
    profileSection: {
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 30
    },
    avatarContainer: {
        width: 160,
        height: 160,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16
    },
    progressRingBg: {
        position: 'absolute',
        width: 160,
        height: 160,
        borderRadius: 80,
        borderWidth: 4,
        borderColor: '#E0E0E0',
        borderTopColor: '#007AFF', // Fake progress
        borderRightColor: '#007AFF',
        transform: [{ rotate: '-45deg' }]
    },
    avatar: {
        width: 140,
        height: 140,
        borderRadius: 70,
        borderWidth: 4,
        borderColor: '#FFF'
    },
    completionBadge: {
        position: 'absolute',
        bottom: -10,
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 20,
        elevation: 4,
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6
    },
    completionText: {
        color: '#FFF',
        fontWeight: '700',
        fontSize: 12
    },
    nameContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 10
    },
    name: {
        fontSize: 24,
        fontWeight: '700',
        color: '#333'
    },
    actionsRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
        gap: 30,
        marginBottom: 50
    },
    actionButton: {
        alignItems: 'center',
        gap: 8
    },
    actionButtonMain: {
        alignItems: 'center',
        gap: 8,
        marginBottom: 10
    },
    actionIconCircle: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2
    },
    actionIconCircleMain: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
        borderWidth: 1,
        borderColor: '#F5F5F5'
    },
    absoluteFill: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
    },
    editBadge: {
        position: 'absolute',
        top: 15,
        right: 18,
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#FFF', // White badge for contrast
        borderWidth: 2,
        borderColor: '#007AFF'
    },
    plusBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#007AFF'
    },
    actionLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#666'
    },
    actionLabelMain: {
        fontSize: 14,
        fontWeight: '700',
        color: '#333'
    },
    premiumCard: {
        width: width - 40,
        borderRadius: 24,
        padding: 24,
        alignItems: 'center',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        backgroundColor: 'rgba(30, 30, 30, 0.6)', // Dark Grey Glass
    },
    premiumContent: {
        alignItems: 'center',
        width: '100%'
    },
    premiumTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#FFF',
        marginBottom: 8,
        letterSpacing: 0.5,
        textAlign: 'center'
    },
    premiumSubtitle: {
        fontSize: 14,
        color: '#CCC',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20,
        height: 60
    },
    dotsRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 24
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.2)'
    },
    dotActive: {
        backgroundColor: '#FFF'
    },
    premiumButton: {
        borderRadius: 25,
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4
    },
    gradientButton: {
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center'
    },
    premiumButtonText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFF',
        letterSpacing: 0.5
    }
});

export default DatingProfileScreen;
