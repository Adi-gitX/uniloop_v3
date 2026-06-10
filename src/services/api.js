import * as SecureStore from "expo-secure-store";
import authService from "./auth";
import Constants from "expo-constants";
import { Platform } from "react-native";

function inferBackendUrl() {
  if (global.__BACKEND_URL__) return global.__BACKEND_URL__;

  const manifest = Constants.manifest || {};
  // allow specifying a backend URL in app config: app.json -> expo.extra.backendUrl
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

  // Default to deployed backend so phones and physical devices use it by default
  // return "https://uniloop-server.vercel.app";
  return "http://localhost:4000";
}

const BACKEND_URL = inferBackendUrl();

async function getAccessToken() {
  return await SecureStore.getItemAsync("accessToken");
}

let isRefreshing = false;
let refreshQueue = [];

async function runRefresh() {
  if (isRefreshing) {
    return new Promise((resolve, reject) =>
      refreshQueue.push({ resolve, reject })
    );
  }
  isRefreshing = true;
  try {
    const data = await authService.refreshTokens();
    isRefreshing = false;
    refreshQueue.forEach((q) => q.resolve(data.accessToken));
    refreshQueue = [];
    return data.accessToken;
  } catch (err) {
    isRefreshing = false;
    refreshQueue.forEach((q) => q.reject(err));
    refreshQueue = [];
    throw err;
  }
}

export async function apiFetch(path, options = {}) {
  const url = `${BACKEND_URL}${path}`;
  let token = await getAccessToken();
  const headers = options.headers || {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  headers["Content-Type"] = headers["Content-Type"] || "application/json";

  let res = await fetch(url, { ...options, headers });

  if (res.status === 401) {
    // attempt refresh once
    try {
      const newToken = await runRefresh();
      if (!newToken) return res;
      // retry original request with new token
      headers["Authorization"] = `Bearer ${newToken}`;
      res = await fetch(url, { ...options, headers });
    } catch (err) {
      // refresh failed: clear tokens and return original 401 response
      await SecureStore.deleteItemAsync("accessToken");
      await SecureStore.deleteItemAsync("refreshToken");
      return res;
    }
  }

  const text = await res.text();
  try {
    return {
      ok: res.ok,
      status: res.status,
      data: text ? JSON.parse(text) : null,
    };
  } catch (e) {
    return { ok: res.ok, status: res.status, data: text };
  }
}

export default { apiFetch, BACKEND_URL };
