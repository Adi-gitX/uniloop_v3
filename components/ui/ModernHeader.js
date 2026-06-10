import { View, Text, TouchableOpacity, StyleSheet, Platform, Image, Animated } from 'react-native';
import { BlurView } from 'expo-blur';
import { Icon } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useRef } from 'react';
import useVerificationStore from '../../stores/useVerificationStore';
import useUIStore from '../../stores/useUIStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ModernHeader = ({ title, rightIcon, onRightPress, leftIcon, onLeftPress, showBack = false, showProfile = false, transparent = false, logo = null, compact = false }) => {
    const navigation = useNavigation();
    const { isNavBarVisible } = useUIStore();
    const { userData } = useVerificationStore();
    const translateY = useRef(new Animated.Value(0)).current;
    const insets = useSafeAreaInsets();

    useEffect(() => {
        Animated.timing(translateY, {
            toValue: isNavBarVisible ? 0 : -100, // Slide up 100px to hide
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [isNavBarVisible]);

    return (
        <Animated.View style={[styles.headerContainer, { transform: [{ translateY }] }]}>
            {transparent ? (
                <View style={[styles.blurContainer, { backgroundColor: 'transparent', borderBottomWidth: 0, paddingTop: insets.top + 5 }, compact && styles.compactContainer]}>
                    <View style={styles.contentContainer}>
                        <HeaderContent
                            title={title}
                            logo={logo}
                            rightIcon={rightIcon}
                            onRightPress={onRightPress}
                            leftIcon={leftIcon}
                            onLeftPress={onLeftPress}
                            showBack={showBack}
                            showProfile={showProfile}
                            navigation={navigation}
                            userData={userData}
                        />
                    </View>
                </View>
            ) : (
                <BlurView intensity={80} tint="light" style={[styles.blurContainer, { paddingTop: insets.top + 5 }, compact && styles.compactContainer]}>
                    <View style={styles.contentContainer}>
                        <HeaderContent
                            title={title}
                            logo={logo}
                            rightIcon={rightIcon}
                            onRightPress={onRightPress}
                            leftIcon={leftIcon}
                            onLeftPress={onLeftPress}
                            showBack={showBack}
                            showProfile={showProfile}
                            navigation={navigation}
                            userData={userData}
                        />
                    </View>
                </BlurView>
            )}
        </Animated.View>
    );
};

const HeaderContent = ({ title, logo, rightIcon, onRightPress, leftIcon, onLeftPress, showBack, showProfile, navigation, userData }) => (
    <>
        <View style={styles.leftContainer}>
            {showProfile && (
                <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.profileButton}>
                    <Image
                        source={userData?.profileImage ? { uri: userData.profileImage } : { uri: "https://i.pravatar.cc/150?img=11" }}
                        style={styles.profilePic}
                    />
                </TouchableOpacity>
            )}
            {showBack && (
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                    <Icon source="arrow-left" size={24} color="#000000" />
                </TouchableOpacity>
            )}
            {leftIcon && (
                <TouchableOpacity onPress={onLeftPress} style={styles.iconButton}>
                    <Icon source={leftIcon} size={24} color="#000000" />
                </TouchableOpacity>
            )}
            {!logo && (
                <Text style={[styles.title, (showProfile || showBack || leftIcon) && { marginLeft: 12 }]}>{title}</Text>
            )}
        </View>

        {logo && (
            <View style={styles.logoContainer}>
                <Image source={logo} style={styles.logo} resizeMode="contain" />
            </View>
        )}

        <View style={styles.rightContainer}>
            {rightIcon && (
                <TouchableOpacity onPress={onRightPress} style={styles.iconButton}>
                    <Icon source={rightIcon} size={24} color="#000000" />
                </TouchableOpacity>
            )}
        </View>
    </>
);

const styles = StyleSheet.create({
    headerContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
    },
    blurContainer: {
        paddingTop: Platform.OS === 'ios' ? 0 : 20, // Handled dynamically via style prop or we can inject it here if we change this to a function, but simpler to use inline style or just rely on the default + inset logic.
        // Actually, let's just use the inset in the component render.
        paddingBottom: 12,
        paddingHorizontal: 20,
        backgroundColor: 'rgba(255,255,255,0.95)',
    },
    compactContainer: {
        paddingTop: Platform.OS === 'ios' ? 10 : 10,
    },
    contentContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 40,
    },
    leftContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    rightContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        justifyContent: 'flex-end',
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: '#000000',
        letterSpacing: -0.5,
    },
    iconButton: {
        padding: 8,
        // Removed background color for cleaner look
    },
    profileButton: {
        marginRight: 8,
    },
    profilePic: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#E5E7EB",
    },
    logoContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        paddingTop: 4,
    },
    logo: {
        width: 32,
        height: 32,
    },
});

export default ModernHeader;
