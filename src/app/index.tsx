import { Link, Text, View } from "@/tw";

export default function Index() {
  return (
    <View className="flex-1 justify-center items-center px-6 bg-background">
      <Text className="h1 text-center mb-4 text-color-lingua-purple">
        Agentic Development Course is coming soon on{"\n"}
        jsmastery.com
      </Text>
      <Link
        href="/onboarding"
        className="mt-6 px-6 py-3 bg-brand-purple rounded-lg active:opacity-90"
      >
        <Text className="text-white font-poppins-semibold text-base">
          Go to Onboarding
        </Text>
      </Link>
    </View>
  );
}

