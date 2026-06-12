import React, { useState, useRef, useEffect } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useSignUp, useSSO, useAuth } from "@clerk/expo";
import { ActivityIndicator, TextInput as RNTextInput, KeyboardAvoidingView, Platform } from "react-native";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "@/tw";

WebBrowser.maybeCompleteAuthSession();

export default function SignUpScreen() {
  const insets = useSafeAreaInsets();
  const { isLoaded: clerkLoaded, isSignedIn } = useAuth();
  const { signUp } = useSignUp();
  const { startSSOFlow } = useSSO();

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Focus states for style
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  // Verification states
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const [focusedCodeIndex, setFocusedCodeIndex] = useState<number | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [resendSent, setResendSent] = useState(false);

  const otpInputsRef = useRef<(RNTextInput | null)[]>([]);

  // Timer for resending code
  useEffect(() => {
    let interval: any;
    if (resendTimer > 0 && signUp?.status === "missing_requirements") {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer, signUp?.status]);

  // Handle email/password sign-up submit
  const handleSignUpSubmit = async () => {
    if (!clerkLoaded || !signUp) return;
    if (isSubmitting) return;

    if (!email) {
      alert("Please enter a valid email address");
      return;
    }
    if (!password || password.length < 8) {
      alert("Password must be at least 8 characters long");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await signUp.password({
        emailAddress: email,
        password,
      });

      if (error) {
        alert(error.message || "Sign up failed");
        return;
      }

      // Send verification code
      const { error: sendError } = await signUp.verifications.sendEmailCode();
      if (sendError) {
        alert(sendError.message || "Failed to send code");
        return;
      }

      setResendTimer(30);
      setResendSent(false);

      // Focus first input of code verification after a short layout delay
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 300);

    } catch (err: any) {
      alert(err.errors?.[0]?.message || err.message || "Sign up failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle OAuth Sign In/Up
  const handleOAuth = async (strategy: "oauth_google" | "oauth_facebook" | "oauth_apple") => {
    try {
      const redirectUrl = Linking.createURL("/oauth-callback");
      const { createdSessionId, setActive } = await startSSOFlow({
        strategy,
        redirectUrl,
      });

      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
      }
    } catch (err: any) {
      alert(err.errors?.[0]?.message || err.message || "OAuth failed");
    }
  };

  // Handle inline code entry
  const handleCodeChange = (text: string, index: number) => {
    const cleaned = text.replace(/[^0-9]/g, "");
    if (!cleaned && text !== "") return;

    const char = cleaned.slice(-1);
    const newCode = [...code];
    newCode[index] = char;
    setCode(newCode);

    if (char !== "") {
      if (index < 5) {
        otpInputsRef.current[index + 1]?.focus();
      } else {
        const fullCode = newCode.join("");
        if (fullCode.length === 6) {
          verifyCode(fullCode);
        }
      }
    }
  };

  const handleCodeKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === "Backspace") {
      if (code[index] === "" && index > 0) {
        const newCode = [...code];
        newCode[index - 1] = "";
        setCode(newCode);
        otpInputsRef.current[index - 1]?.focus();
      } else {
        const newCode = [...code];
        newCode[index] = "";
        setCode(newCode);
      }
    }
  };

  // Verify code with Clerk and finalize session
  const verifyCode = async (fullCode: string) => {
    if (!clerkLoaded || !signUp) return;
    setIsVerifying(true);

    try {
      const { error } = await signUp.verifications.verifyEmailCode({
        code: fullCode,
      });

      if (error) {
        alert(error.message || "Invalid code");
        setCode(Array(6).fill(""));
        setTimeout(() => {
          otpInputsRef.current[0]?.focus();
        }, 100);
        return;
      }

      if (signUp.status === "complete") {
        await signUp.finalize({
          navigate: ({ session, decorateUrl }) => {
            const url = decorateUrl("/");
            if (url.startsWith("http")) {
              window.location.href = url;
            } else {
              router.push(url as any);
            }
          },
        });
      } else {
        alert(`Sign up status is incomplete: ${signUp.status}`);
      }
    } catch (err: any) {
      alert(err.errors?.[0]?.message || err.message || "Verification failed");
      setCode(Array(6).fill(""));
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 100);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    if (!clerkLoaded || !signUp || resendTimer > 0) return;

    try {
      const { error } = await signUp.verifications.sendEmailCode();
      if (error) {
        alert(error.message || "Failed to resend code");
        return;
      }
      setResendTimer(30);
      setResendSent(true);
      setCode(Array(6).fill(""));
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 100);
    } catch (err: any) {
      alert(err.message || "Failed to resend code");
    }
  };

  // Redirect if already signed in
  if (isSignedIn) {
    return null;
  }

  // Check if we are in the email verification state
  const showVerification =
    signUp?.status === "missing_requirements" &&
    signUp.unverifiedFields.includes("email_address");

  if (showVerification) {
    return (
      <View
        className="flex-1 bg-white"
        style={{
          paddingTop: Math.max(insets.top, 16),
          paddingBottom: Math.max(insets.bottom, 16),
        }}
      >
        <StatusBar style="dark" />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <ScrollView
            contentContainerClassName="flex-grow justify-center px-6"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header back */}
            <Pressable
              onPress={() => signUp.reset()}
              className="w-10 h-10 rounded-full bg-[#F6F7FB] items-center justify-center active:opacity-75 mb-6 self-start"
            >
              <SymbolView
                name={{ ios: "chevron.left", android: "chevron_left", web: "chevron_left" }}
                size={22}
                tintColor="#0D132B"
                weight="semibold"
              />
            </Pressable>

            {/* Mascot Auth Header */}
            <View className="items-center mb-6">
              <Image
                source={require("@/assets/assets/images/mascot-auth.png")}
                className="w-32 h-32 mb-4"
                contentFit="contain"
              />
              <Text className="text-2xl font-poppins-bold text-text-primary text-center">
                Verify your email
              </Text>
              <Text className="text-[14px] font-poppins text-text-secondary mt-2 text-center">
                We sent a 6-digit code to{"\n"}
                <Text className="font-poppins-semibold text-text-primary">{email}</Text>
              </Text>
            </View>

            {/* Code Inputs Box */}
            <View className="flex-row justify-between w-full max-w-[320px] self-center mb-6">
              {code.map((digit, idx) => (
                <RNTextInput
                  key={idx}
                  ref={(ref) => {
                    otpInputsRef.current[idx] = ref;
                  }}
                  style={{
                    width: 44,
                    height: 52,
                    borderWidth: focusedCodeIndex === idx ? 2 : 1,
                    borderColor: focusedCodeIndex === idx ? "#6C4EF5" : "#E5E7EB",
                    borderRadius: 12,
                    backgroundColor: focusedCodeIndex === idx ? "#FFFFFF" : "#F6F7FB",
                    fontFamily: "Poppins-Bold",
                    fontSize: 20,
                    color: "#0D132B",
                    textAlign: "center",
                  }}
                  value={digit}
                  onChangeText={(text) => handleCodeChange(text, idx)}
                  onKeyPress={(e) => handleCodeKeyPress(e, idx)}
                  keyboardType="number-pad"
                  maxLength={1}
                  selectTextOnFocus
                  onFocus={() => setFocusedCodeIndex(idx)}
                  onBlur={() => setFocusedCodeIndex(null)}
                  editable={!isVerifying}
                />
              ))}
            </View>

            {/* Spinner or Resend button */}
            {isVerifying ? (
              <View className="flex-row items-center justify-center py-4">
                <ActivityIndicator size="small" color="#6C4EF5" />
                <Text className="font-poppins-medium text-[#6C4EF5] ml-2">Verifying code...</Text>
              </View>
            ) : (
              <View className="items-center">
                {resendTimer > 0 ? (
                  <Text className="font-poppins text-sm text-text-secondary">
                    Resend code in <Text className="font-poppins-semibold text-text-primary">{resendTimer}s</Text>
                  </Text>
                ) : (
                  <Pressable onPress={handleResendCode} className="active:opacity-70">
                    <Text className="font-poppins-semibold text-brand-purple text-sm">
                      Resend code
                    </Text>
                  </Pressable>
                )}
                {resendSent && (
                  <Text className="font-poppins text-[12px] text-[#21C16B] mt-2 text-center">
                    New code sent successfully!
                  </Text>
                )}
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }

  // Regular Sign Up State
  return (
    <View
      className="flex-1 bg-white"
      style={{
        paddingTop: Math.max(insets.top, 16),
        paddingBottom: Math.max(insets.bottom, 16),
      }}
    >
      <StatusBar style="dark" />
      <ScrollView
        contentContainerClassName="flex-grow px-6 pb-6"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Back navigation button */}
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-[#F6F7FB] items-center justify-center active:opacity-75 mt-2 mb-4 self-start"
        >
          <SymbolView
            name={{ ios: "chevron.left", android: "chevron_left", web: "chevron_left" }}
            size={22}
            tintColor="#0D132B"
            weight="semibold"
          />
        </Pressable>

        {/* Hero Title */}
        <View className="items-start mb-2">
          <Text className="text-[32px] font-poppins-bold text-text-primary tracking-tight leading-tight">
            Create your account
          </Text>
          <Text className="text-[15px] font-poppins text-text-secondary mt-1">
            Start your language journey today ✨
          </Text>
        </View>

        {/* Mascot Center Illustration */}
        <View className="w-full max-w-[220px] aspect-[1.2/1] justify-center items-center my-4 self-center">
          <Image
            source={require("@/assets/assets/images/mascot-auth.png")}
            className="w-full h-full"
            contentFit="contain"
          />
        </View>

        {/* Email Field */}
        <View
          className={`border rounded-2xl p-3 bg-[#F6F7FB] transition-all mb-4 ${
            emailFocused ? "border-brand-purple bg-white" : "border-[#E5E7EB]"
          }`}
        >
          <Text className="text-[11px] font-poppins-medium text-text-secondary uppercase tracking-wider">
            Email
          </Text>
          <TextInput
            className="text-base font-poppins text-text-primary p-0 mt-0.5 h-[28px]"
            placeholder="alex@gmail.com"
            placeholderTextColor="#9CA3AF"
            value={email}
            onChangeText={setEmail}
            onFocus={() => setEmailFocused(true)}
            onBlur={() => setEmailFocused(false)}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* Password Field */}
        <View
          className={`border rounded-2xl p-3 bg-[#F6F7FB] transition-all mb-6 flex-row items-center justify-between ${
            passwordFocused ? "border-brand-purple bg-white" : "border-[#E5E7EB]"
          }`}
        >
          <View className="flex-1">
            <Text className="text-[11px] font-poppins-medium text-text-secondary uppercase tracking-wider">
              Password
            </Text>
            <TextInput
              className="text-base font-poppins text-text-primary p-0 mt-0.5 h-[28px]"
              placeholder="••••••••••••"
              placeholderTextColor="#9CA3AF"
              value={password}
              onChangeText={setPassword}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          <Pressable
            onPress={() => setShowPassword(!showPassword)}
            className="p-1 active:opacity-75"
          >
            <SymbolView
              name={
                showPassword
                  ? { ios: "eye.slash", android: "visibility_off", web: "visibility_off" }
                  : { ios: "eye", android: "visibility", web: "visibility" }
              }
              size={20}
              tintColor="#6B7280"
            />
          </Pressable>
        </View>

        {/* Submit button */}
        <Pressable
          onPress={handleSignUpSubmit}
          disabled={isSubmitting}
          className="bg-brand-purple h-[56px] w-full flex-row justify-center items-center rounded-2xl active:opacity-90 shadow-sm"
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text className="text-white font-poppins-semibold text-[16px] text-center">
              Sign Up
            </Text>
          )}
        </Pressable>

        {/* Separator */}
        <View className="flex-row items-center justify-center my-6">
          <View className="flex-1 h-[1px] bg-[#E5E7EB]" />
          <Text className="px-4 text-[13px] font-poppins text-text-secondary">
            or continue with
          </Text>
          <View className="flex-1 h-[1px] bg-[#E5E7EB]" />
        </View>

        {/* Social Auth Buttons */}
        <View className="gap-3.5 mb-8">
          {/* Google */}
          <Pressable
            onPress={() => handleOAuth("oauth_google")}
            className="flex-row items-center justify-center border border-[#E5E7EB] rounded-2xl h-[54px] bg-white active:bg-[#F6F7FB]"
          >
            <Image
              source={{ uri: "https://img.icons8.com/color/72/google-logo.png" }}
              className="w-5 h-5 mr-3"
              contentFit="contain"
            />
            <Text className="text-text-primary font-poppins-semibold text-[15px]">
              Continue with Google
            </Text>
          </Pressable>

          {/* Facebook */}
          <Pressable
            onPress={() => handleOAuth("oauth_facebook")}
            className="flex-row items-center justify-center border border-[#E5E7EB] rounded-2xl h-[54px] bg-white active:bg-[#F6F7FB]"
          >
            <Image
              source={{ uri: "https://img.icons8.com/color/72/facebook-new.png" }}
              className="w-5 h-5 mr-3"
              contentFit="contain"
            />
            <Text className="text-text-primary font-poppins-semibold text-[15px]">
              Continue with Facebook
            </Text>
          </Pressable>

          {/* Apple */}
          <Pressable
            onPress={() => handleOAuth("oauth_apple")}
            className="flex-row items-center justify-center border border-[#E5E7EB] rounded-2xl h-[54px] bg-white active:bg-[#F6F7FB]"
          >
            <Image
              source={{ uri: "https://img.icons8.com/ios-filled/72/mac-os.png" }}
              className="w-5 h-5 mr-3"
              contentFit="contain"
            />
            <Text className="text-text-primary font-poppins-semibold text-[15px]">
              Continue with Apple
            </Text>
          </Pressable>
        </View>

        {/* Login Link */}
        <View className="flex-row justify-center items-center mt-auto py-2">
          <Text className="text-text-secondary font-poppins text-sm">
            Already have an account?{" "}
          </Text>
          <Pressable onPress={() => router.replace("/sign-in")}>
            <Text className="text-brand-purple font-poppins-semibold text-sm">
              Log in
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
