import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithCredential,
  OAuthProvider
} from "firebase/auth";
import * as AuthSession from "expo-auth-session";
import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { auth } from "../config/firebase";

function getBackendUrl() {
  if (global.__BACKEND_URL__) return global.__BACKEND_URL__;
  try {
    const manifest = Constants.manifest || {};
    const configured = manifest.extra && manifest.extra.backendUrl;
    if (configured) return configured;
    const debuggerHost =
      manifest.debuggerHost ||
      (manifest.packagerOpts &&
        manifest.packagerOpts.devClient &&
        manifest.packagerOpts.devClient.host);
    if (debuggerHost) {
      const host = debuggerHost.split(":")[0];
      return `http://${host}:4000`;
    }
    if (Platform.OS === "android" && !Constants.isDevice)
      return "http://10.0.2.2:4000";
    return "http://localhost:4000";
  } catch {
    return "http://localhost:4000";
  }
}

const BACKEND_URL = getBackendUrl();
const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID;

// Helper to sync Firebase user with Backend DB
async function syncUserWithBackend(user) {
  const token = await user.getIdToken();

  const resp = await fetch(`${BACKEND_URL}/auth/sync`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    }
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Backend sync failed: ${text}`);
  }

  const data = await resp.json();
  await SecureStore.setItemAsync("accessToken", token);
  await SecureStore.setItemAsync("refreshToken", "firebase-managed");

  return { ...data, firebaseUser: user };
}

// Handle Google Login (called after getting idToken from UI)
async function handleGoogleLogin(idToken) {
  const credential = GoogleAuthProvider.credential(idToken);
  const userCredential = await signInWithCredential(auth, credential);
  return await syncUserWithBackend(userCredential.user);
}

// Handle Apple Login (called after getting credential from UI)
async function handleAppleLogin(identityToken, nonce) {
  const provider = new OAuthProvider('apple.com');
  const credential = provider.credential({
    idToken: identityToken,
    rawNonce: nonce,
  });
  const userCredential = await signInWithCredential(auth, credential);
  return await syncUserWithBackend(userCredential.user);
}

async function signup(email, password, name) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const { updateProfile } = require("firebase/auth");
  await updateProfile(userCredential.user, { displayName: name });
  await userCredential.user.getIdToken(true);
  return await syncUserWithBackend(userCredential.user);
}

async function login(email, password) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return await syncUserWithBackend(userCredential.user);
}

async function refreshTokens() {
  const user = auth.currentUser;
  if (!user) throw new Error("No user logged in");

  const token = await user.getIdToken(true);
  await SecureStore.setItemAsync("accessToken", token);
  return { accessToken: token };
}

async function logout() {
  await signOut(auth);
  await SecureStore.deleteItemAsync("accessToken");
  await SecureStore.deleteItemAsync("refreshToken");
}

export default {
  handleGoogleLogin,
  handleAppleLogin,
  signup,
  login,
  refreshTokens,
  logout,
  BACKEND_URL,
};
