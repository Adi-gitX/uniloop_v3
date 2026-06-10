import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { Icon } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

const OnboardingPhotos = ({ photos = [], onChange, onNext, loading }) => {

    const pickImage = async (index) => {
        console.log("pickImage called for index:", index);
        try {
            // Request permission
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            console.log("Permission status:", status);

            if (status !== 'granted') {
                Alert.alert('Permission needed', 'Sorry, we need camera roll permissions to make this work!');
                return;
            }

            let result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [3, 4],
                quality: 0.5,
                base64: true,
            });

            if (!result.canceled) {
                const asset = result.assets[0];
                let base64 = asset.base64;

                if (!base64) {
                    try {
                        base64 = await FileSystem.readAsStringAsync(asset.uri, { encoding: FileSystem.EncodingType.Base64 });
                    } catch (e) {
                        console.log("Error reading file", e);
                        Alert.alert("Error", "Could not read image file.");
                        return;
                    }
                }

                if (base64) {
                    const newPhotos = [...photos];
                    const imageUri = `data:image/jpeg;base64,${base64}`;

                    if (index < newPhotos.length) {
                        newPhotos[index] = imageUri;
                    } else {
                        newPhotos.push(imageUri);
                    }
                    onChange(newPhotos);
                }
            }
        }
        catch (error) {
            console.error("Error in pickImage:", error);
            Alert.alert("Error", "Something went wrong opening the gallery.");
        }
    };

    const removePhoto = (index) => {
        const newPhotos = photos.filter((_, i) => i !== index);
        onChange(newPhotos);
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Add Photos</Text>
                <Text style={styles.subtitle}>Add at least 2 photos to continue.</Text>
            </View>

            <View style={styles.grid}>
                {[0, 1, 2, 3, 4, 5].map((index) => {
                    const photo = photos[index];
                    return (
                        <TouchableOpacity
                            key={index}
                            style={styles.photoBox}
                            onPress={() => !photo && pickImage(index)}
                        >
                            {photo ? (
                                <>
                                    <Image source={{ uri: photo }} style={styles.photo} />
                                    <TouchableOpacity
                                        style={styles.removeButton}
                                        onPress={() => removePhoto(index)}
                                    >
                                        <Icon source="close" size={16} color="#007AFF" />
                                    </TouchableOpacity>
                                </>
                            ) : (
                                <View style={styles.placeholder}>
                                    <Icon source="plus" size={24} color="#007AFF" />
                                </View>
                            )}
                        </TouchableOpacity>
                    );
                })}
            </View>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.button, photos.length < 2 && styles.buttonDisabled]}
                    onPress={onNext}
                    disabled={photos.length < 2 || loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFF" />
                    ) : (
                        <Text style={styles.buttonText}>Done</Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 20
    },
    header: {
        marginBottom: 24,
        paddingHorizontal: 12
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        color: '#333',
        marginBottom: 8
    },
    subtitle: {
        fontSize: 14,
        color: '#666'
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 10
    },
    photoBox: {
        width: '31%',
        aspectRatio: 0.7,
        backgroundColor: '#F0F0F0',
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#E0E0E0',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'visible',
        marginBottom: 10
    },
    photo: {
        width: '100%',
        height: '100%',
        borderRadius: 8,
        resizeMode: 'cover'
    },
    placeholder: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2
    },
    removeButton: {
        position: 'absolute',
        bottom: -8,
        right: -8,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#007AFF'
    },
    footer: {
        paddingVertical: 24,
        paddingBottom: 80,
        paddingHorizontal: 12,
        marginTop: 'auto'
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

export default OnboardingPhotos;

