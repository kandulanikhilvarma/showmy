import { IBMPlexMono_400Regular } from "@expo-google-fonts/ibm-plex-mono";
import { Inter_400Regular, Inter_500Medium } from "@expo-google-fonts/inter";
import { SourceSerif4_500Medium } from "@expo-google-fonts/source-serif-4";
import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { useColorScheme } from "react-native";
import { SessionProvider, useSession } from "@/lib/session";
import { configured } from "@/lib/supabase";
import { fonts, themes } from "@/theme";

void SplashScreen.preventAutoHideAsync();

export const unstable_settings = { anchor: "index" };

function Routes() {
  const { session, setup, setupFailed } = useSession();
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  const c = themes[scheme];
  const base = scheme === "dark" ? DarkTheme : DefaultTheme;
  const signedIn = !!session;
  // Until we know who this is at launch, every guard is false and the router
  // would drop the opening URL (a deep link or a reload) for the index anchor.
  // Later sign-ins and sign-outs keep the navigator mounted.
  const resolving = configured && (session === undefined || (signedIn && setup === undefined && !setupFailed));
  const [ready, setReady] = useState(false);
  if (!ready && !resolving) setReady(true);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <ThemeProvider
      value={{
        ...base,
        colors: { ...base.colors, background: c.ground, card: c.paper, text: c.ink, border: c.line, primary: c.moss },
      }}
    >
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.ground } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth/callback" />
        <Stack.Protected guard={session === null}>
          <Stack.Screen name="signin" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && setup === null}>
          <Stack.Screen name="start" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && !!setup}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    [fonts.serif]: SourceSerif4_500Medium,
    [fonts.sans]: Inter_400Regular,
    [fonts.sansMedium]: Inter_500Medium,
    [fonts.mono]: IBMPlexMono_400Regular,
  });

  if (!loaded && !error) return null;

  return (
    <SessionProvider>
      <Routes />
    </SessionProvider>
  );
}
