import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { Icon } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

const DatingGuidelinesModal = ({ visible, onClose }) => {
    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <LinearGradient
                        colors={['#007AFF', '#00C6FF']}
                        style={styles.header}
                    >
                        <Text style={styles.headerTitle}>Community Guidelines</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Icon source="close" size={24} color="#FFF" />
                        </TouchableOpacity>
                    </LinearGradient>

                    <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                        <Text style={styles.introText}>
                            Welcome to Uniloop Dating! Our community is built on trust, respect, and genuine connections.
                            Please read our guidelines to ensure a safe and positive experience for everyone.
                        </Text>

                        <GuidelineSection
                            icon="hand-heart"
                            title="Respect Everyone"
                            text="Treat all members with dignity and respect. We have zero tolerance for harassment, hate speech, bullying, or discrimination of any kind."
                        />

                        <GuidelineSection
                            icon="shield-check"
                            title="Safety First"
                            text="Prioritize your safety. Never share financial information, passwords, or your exact location with people you don't know well. Meet in public places for first dates."
                        />

                        <GuidelineSection
                            icon="account-heart"
                            title="Genuine Connections"
                            text="Use Uniloop to find friends, study partners, or dates. This platform is for meaningful interactions, not for solicitation, spam, or unethical activities."
                        />

                        <GuidelineSection
                            icon="camera-off"
                            title="Appropriate Content"
                            text="Keep it clean. Nudity, sexually explicit content, and violent imagery are strictly prohibited in photos and chats."
                        />

                        <GuidelineSection
                            icon="account-check"
                            title="Be Authentic"
                            text="Be yourself! Do not impersonate others or provide false information. Authentic profiles lead to better matches."
                        />

                        <GuidelineSection
                            icon="alert-circle"
                            title="Report Violations"
                            text="If you see behavior that violates these guidelines, please report it immediately. Your reports help us keep the community safe."
                        />

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>
                                Violation of these guidelines may result in account suspension or permanent ban.
                            </Text>
                        </View>

                        <TouchableOpacity style={styles.agreeButton} onPress={onClose}>
                            <Text style={styles.agreeButtonText}>I UNDERSTAND</Text>
                        </TouchableOpacity>

                        <View style={{ height: 40 }} />
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

const GuidelineSection = ({ icon, title, text }) => (
    <View style={styles.section}>
        <View style={styles.iconContainer}>
            <Icon source={icon} size={28} color="#007AFF" />
        </View>
        <View style={styles.textContainer}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <Text style={styles.sectionText}>{text}</Text>
        </View>
    </View>
);

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFF',
        height: '90%',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        overflow: 'hidden',
    },
    header: {
        padding: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#FFF',
    },
    closeButton: {
        padding: 5,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 15,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 24,
    },
    introText: {
        fontSize: 16,
        color: '#555',
        lineHeight: 24,
        marginBottom: 30,
        textAlign: 'center',
    },
    section: {
        flexDirection: 'row',
        marginBottom: 24,
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(0, 122, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    textContainer: {
        flex: 1,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#333',
        marginBottom: 6,
    },
    sectionText: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
    footer: {
        marginTop: 20,
        marginBottom: 30,
        padding: 16,
        backgroundColor: '#FFF5F5',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FFE0E0',
    },
    footerText: {
        fontSize: 14,
        color: '#D32F2F',
        textAlign: 'center',
        fontWeight: '600',
    },
    agreeButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 16,
        borderRadius: 30,
        alignItems: 'center',
        shadowColor: "#007AFF",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    agreeButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 1,
    }
});

export default DatingGuidelinesModal;
