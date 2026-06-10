import React from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { BlurView } from 'expo-blur';

const ModernCard = ({ children, style, onPress, variant = 'default' }) => {
    const Container = onPress ? TouchableOpacity : View;
    const isGlass = variant === 'glass';

    if (isGlass) {
        const GlassContainer = onPress ? TouchableOpacity : BlurView;

        if (onPress) {
            return (
                <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={[styles.glassCardContainer, style]}>
                    <BlurView intensity={80} tint="light" style={styles.glassCardContent}>
                        {children}
                    </BlurView>
                </TouchableOpacity>
            );
        }

        return (
            <BlurView intensity={80} tint="light" style={[styles.glassCard, style]}>
                {children}
            </BlurView>
        );
    }

    return (
        <Container onPress={onPress} activeOpacity={0.7} style={[styles.card, style]}>
            {children}
        </Container>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#EAEAEA',
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    glassCard: {
        borderRadius: 24, // Slightly smaller than AuthFlow's 32 for general cards
        padding: 16,
        marginBottom: 12,
        overflow: 'hidden',
        backgroundColor: 'rgba(255, 255, 255, 0.4)', // Lighter opacity
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.6)', // Lighter border
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1, // Increased shadow opacity
        shadowRadius: 12, // Increased shadow radius
    },
    glassCardContainer: {
        borderRadius: 24,
        marginBottom: 12,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        backgroundColor: 'transparent',
    },
    glassCardContent: {
        padding: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.4)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.6)',
    }
});

export default ModernCard;
