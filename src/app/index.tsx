import React from "react";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useClerk } from "@clerk/expo";
import { Pressable, Text, View } from "@/tw";

export default function Index() {
  const insets = useSafeAreaInsets();
  const { signOut } = useClerk();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (err: any) {
      alert(err.errors?.[0]?.message || err.message || "Failed to sign out");
    }
  };

  return (
    <View
      className="flex-1 bg-[#F6F7FB] justify-center items-center"
      style={{
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
    >
      <StatusBar style="dark" />

      <View className="items-center justify-center">
        <Text className="text-[32px] font-poppins-bold text-[#6C4EF5] mb-6 tracking-wide">
          Lingua
        </Text>

        <Pressable
          onPress={handleSignOut}
          className="bg-[#6C4EF5] w-[142px] h-[48px] justify-center items-center rounded-[20px] active:opacity-90 active:scale-95 shadow-sm"
        >
          <Text className="text-white font-poppins-semibold text-base text-center">
            Sign Out
          </Text>
        </Pressable>
      </View>
    </View>
  );
}


