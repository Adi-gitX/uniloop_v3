import { Alert } from 'react-native';

const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const ENV_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
// Use env preset if valid, otherwise fallback to 'ml_default'
const UPLOAD_PRESET = (ENV_PRESET && ENV_PRESET !== 'your_upload_preset_here') ? ENV_PRESET : 'ml_default';

export const uploadImageToCloudinary = async (imageUri) => {
    if (!CLOUD_NAME) {
        console.error("Cloudinary configuration missing. Please check .env file.");
        Alert.alert("Configuration Error", "Cloudinary credentials are missing.");
        return null;
    }

    if (!imageUri) return null;

    const data = new FormData();

    // Determine file type
    let filename = imageUri.split('/').pop();
    let match = /\.(\w+)$/.exec(filename);
    let type = match ? `image/${match[1]}` : `image`;

    data.append('file', { uri: imageUri, name: filename, type });
    data.append('upload_preset', UPLOAD_PRESET);

    try {
        const response = await fetch(
            `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
            {
                method: 'POST',
                body: data,
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'multipart/form-data',
                },
            }
        );

        const result = await response.json();

        if (result.secure_url) {
            return result.secure_url;
        } else {
            console.error("Cloudinary Upload Error:", result);
            Alert.alert("Upload Failed", "Failed to upload image to Cloudinary.");
            return null;
        }
    } catch (error) {
        console.error("Cloudinary Upload Exception:", error);
        Alert.alert("Upload Error", "An error occurred while uploading the image.");
        return null;
    }
};
