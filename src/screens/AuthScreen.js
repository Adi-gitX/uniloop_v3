import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Animated,
  Platform,
  Image,
  ImageBackground,
  Dimensions,
  Easing,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { BlurView } from "expo-blur";
import * as Google from "expo-auth-session/providers/google";
import * as AppleAuthentication from "expo-apple-authentication";
import authService from "../services/auth";
import api from "../services/api";

const { height } = Dimensions.get("window");

const AuthScreen = () => {
  const navigation = useNavigation();
  const slideAnim = useRef(new Animated.Value(height)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.9)).current;
  const glowAnim = useRef(new Animated.Value(0.7)).current;
  const textOpacity = useRef(new Animated.Value(1)).current;

  const [displayText, setDisplayText] = useState("");

  const [loading, setLoading] = useState(false);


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

      // credential.identityToken is the JWT
      // credential.nonce is needed for Firebase if we used a nonce (optional but recommended)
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

  const lines = [
    "Let’s collaborate●",
    "Build together●",
    "Share ideas●",
    "Grow as one●",
  ];

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: 0,
      tension: 50,
      friction: 10,
      useNativeDriver: true,
    }).start();

    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.7,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    let i = 0;
    let lineIndex = 0;

    const typeNextLine = () => {
      i = 0;
      setDisplayText("");
      Animated.timing(textOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setDisplayText("");
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });

      const interval = setInterval(() => {
        if (i < lines[lineIndex].length) {
          setDisplayText(lines[lineIndex].slice(0, i + 1));
          if (Platform.OS !== "web") Haptics.selectionAsync();
          i++;
        } else {
          clearInterval(interval);
          setTimeout(() => {
            lineIndex++;
            if (lineIndex < lines.length) typeNextLine();
          }, 1000);
        }
      }, 110);
    };

    typeNextLine();
  }, []);

  return (
    <ImageBackground
      source={require("../../assets/starter.jpg")}
      resizeMode="cover"
      style={styles.background}
    >
      <Pressable
        style={styles.closeButton}
        onPress={() => navigation.goBack()}
        accessibilityLabel="Close"
        hitSlop={8}
      >
        <Text style={styles.closeText}>×</Text>
      </Pressable>

      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        <Animated.Image
          source={require("../../assets/splash-icon.png")}
          style={[
            styles.logo,
            {
              opacity: glowAnim,
              transform: [
                {
                  scale: glowAnim.interpolate({
                    inputRange: [0.7, 1],
                    outputRange: [1, 1.03],
                  }),
                },
              ],
            },
          ]}
          resizeMode="contain"
        />
      </Animated.View>

      <Animated.View style={[styles.titleWrapper, { opacity: textOpacity }]}>
        <Text style={styles.title}>{displayText}</Text>
      </Animated.View>

      <Animated.View
        style={[
          styles.bottomWrapper,
          { transform: [{ translateY: slideAnim }] },
        ]}
      >
        <BlurView intensity={95} tint="light" style={styles.bottomPanel}>
          <View style={styles.reflectionLine} />

          <View style={styles.buttons}>


            {Platform.OS === 'ios' && (
              <TouchableOpacity
                style={[styles.button, styles.appleButton]}
                onPress={signInWithApple}
              >
                <Text style={[styles.buttonText, { color: "#000" }]}>
                   Continue with Apple
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.button, styles.googleButton]}
              onPress={() => {
                Haptics.selectionAsync();
                promptAsync();
              }}
              accessibilityLabel="Continue with Google"
              disabled={!request}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={[styles.buttonText, { color: "#fff" }]}>
                  Continue with Google
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.signupButton]}
              onPress={async () => {
                await Haptics.selectionAsync();
                navigation.navigate("AuthFlow", { mode: "signup" });
              }}
              accessibilityLabel="Sign up"
            >
              <Text style={[styles.buttonText, { color: "#000" }]}>
                Sign up
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.loginButton]}
              onPress={async () => {
                await Haptics.selectionAsync();
                navigation.navigate("AuthFlow", { mode: "login" });
              }}
              accessibilityLabel="Log in"
            >
              <Text style={[styles.buttonText, { color: "#000" }]}>Log in</Text>
            </TouchableOpacity>
          </View>
        </BlurView>
      </Animated.View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    top: 60,
    right: 25,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.65)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  closeText: {
    fontSize: 20,
    color: "#333",
    fontWeight: "500",
  },
  logoContainer: {
    position: "absolute",
    bottom: height * 0.63,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  logo: {
    width: 90,
    height: 90,
  },
  titleWrapper: {
    position: "absolute",
    bottom: height * 0.56,
    width: "100%",
    alignItems: "center",
  },
  title: {
    fontSize: 30,
    color: "#000",
    fontWeight: "700",
    textAlign: "center",
    textShadowColor: "rgba(255,255,255,0.7)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  bottomWrapper: {
    position: "absolute",
    bottom: 0,
    width: "100%",
  },
  bottomPanel: {
    borderTopLeftRadius: 45,
    borderTopRightRadius: 45,
    paddingVertical: 40,
    paddingHorizontal: 25,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.25)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 25,
  },
  reflectionLine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.8)",
    opacity: 0.4,
  },
  buttons: {
    width: "100%",
    alignItems: "center",
  },
  button: {
    width: "100%",
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 14,
  },
  appleButton: {
    backgroundColor: "rgba(255,255,255,0.95)",
  },
  googleButton: {
    backgroundColor: "rgba(0,0,0,0.9)",
  },
  signupButton: {
    backgroundColor: "rgba(255,255,255,0.6)",
  },
  loginButton: {
    backgroundColor: "rgba(255,255,255,0.35)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },

  modalOverlayCentered: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  authModal: {
    width: "88%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 18,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  input: {
    backgroundColor: "#f3f3f3",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  primaryAction: {
    backgroundColor: "#1d4ed8",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 6,
  },
});

export default AuthScreen;
