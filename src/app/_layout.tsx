import "../global.css";

import { useFonts } from "expo-font";
import { Stack, useSegments, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { ClerkProvider, useAuth } from "@clerk/expo";
import { Platform } from "react-native";
import { tokenCache as nativeTokenCache } from "@clerk/expo/token-cache";

import { fontAssets } from "@/theme";

SplashScreen.preventAutoHideAsync();

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

if (!publishableKey) {
  throw new Error("Add your Clerk Publishable Key to the .env file");
}

const tokenCache = Platform.OS === "web" ? undefined : nativeTokenCache;

function RootLayoutNav() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const segments = useSegments();
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontError, fontsLoaded]);

  useEffect(() => {
    if (!isLoaded || !fontsLoaded) return;

    const inAuthGroup =
      segments[0] === "sign-in" ||
      segments[0] === "sign-up" ||
      segments[0] === "oauth-callback";

    if (!isSignedIn && !inAuthGroup && segments[0] !== "onboarding") {
      router.replace("/onboarding");
    } else if (isSignedIn && (inAuthGroup || segments[0] === "onboarding")) {
      router.replace("/");
    }
  }, [isSignedIn, isLoaded, fontsLoaded, segments, router]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}

export default function RootLayout() {
  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <RootLayoutNav />
    </ClerkProvider>
  );
}
