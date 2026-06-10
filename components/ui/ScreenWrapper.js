import React from 'react';
import { View, StatusBar, StyleSheet, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

const ScreenWrapper = ({ children, style, background = 'default', useSafeArea = true }) => {
    const renderContent = () => (
        useSafeArea ? (
            <SafeAreaView style={styles.safeArea}>
                {children}
            </SafeAreaView>
        ) : (
            <View style={styles.safeArea}>
                {children}
            </View>
        )
    );

    if (background === 'gradient') {
        return (
            <LinearGradient
                colors={['#CFE9FF', '#B7DBFF', '#9CC7FF']}
                locations={[0, 0.5, 1]}
                style={[styles.container, style]}
            >
                <StatusBar barStyle="dark-content" />
                {renderContent()}
            </LinearGradient>
        );
    }

    if (background === 'image') {
        return (
            <ImageBackground
                source={require('../../assets/starter.jpg')}
                style={[styles.container, style]}
                resizeMode="cover"
            >
                <StatusBar barStyle="dark-content" />
                {renderContent()}
            </ImageBackground>
        );
    }

    return (
        <View style={[styles.container, style]}>
            <StatusBar barStyle="dark-content" />
            {renderContent()}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    safeArea: {
        flex: 1,
    },
});

export default ScreenWrapper;
