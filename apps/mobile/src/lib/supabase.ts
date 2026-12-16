import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { AppState, Platform } from "react-native";
import { chunkedStorage } from "./chunked-storage";

// One client for the whole app, signed in as the person. Only the publishable
// key ships in the app; row-level security decides what it can read and write.

const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

if (key.startsWith("sb_secret_")) {
  throw new Error("A Supabase secret key must never ship in the app. Use the publishable key.");
}

export const configured = url.startsWith("https://") && key.length > 0;

// Session and PKCE verifier live in the Keychain / Keystore. Web (local checks
// only) falls back to localStorage, supabase-js's default.
const storage =
  Platform.OS === "web"
    ? undefined
    : chunkedStorage({
        get: (k) => SecureStore.getItemAsync(k),
        set: (k, v) => SecureStore.setItemAsync(k, v),
        remove: (k) => SecureStore.deleteItemAsync(k),
      });

const client: SupabaseClient | null = configured
  ? createClient(url, key, {
      auth: {
        storage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        flowType: "pkce",
      },
    })
  : null;

export function supabase(): SupabaseClient {
  if (!client) throw new Error("Supabase is not configured for this build.");
  return client;
}

// Refresh tokens only while the app is on screen, as Supabase advises for
// React Native.
if (client && Platform.OS !== "web") {
  AppState.addEventListener("change", (state) => {
    if (state === "active") client.auth.startAutoRefresh();
    else client.auth.stopAutoRefresh();
  });
}
