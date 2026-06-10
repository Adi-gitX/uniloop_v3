import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Image,
    Alert,
    ActivityIndicator,
    Platform
} from "react-native";
import { Icon } from "react-native-paper";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from 'expo-linear-gradient';
import ScreenWrapper from "../components/ui/ScreenWrapper";
import ModernHeader from "../components/ui/ModernHeader";
import ModernButton from "../components/ui/ModernButton";
import { apiFetch } from "../src/services/api";

const DatingProfileEditScreen = ({ navigation }) => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Form State
    const [bio, setBio] = useState('');
    const [gender, setGender] = useState('MALE');
    const [preference, setPreference] = useState('FEMALE');
    const [photos, setPhotos] = useState([]);

    // New Fields
    const [day, setDay] = useState('');
    const [month, setMonth] = useState('');
    const [year, setYear] = useState('');
    const [passions, setPassions] = useState([]);

    const AVAILABLE_PASSIONS = [
        "Travel", "Music", "Foodie", "Gym", "Art", "Tech", "Gaming",
        "Movies", "Books", "Nature", "Photography", "Dancing", "Cooking",
        "Fashion", "Pets", "Politics"
    ];

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        setLoading(true);
        try {
            const res = await apiFetch('/dating/profile');
            if (res.ok && res.data) {
                setBio(res.data.bio || '');
                setGender(res.data.gender || 'MALE');
                setPreference(res.data.preference || 'FEMALE');

                if (res.data.birthDate) {
                    const date = new Date(res.data.birthDate);
                    setDay(date.getDate().toString());
                    setMonth((date.getMonth() + 1).toString());
                    setYear(date.getFullYear().toString());
                }

                try {
                    setPhotos(JSON.parse(res.data.photos || '[]'));
                } catch (e) { setPhotos([]); }

                try {
                    setPassions(JSON.parse(res.data.passions || '[]'));
                } catch (e) { setPassions([]); }
            }
        } catch (error) {
            console.error("Failed to load profile", error);
            Alert.alert("Error", "Failed to load profile");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!bio.trim()) return Alert.alert("Error", "Please enter a bio");
        if (!day || !month || !year) return Alert.alert("Error", "Please enter your birth date");

        setSaving(true);
        try {
            const birthDate = new Date(`${year}-${month}-${day}`);

            const res = await apiFetch('/dating/profile', {
                method: 'POST',
                body: JSON.stringify({
                    bio,
                    gender,
                    preference,
                    photos,
                    passions,
                    birthDate: birthDate.toISOString()
                })
            });

            if (res.ok) {
                Alert.alert("Success", "Profile updated successfully", [
                    { text: "OK", onPress: () => navigation.goBack() }
                ]);
            } else {
                Alert.alert("Error", "Failed to update profile");
            }
        } catch (error) {
            console.error("Failed to save profile", error);
            Alert.alert("Error", "Failed to save profile");
        } finally {
            setSaving(false);
        }
    };

    const pickImage = async () => {
        if (photos.length >= 6) return Alert.alert("Limit Reached", "Max 6 photos allowed.");

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [3, 4],
            quality: 0.8,
        });

        if (!result.canceled) {
            setPhotos([...photos, result.assets[0].uri]);
        }
    };

    const removePhoto = (index) => {
        const newPhotos = [...photos];
        newPhotos.splice(index, 1);
        setPhotos(newPhotos);
    };

    const togglePassion = (passion) => {
        if (passions.includes(passion)) {
            setPassions(passions.filter(p => p !== passion));
        } else {
            if (passions.length >= 5) return Alert.alert("Limit", "Select up to 5 passions");
            setPassions([...passions, passion]);
        }
    };

    if (loading) {
        return (
            <ScreenWrapper background="default">
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#007AFF" />
                </View>
            </ScreenWrapper>
        );
    }

    return (
        <ScreenWrapper background="default" style={{ backgroundColor: '#F5F7FA' }}>
            {/* Custom Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon source="arrow-left" size={28} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Profile</Text>
                <View style={{ width: 28 }} />
            </View>

            <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>

                {/* Photos Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Photos</Text>
                    <Text style={styles.sectionSubtitle}>Add up to 6 photos to show your best self.</Text>
                    <View style={styles.photosGrid}>
                        {photos.map((photo, index) => (
                            <View key={index} style={styles.photoItem}>
                                <Image source={{ uri: photo }} style={styles.photoImage} />
                                <TouchableOpacity style={styles.removePhotoButton} onPress={() => removePhoto(index)}>
                                    <Icon source="close" size={14} color="#FFF" />
                                </TouchableOpacity>
                            </View>
                        ))}
                        {photos.length < 6 && (
                            <TouchableOpacity style={styles.addPhotoButton} onPress={pickImage}>
                                <Icon source="plus" size={32} color="#007AFF" />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                {/* About Me */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About Me</Text>
                    <TextInput
                        style={styles.bioInput}
                        placeholder="Write something about yourself..."
                        multiline
                        value={bio}
                        onChangeText={setBio}
                        maxLength={500}
                        placeholderTextColor="#999"
                    />
                    <Text style={styles.charCount}>{bio.length}/500</Text>
                </View>

                {/* Basic Info */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Basic Info</Text>

                    <Text style={styles.label}>Birthday</Text>
                    <View style={styles.dateRow}>
                        <TextInput
                            style={[styles.dateInput, { flex: 1 }]}
                            placeholder="DD"
                            value={day}
                            onChangeText={setDay}
                            keyboardType="numeric"
                            maxLength={2}
                        />
                        <TextInput
                            style={[styles.dateInput, { flex: 1 }]}
                            placeholder="MM"
                            value={month}
                            onChangeText={setMonth}
                            keyboardType="numeric"
                            maxLength={2}
                        />
                        <TextInput
                            style={[styles.dateInput, { flex: 2 }]}
                            placeholder="YYYY"
                            value={year}
                            onChangeText={setYear}
                            keyboardType="numeric"
                            maxLength={4}
                        />
                    </View>

                    <Text style={styles.label}>I am a</Text>
                    <View style={styles.optionsRow}>
                        {['MALE', 'FEMALE'].map(g => (
                            <TouchableOpacity
                                key={g}
                                style={[styles.optionBtn, gender === g && styles.optionBtnActive]}
                                onPress={() => setGender(g)}
                            >
                                <Text style={[styles.optionText, gender === g && styles.optionTextActive]}>{g}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Passions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Passions</Text>
                    <Text style={styles.sectionSubtitle}>Select up to 5 passions.</Text>
                    <View style={styles.passionsRow}>
                        {AVAILABLE_PASSIONS.map(p => (
                            <TouchableOpacity
                                key={p}
                                style={[styles.chip, passions.includes(p) && styles.chipActive]}
                                onPress={() => togglePassion(p)}
                            >
                                <Text style={[styles.chipText, passions.includes(p) && styles.chipTextActive]}>{p}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Preferences */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Interested in</Text>
                    <View style={styles.optionsRow}>
                        {['MALE', 'FEMALE', 'EVERYONE'].map(p => (
                            <TouchableOpacity
                                key={p}
                                style={[styles.optionBtn, preference === p && styles.optionBtnActive]}
                                onPress={() => setPreference(p)}
                            >
                                <Text style={[styles.optionText, preference === p && styles.optionTextActive]}>{p}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={{ height: 20 }} />

                <ModernButton
                    title={saving ? "Saving..." : "Save Profile"}
                    onPress={handleSave}
                    disabled={saving}
                    style={styles.saveButton}
                />

                <View style={{ height: 60 }} />

            </ScrollView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    contentContainer: { padding: 20 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
        backgroundColor: '#F5F7FA'
    },
    headerTitle: { fontSize: 20, fontWeight: '700', color: '#333' },
    backButton: { padding: 5 },

    section: { marginBottom: 30 },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: '#333', marginBottom: 8 },
    sectionSubtitle: { fontSize: 14, color: '#666', marginBottom: 12 },
    label: { fontSize: 14, fontWeight: '600', color: '#555', marginBottom: 8, marginTop: 16 },

    photosGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    photoItem: { width: '30%', aspectRatio: 3 / 4, borderRadius: 12, overflow: 'hidden', position: 'relative' },
    photoImage: { width: '100%', height: '100%', resizeMode: 'cover' },
    removePhotoButton: {
        position: 'absolute', top: 6, right: 6,
        backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 10,
        width: 20, height: 20, justifyContent: 'center', alignItems: 'center'
    },
    addPhotoButton: {
        width: '30%', aspectRatio: 3 / 4, borderRadius: 12,
        borderWidth: 2, borderColor: '#007AFF', borderStyle: 'dashed',
        justifyContent: 'center', alignItems: 'center',
        backgroundColor: 'rgba(0, 122, 255, 0.05)'
    },

    bioInput: {
        backgroundColor: '#FFF', borderRadius: 16, padding: 16,
        fontSize: 16, minHeight: 120, textAlignVertical: 'top',
        borderWidth: 1, borderColor: '#EAEAEA',
        shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05, shadowRadius: 4, elevation: 2
    },
    charCount: { textAlign: 'right', color: '#999', fontSize: 12, marginTop: 6 },

    dateRow: { flexDirection: 'row', gap: 10 },
    dateInput: {
        backgroundColor: '#FFF', borderRadius: 12, padding: 14,
        fontSize: 16, textAlign: 'center',
        borderWidth: 1, borderColor: '#EAEAEA'
    },

    optionsRow: { flexDirection: 'row', gap: 10 },
    optionBtn: {
        flex: 1, paddingVertical: 14, borderRadius: 30,
        backgroundColor: '#FFF', borderWidth: 1, borderColor: '#DDD',
        alignItems: 'center'
    },
    optionBtnActive: { backgroundColor: '#FFF', borderColor: '#007AFF', borderWidth: 2 },
    optionText: { fontWeight: '600', color: '#666' },
    optionTextActive: { color: '#007AFF' },

    passionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
        paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20,
        backgroundColor: '#FFF', borderWidth: 1, borderColor: '#DDD'
    },
    chipActive: { backgroundColor: 'rgba(0, 122, 255, 0.1)', borderColor: '#007AFF' },
    chipText: { fontSize: 14, color: '#666' },
    chipTextActive: { color: '#007AFF', fontWeight: '600' },

    saveButton: {
        backgroundColor: '#007AFF', borderRadius: 30, paddingVertical: 16,
        shadowColor: "#007AFF", shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3, shadowRadius: 12, elevation: 8
    }
});

export default DatingProfileEditScreen;
