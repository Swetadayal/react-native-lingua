import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image, Pressable, ScrollView, Text, View } from "@/tw";

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 bg-white"
      style={{
        paddingTop: Math.max(insets.top, 16),
        paddingBottom: Math.max(insets.bottom, 24),
      }}
    >
      <StatusBar style="dark" />
      
      {/* Header (Logo + App Name) */}
      <View className="flex-row items-center justify-center mt-3 mb-5">
        <Image
          source={require("@/assets/assets/images/moscot-logo.png")}
          className="w-10 h-10"
          contentFit="contain"
        />
        <Text className="text-2xl font-poppins-bold text-text-primary ml-2">
          Lingua
        </Text>
      </View>

      {/* Main Content Area */}
      <ScrollView
        contentContainerClassName="flex-grow justify-between px-6"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 justify-center">
          {/* Hero Copy (Title + Subtitle) */}
          <View className="items-center mb-6">
            <Text className="h1 text-center text-text-primary">
              Your AI language{"\n"}
              <Text className="text-brand-purple">teacher.</Text>
            </Text>
            <Text className="body-large text-center text-text-secondary mt-3">
              Real conversations, personalized{"\n"}lessons, anytime, anywhere.
            </Text>
          </View>

          {/* Mascot Welcome Illustration with Speech Bubbles */}
          <View className="relative w-full max-w-[340px] aspect-[1/1] justify-center items-center my-6 self-center">
            <Image
              source={require("@/assets/assets/images/mascot-welcome.png")}
              className="w-[82%] h-[82%]"
              contentFit="contain"
            />
            
            {/* "Hello!" Bubble (Top-Left) */}
            <View className="absolute left-[-2%] top-[8%] bg-[#F0F6FE] px-4 py-2 rounded-[20px] shadow-sm">
              <Text className="text-[#0D132B] font-poppins-semibold text-[15px] tracking-wide">
                Hello!
              </Text>
              <View className="absolute -bottom-1.5 right-5 w-3 h-3 bg-[#F0F6FE] rotate-45 rounded-sm" />
            </View>

            {/* "¡Hola!" Bubble (Top-Right) */}
            <View className="absolute right-[4%] top-[2%] bg-[#F5F3FF] px-4 py-2 rounded-[20px] shadow-sm">
              <Text className="text-[#6C4EF5] font-poppins-semibold text-[15px] tracking-wide">
                ¡Hola!
              </Text>
              <View className="absolute -bottom-1.5 left-5 w-3 h-3 bg-[#F5F3FF] rotate-45 rounded-sm" />
            </View>

            {/* "你好!" Bubble (Middle-Right) */}
            <View className="absolute right-[-4%] top-[34%] bg-[#FFF1F2] px-4 py-2 rounded-[20px] shadow-sm">
              <Text className="text-[#F43F5E] font-poppins-semibold text-[15px] tracking-wide">
                你好!
              </Text>
              <View className="absolute -bottom-1.5 left-4 w-3 h-3 bg-[#FFF1F2] rotate-45 rounded-sm" />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* CTA Get Started Button (Fixed at Bottom) */}
      <View className="px-6 mt-4 w-full">
        <Pressable
          onPress={() => router.push("/sign-up")}
          className="bg-brand-purple h-[56px] w-full flex-row justify-center items-center rounded-full relative active:opacity-90 shadow-sm"
        >
          <Text className="text-white font-poppins-semibold text-[16px] text-center">
            Get Started
          </Text>
          <View className="absolute right-6 justify-center items-center">
            <View className="w-2.5 h-2.5 border-t-2 border-r-2 border-white rotate-45" />
          </View>
        </Pressable>
      </View>
    </View>
  );
}
