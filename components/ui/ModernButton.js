import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';

const ModernButton = ({ title, onPress, variant = 'primary', loading = false, style, textStyle }) => {
    const getBackgroundColor = () => {
        switch (variant) {
            case 'primary': return '#000000'; // Black button for primary action
            case 'secondary': return '#F5F5F5';
            case 'outline': return 'transparent';
            case 'danger': return '#FF4545';
            default: return '#000000';
        }
    };

    const getTextColor = () => {
        switch (variant) {
            case 'primary': return '#FFFFFF';
            case 'secondary': return '#000000';
            case 'outline': return '#000000';
            case 'danger': return '#FFFFFF';
            default: return '#FFFFFF';
        }
    };

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={loading}
            style={[
                styles.button,
                { backgroundColor: getBackgroundColor() },
                variant === 'outline' && styles.outlineButton,
                style
            ]}
        >
            {loading ? (
                <ActivityIndicator color={getTextColor()} />
            ) : (
                <Text style={[styles.text, { color: getTextColor() }, textStyle]}>
                    {title}
                </Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    outlineButton: {
        borderWidth: 1,
        borderColor: '#EAEAEA',
        shadowOpacity: 0,
        elevation: 0,
    },
    text: {
        fontSize: 15,
        fontWeight: '600',
        letterSpacing: -0.3,
    },
});

export default ModernButton;
