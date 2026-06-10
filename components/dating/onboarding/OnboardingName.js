import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { Icon } from 'react-native-paper';

const OnboardingName = ({ value, onChange, onNext }) => {
    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <View style={styles.content}>
                <Text style={styles.title}>My first name is</Text>

                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={onChange}
                    placeholder="Name"
                    autoFocus
                    placeholderTextColor="#CCC"
                />

                <Text style={styles.hint}>This is how it will appear in Uniloop.</Text>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.button, !value && styles.buttonDisabled]}
                    onPress={onNext}
                    disabled={!value}
                >
                    <Text style={styles.buttonText}>Continue</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 32,
        paddingTop: 40
    },
    content: {
        flex: 1
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        color: '#333',
        marginBottom: 32
    },
    input: {
        fontSize: 20,
        borderBottomWidth: 2,
        borderBottomColor: '#333',
        paddingVertical: 8,
        marginBottom: 16,
        color: '#333'
    },
    hint: {
        fontSize: 14,
        color: '#666'
    },
    footer: {
        paddingVertical: 24,
        paddingBottom: 80
    },
    button: {
        backgroundColor: '#007AFF',
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#007AFF",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4
    },
    buttonDisabled: {
        backgroundColor: '#CCC',
        shadowOpacity: 0
    },
    buttonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700'
    }
});

export default OnboardingName;
