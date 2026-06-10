import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

// Use require for local assets to ensure bundling
const BACKGROUND_IMAGE = require('../../assets/starter.jpg');

const GlobalBackgroundLayout = ({ children }) => {
    return (
        <View style={styles.container}>
            {/* 1. Gradient Fallback (Shows while image loads) */}
            <LinearGradient
                colors={["#E0E7FF", "#F3E8FF", "#FFFFFF"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.backgroundGradient}
            />

            {/* 2. Optimized Background Image */}
            <Image
                source={BACKGROUND_IMAGE}
                style={styles.backgroundImage}
                contentFit="cover"
                transition={1000}
                cachePolicy="memory-disk"
            />

            {/* 3. Content Overlay */}
            <View style={styles.content}>
                {children}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000', // Fallback color
    },
    backgroundGradient: {
        ...StyleSheet.absoluteFillObject,
    },
    backgroundImage: {
        ...StyleSheet.absoluteFillObject,
        opacity: 1,
    },
    content: {
        flex: 1,
        backgroundColor: 'transparent',
    },
});

export default GlobalBackgroundLayout;
