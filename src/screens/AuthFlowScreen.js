import React, { useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  ImageBackground,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as Google from "expo-auth-session/providers/google";
import * as AppleAuthentication from "expo-apple-authentication";
import authService from "../services/auth";
import useVerificationStore from "../../stores/useVerificationStore";

const { height } = Dimensions.get("window");
const SHEET_HEIGHT = Math.round(height * 0.78);

const AuthFlowScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { mode = "login" } = route.params || {};

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.98)).current;
  const translateY = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const backdrop = useRef(new Animated.Value(0)).current;
  const { updateUserData } = useVerificationStore();

  // Google Auth Hook
  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
  });

  useEffect(() => {
    if (response?.type === "success") {
      const { id_token } = response.params;
      handleGoogleSignIn(id_token);
    } else if (response?.type === "error") {
      Alert.alert("Google Sign-In Error", "Something went wrong.");
    }
  }, [response]);

  const handleGoogleSignIn = async (idToken) => {
    setLoading(true);
    try {
      await authService.handleGoogleLogin(idToken);
      navigation.replace("Main");
    } catch (e) {
      Alert.alert("Google Login Failed", e.message);
    } finally {
      setLoading(false);
    }
  };

  const signInWithApple = async () => {
    try {
      setLoading(true);
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      await authService.handleAppleLogin(credential.identityToken, credential.nonce);
      navigation.replace("Main");
    } catch (e) {
      if (e.code === 'ERR_REQUEST_CANCELED') {
        // User canceled
      } else {
        Alert.alert("Apple Login Failed", e.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(backdrop, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        friction: 9,
        tension: 50,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(backdrop, {
        toValue: 0.55,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleAuth = async () => {
    setLoading(true);
    try {
      let resp;
      if (mode === "signup") {
        resp = await authService.signup(email, password, fullName);
      } else {
        resp = await authService.login(email, password);
      }
      // sync returned user to local store
      if (resp && resp.user) {
        updateUserData({
          fullName: resp.user.name || fullName,
          email: resp.user.email || email,
        });
      }
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.replace("Main");
    } catch (err) {
      Alert.alert("Authentication failed", err.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    Haptics.selectionAsync();
    Animated.parallel([
      Animated.timing(backdrop, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: SHEET_HEIGHT,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.97,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => navigation.goBack());
  };

  return (
    <View style={styles.root}>
      <ImageBackground
        source={require("../../assets/starter.jpg")}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      {/* backdrop blur/dim */}
      <Animated.View
        style={[StyleSheet.absoluteFill, { opacity: backdrop }]}
        pointerEvents={"none"}
      >
        <BlurView intensity={95} tint="light" style={StyleSheet.absoluteFill} />
      </Animated.View>

      {/* Pressable area above the sheet to dismiss (covers only the top gap) */}
      <Pressable
        style={[styles.backdropPressable, { height: height - SHEET_HEIGHT }]}
        onPress={handleClose}
      />

      {/* The sheet itself */}
      <Animated.View
        style={[
          styles.sheet,
          {
            height: SHEET_HEIGHT,
            opacity: fadeAnim,
            transform: [{ translateY }, { scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.handleWrapper}>
          <View style={styles.handle} />
        </View>

        <View style={styles.content}>
          <Image
            source={require("../../assets/splash-icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Log in or sign up</Text>
          <Text style={styles.subtitle}>
            You’ll get smarter responses and can collaborate with others on
            Uniloop.
          </Text>

          {mode === "signup" && (
            <TextInput
              placeholder="Full name"
              value={fullName}
              onChangeText={setFullName}
              style={styles.input}
              placeholderTextColor="rgba(0,0,0,0.4)"
            />
          )}
          <TextInput
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor="rgba(0,0,0,0.4)"
          />
          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
            placeholderTextColor="rgba(0,0,0,0.4)"
          />

          <TouchableOpacity
            style={[styles.primaryButton, loading && { opacity: 0.8 }]}
            onPress={handleAuth}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>Continue</Text>
            )}
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.line} />
            <Text style={styles.orText}>OR</Text>
            <View style={styles.line} />
          </View>

          <TouchableOpacity
            style={[styles.altButton, styles.google]}
            onPress={() => {
              setLoading(true);
              promptAsync();
            }}
            disabled={loading || !request}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.altText}>Continue with Google</Text>
            )}
          </TouchableOpacity>

          {Platform.OS === 'ios' && (
            <TouchableOpacity
              style={[styles.altButton, styles.apple]}
              onPress={signInWithApple}
            >
              <Text style={[styles.altText, { color: "#000" }]}>
                 Continue with Apple
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
  },
  root: {
    flex: 1,
    backgroundColor: "transparent",
  },
  backdropPressable: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    // height set dynamically so it covers only the visible gap above sheet
    zIndex: 5,
  },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "transparent",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 8,
    alignItems: "center",
    zIndex: 8,
  },
  handleWrapper: {
    width: "100%",
    alignItems: "center",
    marginBottom: 8,
  },
  handle: {
    width: 48,
    height: 5,
    borderRadius: 3,
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  content: {
    width: "88%",
    backgroundColor: "rgba(255,255,255,0.4)",
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
    paddingVertical: 40,
    paddingHorizontal: 25,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  logo: {
    width: 60,
    height: 60,
    marginBottom: 15,
  },
  title: {
    fontSize: 21,
    fontWeight: "700",
    color: "#000",
  },
  subtitle: {
    fontSize: 14,
    color: "rgba(0,0,0,0.6)",
    textAlign: "center",
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  input: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
    padding: 14,
    marginBottom: 10,
    color: "#000",
  },
  primaryButton: {
    width: "100%",
    backgroundColor: "#000",
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 10,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 22,
    width: "100%",
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(0,0,0,0.1)",
  },
  orText: {
    color: "rgba(0,0,0,0.5)",
    marginHorizontal: 10,
    fontSize: 13,
  },
  altButton: {
    width: "100%",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 12,
  },
  google: {
    width: "88%",
    backgroundColor: "rgba(255,255,255,0.94)",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
  },
  apple: {
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  altText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
  },
});

export default AuthFlowScreen;
