import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { Icon } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';

const OnboardingWelcome = ({ onNext, onBack }) => {
    return (
        <View style={styles.container}>
            {/* Header with Back Button */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Icon source="arrow-left" size={28} color="#333" />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.logoContainer}>
                    <LinearGradient
                        colors={['#007AFF', '#00C6FF']}
                        style={styles.logoCircle}
                    >
                        <Icon source="fire" size={40} color="#FFF" />
                    </LinearGradient>
                    <Text style={styles.title}>Welcome to Uniloop</Text>
                    <Text style={styles.subtitle}>Please follow these house rules.</Text>
                </View>

                <View style={styles.rulesContainer}>
                    <RuleItem
                        title="Be yourself"
                        desc="Make sure your photos, age, and bio are true to who you are."
                    />
                    <RuleItem
                        title="Stay safe"
                        desc="Don't be too quick to give out personal information."
                    />
                    <RuleItem
                        title="Play it cool"
                        desc="Respect others and treat them as you would like to be treated."
                    />
                    <RuleItem
                        title="Be proactive"
                        desc="Always report bad behavior."
                    />
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity onPress={onNext}>
                    <LinearGradient
                        colors={['#007AFF', '#00C6FF']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.button}
                    >
                        <Text style={styles.buttonText}>I Agree</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const RuleItem = ({ title, desc }) => (
    <View style={styles.ruleItem}>
        <Icon source="check" size={20} color="#007AFF" />
        <View style={styles.ruleContent}>
            <Text style={styles.ruleTitle}>{title}</Text>
            <Text style={styles.ruleDesc}>{desc}</Text>
        </View>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF'
    },
    header: {
        paddingTop: 0,
        paddingHorizontal: 20,
        paddingBottom: 10
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 20,
        backgroundColor: '#F5F5F5'
    },
    scrollContent: {
        paddingHorizontal: 32,
        paddingBottom: 100
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 20,
        marginTop: 0
    },
    logoCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: "#007AFF",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#333',
        marginBottom: 8,
        textAlign: 'center'
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        fontWeight: '500',
        textAlign: 'center'
    },
    rulesContainer: {
        marginTop: 10
    },
    ruleItem: {
        flexDirection: 'row',
        marginBottom: 28
    },
    ruleContent: {
        marginLeft: 16,
        flex: 1
    },
    ruleTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#333',
        marginBottom: 4
    },
    ruleDesc: {
        fontSize: 15,
        color: '#666',
        lineHeight: 22
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 24,
        paddingBottom: 80,
        backgroundColor: '#FFF',
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0'
    },
    button: {
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#007AFF",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4
    },
    buttonText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: '700'
    }
});

export default OnboardingWelcome;
