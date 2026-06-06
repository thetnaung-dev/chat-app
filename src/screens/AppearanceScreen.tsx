import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../theme/ThemeContext";

export default function AppearanceScreen() {
  const navigation = useNavigation();
  const { mode, setMode, colors } = useTheme();

  const options = [
    { id: "light", label: "Light", desc: "Soft surfaces and bright contrast" },
    {
      id: "dark",
      label: "Dark",
      desc: "Deep night palette for the Telegram-style UI",
    },
  ] as const;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View style={[styles.header, { borderBottomColor: colors.divider }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.surfaceAlt }]}
          onPress={() => navigation.goBack()}
          activeOpacity={0.85}
        >
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCopy}>
          <Text style={[styles.eyebrow, { color: colors.accent }]}>
            Appearance
          </Text>
          <Text style={[styles.title, { color: colors.text }]}>
            Choose your color mode
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            The selected palette now flows through the main app surfaces.
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.previewCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
              shadowColor: colors.shadow,
            },
          ]}
        >
          <Text style={[styles.previewLabel, { color: colors.textMuted }]}>
            Preview
          </Text>
          <View
            style={[
              styles.previewBadge,
              { backgroundColor: colors.primarySoft },
            ]}
          >
            <Text style={[styles.previewBadgeText, { color: colors.primary }]}>
              telligram
            </Text>
          </View>
          <Text style={[styles.previewTitle, { color: colors.text }]}>
            Night mode feel
          </Text>
          <Text style={[styles.previewText, { color: colors.subtext }]}>
            Deep navy layers, vibrant accent buttons, and clear contrast for
            lists and cards.
          </Text>
        </View>

        {options.map((option) => {
          const active = mode === option.id;
          return (
            <TouchableOpacity
              key={option.id}
              activeOpacity={0.9}
              onPress={() => setMode(option.id)}
              style={[
                styles.optionCard,
                {
                  backgroundColor: active ? colors.primarySoft : colors.card,
                  borderColor: active ? colors.primary : colors.cardBorder,
                  shadowColor: colors.shadow,
                },
              ]}
            >
              <View style={styles.optionTextWrap}>
                <Text style={[styles.optionLabel, { color: colors.text }]}>
                  {option.label}
                </Text>
                <Text style={[styles.optionDesc, { color: colors.textMuted }]}>
                  {option.desc}
                </Text>
              </View>
              <View
                style={[
                  styles.radio,
                  {
                    borderColor: active ? colors.primary : colors.textMuted,
                    backgroundColor: active ? colors.primary : "transparent",
                  },
                ]}
              >
                {active ? <View style={styles.radioInner} /> : null}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerCopy: { flex: 1 },
  eyebrow: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  title: { fontSize: 24, fontWeight: "800", marginTop: 2 },
  subtitle: { fontSize: 13, lineHeight: 18, marginTop: 4 },
  content: { padding: 16, paddingBottom: 28 },
  previewCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 3,
    marginBottom: 14,
  },
  previewLabel: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    fontWeight: "700",
  },
  previewBadge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 10,
  },
  previewBadgeText: {
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  previewTitle: { fontSize: 18, fontWeight: "800", marginTop: 12 },
  previewText: { fontSize: 13, lineHeight: 18, marginTop: 6 },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
  },
  optionTextWrap: { flex: 1, paddingRight: 12 },
  optionLabel: { fontSize: 16, fontWeight: "800" },
  optionDesc: { fontSize: 12.5, lineHeight: 18, marginTop: 4 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#FFFFFF",
  },
});
