import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

const PASSIONS_LIST = [
    "Harry Potter", "SoundCloud", "Spa", "Self-care", "Heavy metal",
    "House parties", "Gin & tonic", "Gymnastics", "Ludo", "Maggi",
    "Hot yoga", "Biryani", "Meditation", "Sushi", "Spotify", "Hockey",
    "Basketball", "Slam poetry", "Home workouts", "Theatre",
    "Café hopping", "Trainers", "Aquarium", "Instagram", "Hot springs",
    "Walking", "Running", "Travel", "Language exchange", "Films",
    "Guitarists", "Social development", "Gym", "Social media", "Hip hop",
    "Skincare", "J-Pop", "Cricket", "Shisha", "Freelance", "K-Pop",
    "Skateboarding", "Gospel", "Photography", "Reading", "Singing"
];

const OnboardingPassions = ({ selected = [], onChange, onNext }) => {
    const togglePassion = (passion) => {
        if (selected.includes(passion)) {
            onChange(selected.filter(p => p !== passion));
        } else {
            if (selected.length < 5) {
                onChange([...selected, passion]);
            }
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Passions</Text>
                <Text style={styles.subtitle}>Let everyone know what you're passionate about, by adding it to your profile.</Text>
            </View>

            <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
                {PASSIONS_LIST.map((passion) => {
                    const isSelected = selected.includes(passion);
                    return (
                        <TouchableOpacity
                            key={passion}
                            style={[styles.chip, isSelected && styles.chipSelected]}
                            onPress={() => togglePassion(passion)}
                        >
                            <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                                {passion}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.button, selected.length === 0 && styles.buttonDisabled]}
                    onPress={onNext}
                    disabled={selected.length === 0}
                >
                    <Text style={styles.buttonText}>Continue ({selected.length}/5)</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 32,
        paddingTop: 20
    },
    header: {
        marginBottom: 24
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        color: '#333',
        marginBottom: 12
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        paddingBottom: 20
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        backgroundColor: '#FFF'
    },
    chipSelected: {
        borderColor: '#007AFF',
        backgroundColor: '#FFF'
    },
    chipText: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500'
    },
    chipTextSelected: {
        color: '#007AFF'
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

export default OnboardingPassions;
