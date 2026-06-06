import React, { useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../theme/ThemeContext";
import { useAuth } from "../context/AuthContext";

export default function AuthScreen() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const isSignUp = mode === "signup";

  const title = useMemo(
    () => (isSignUp ? "Create your account" : "Welcome back"),
    [isSignUp],
  );

  async function handleSubmit() {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing details", "Please enter your email and password.");
      return;
    }

    if (isSignUp && !username.trim()) {
      Alert.alert(
        "Missing username",
        "Choose a username before creating your account.",
      );
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await signUp(
          email.trim().toLowerCase(),
          password,
          username.trim(),
        );

        if (error) {
          Alert.alert(
            "Sign up failed",
            error.message ||
              "Database error saving new user. Please check your details and try again.",
          );
          setLoading(false); // Stop loading if error occurs
          return;
        }

        // Stop loading BEFORE triggering alert/changing modes to prevent memory leak/race states
        setLoading(false);
        Alert.alert(
          "Check your email",
          "Your account was created. Confirm your email, then sign in to continue.",
        );
        setMode("login");
        return;
      }

      // Login Flow
      const { error } = await signIn(email.trim().toLowerCase(), password);

      if (error) {
        Alert.alert("Login failed", error.message);
        setLoading(false);
        return;
      }

      setLoading(false);
      navigation.navigate("MainApp" as never);
    } catch (catchError: any) {
      // Catch unexpected network/server rejections
      setLoading(false);
      Alert.alert(
        "Connection Error",
        catchError.message || "An unexpected error occurred.",
      );
    }
  }

  const subtitle = useMemo(
    () =>
      isSignUp
        ? "Set up your email, username, and password to get started."
        : "Sign in with your email and password to continue.",
    [isSignUp],
  );

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["top", "bottom"]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.heroBox}>
            <Text style={[styles.badge, { color: colors.accent }]}>
              telligram
            </Text>
            <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
            <Text style={[styles.subtitle, { color: colors.subtext }]}>
              {subtitle}
            </Text>
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.cardBorder },
            ]}
          >
            <View style={styles.tabRow}>
              <TouchableOpacity
                style={[
                  styles.tab,
                  !isSignUp && [
                    styles.tabActive,
                    { backgroundColor: colors.primary },
                  ],
                ]}
                onPress={() => setMode("login")}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.tabText,
                    !isSignUp && [styles.tabTextActive, { color: colors.text }],
                  ]}
                >
                  Login
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tab,
                  isSignUp && [
                    styles.tabActive,
                    { backgroundColor: colors.primary },
                  ],
                ]}
                onPress={() => setMode("signup")}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.tabText,
                    isSignUp && [styles.tabTextActive, { color: colors.text }],
                  ]}
                >
                  Sign up
                </Text>
              </TouchableOpacity>
            </View>

            {isSignUp && (
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Username
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: colors.cardBorder,
                      color: colors.text,
                    },
                  ]}
                  value={username}
                  onChangeText={setUsername}
                  placeholder="Choose a username"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            )}

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Email</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.cardBorder,
                    color: colors.text,
                  },
                ]}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.text }]}>
                Password
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.cardBorder,
                    color: colors.text,
                  },
                ]}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
              />
            </View>

            <TouchableOpacity
              style={[
                styles.primaryButton,
                {
                  backgroundColor: colors.primary,
                  opacity: loading ? 0.75 : 1,
                },
              ]}
              activeOpacity={0.9}
              onPress={handleSubmit}
              disabled={loading}
            >
              <Text style={styles.primaryButtonText}>
                {loading
                  ? "Please wait..."
                  : isSignUp
                    ? "Create account"
                    : "Log in"}
              </Text>
            </TouchableOpacity>

            <Text style={[styles.footerText, { color: colors.textMuted }]}>
              {isSignUp ? "Already have an account? " : "New to telligram? "}
              <Text
                style={[styles.linkText, { color: colors.accent }]}
                onPress={() => setMode(isSignUp ? "login" : "signup")}
              >
                {isSignUp ? "Log in" : "Create an account"}
              </Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#07111F",
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  heroBox: {
    marginBottom: 18,
  },
  badge: {
    color: "#8AB4FF",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.4,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
    marginBottom: 8,
  },
  subtitle: {
    color: "#D7E1F1",
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    backgroundColor: "#0F172A",
    borderRadius: 28,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(138, 180, 255, 0.15)",
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: "#111C2D",
    borderRadius: 16,
    padding: 4,
    marginBottom: 14,
  },
  tab: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  tabActive: {
    backgroundColor: "#1F6AF6",
  },
  tabText: {
    color: "#AAB7CB",
    fontSize: 15,
    fontWeight: "700",
  },
  tabTextActive: {
    color: "#FFFFFF",
  },
  fieldGroup: {
    marginBottom: 12,
  },
  label: {
    color: "#D9E4F4",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#111C2D",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(138, 180, 255, 0.15)",
    color: "#F7FAFF",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  primaryButton: {
    marginTop: 8,
    backgroundColor: "#1F6AF6",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  footerText: {
    textAlign: "center",
    color: "#B8C5DB",
    marginTop: 14,
    fontSize: 13,
  },
  linkText: {
    color: "#8AB4FF",
    fontWeight: "700",
  },
});
