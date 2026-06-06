import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../theme/ThemeContext";
import { useAuth } from "../context/AuthContext";

export default function SettingsScreen() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { user, signOut } = useAuth();

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.username ||
    user?.email?.split("@")[0] ||
    "miamor";

  const emailLabel = user?.email || "user1@mail.com";
  const handleLabel = user?.user_metadata?.username
    ? `@${user.user_metadata.username}`
    : "@miamor";

  const avatarLetter = (displayName || "M").charAt(0).toUpperCase();

  // Unified options matching the UI reference
  const generalOptions = [
    {
      id: "saved",
      label: "Saved Messages",
      icon: "bookmark",
      iconBg: "#2B93FA",
    },
    { id: "calls", label: "Recent Calls", icon: "call", iconBg: "#4CD964" },
    {
      id: "stickers",
      label: "Stickers",
      icon: "images",
      iconBg: "#FF9500",
      badge: 15,
    },
  ];

  const appOptions = [
    {
      id: "notifications",
      label: "Notifications and Sounds",
      icon: "notifications",
      iconBg: "#FF3B30",
    },
    {
      id: "privacy",
      label: "Privacy and Security",
      icon: "lock-closed",
      iconBg: "#8E8E93",
    },
    {
      id: "data",
      label: "Data and Storage",
      icon: "pie-chart",
      iconBg: "#4CD964",
    },
    {
      id: "appearance",
      label: "Appearance",
      icon: "color-palette",
      iconBg: "#007AFF",
      onPress: () => navigation.navigate("Appearance" as never),
    },
  ];

  const renderItem = (item: any, index: number, array: any[]) => (
    <TouchableOpacity
      key={item.id}
      activeOpacity={0.7}
      onPress={item.onPress || (() => undefined)}
      style={[styles.optionRow, { backgroundColor: colors.card || "#FFFFFF" }]}
    >
      <View style={styles.optionLeft}>
        <View style={[styles.iconBadge, { backgroundColor: item.iconBg }]}>
          <Ionicons name={item.icon as any} size={20} color="#FFFFFF" />
        </View>
        <Text style={[styles.optionLabel, { color: colors.text || "#000000" }]}>
          {item.label}
        </Text>
      </View>

      <View style={styles.optionRight}>
        {item.badge && (
          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
        )}
        <Ionicons
          name="chevron-forward"
          size={16}
          color={colors.textMuted || "#C7C7CC"}
        />
      </View>
      {index < array.length - 1 && (
        <View
          style={[
            styles.divider,
            { backgroundColor: colors.cardBorder || "#E5E5EA", left: 56 },
          ]}
        />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: colors.background || "#F2F2F7" },
      ]}
    >
      {/* Dynamic Header */}
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: colors.card || "#FFFFFF",
            borderBottomColor: colors.cardBorder || "#E5E5EA",
          },
        ]}
      >
        <Text style={[styles.topBarTitle, { color: colors.text || "#000000" }]}>
          Settings
        </Text>
        <TouchableOpacity style={styles.editButton}>
          <Text style={{ color: "#007AFF", fontSize: 16 }}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Search Bar Block */}
        <View style={styles.searchSection}>
          <View
            style={[
              styles.searchBar,
              { backgroundColor: colors.surfaceAlt || "#E4E4ED" },
            ]}
          >
            <Ionicons
              name="search"
              size={16}
              color="#8E8E93"
              style={{ marginRight: 6 }}
            />
            <TextInput
              placeholder="Search"
              placeholderTextColor="#8E8E93"
              style={styles.searchInput}
              editable={false}
            />
          </View>
        </View>

        {/* Profile Card Section */}
        <TouchableOpacity
          style={[
            styles.profileCard,
            { backgroundColor: colors.card || "#FFFFFF" },
          ]}
        >
          <View
            style={[
              styles.avatar,
              { backgroundColor: colors.primary || "#007AFF" },
            ]}
          >
            <Text style={styles.avatarText}>{avatarLetter}</Text>
          </View>
          <View style={styles.profileCopy}>
            <Text
              style={[styles.profileName, { color: colors.text || "#000000" }]}
            >
              {displayName}
            </Text>
            <Text
              style={[
                styles.profileMeta,
                { color: colors.textMuted || "#8E8E93" },
              ]}
            >
              {emailLabel}
            </Text>
            <Text
              style={[
                styles.profileHandle,
                { color: colors.textMuted || "#8E8E93" },
              ]}
            >
              {handleLabel}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color="#C7C7CC" />
        </TouchableOpacity>

        {/* Group 1 */}
        <View style={styles.groupContainer}>
          {generalOptions.map((item, idx) =>
            renderItem(item, idx, generalOptions),
          )}
        </View>

        {/* Group 2 */}
        <View style={styles.groupContainer}>
          {appOptions.map((item, idx) => renderItem(item, idx, appOptions))}
        </View>

        {/* Separate Sign Out Row */}
        <View style={styles.groupContainer}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => signOut()}
            style={[
              styles.optionRow,
              {
                backgroundColor: colors.card || "#FFFFFF",
                justifyContent: "flex-start",
              },
            ]}
          >
            <View
              style={[
                styles.iconBadge,
                { backgroundColor: "#FF3B30", marginRight: 12 },
              ]}
            >
              <Ionicons name="log-out" size={20} color="#FFFFFF" />
            </View>
            <Text style={[styles.signOutText, { color: "#FF3B30" }]}>
              Sign Out
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  topBar: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 0.5,
    position: "relative",
  },
  topBarTitle: { fontSize: 17, fontWeight: "600" },
  editButton: { position: "absolute", right: 16 },
  searchSection: { paddingHorizontal: 16, paddingVertical: 10 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: 8,
    height: 36,
  },
  searchInput: { flex: 1, fontSize: 16, padding: 0 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    marginBottom: 20,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  avatarText: { fontSize: 24, fontWeight: "600", color: "#FFFFFF" },
  profileCopy: { flex: 1 },
  profileName: { fontSize: 19, fontWeight: "700" },
  profileMeta: { fontSize: 13, marginTop: 2 },
  profileHandle: { fontSize: 13, marginTop: 1 },
  groupContainer: {
    marginBottom: 20,
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: "#E5E5EA",
    overflow: "hidden",
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 11,
    paddingHorizontal: 16,
    position: "relative",
  },
  optionLeft: { flexDirection: "row", alignItems: "center" },
  iconBadge: {
    width: 30,
    height: 30,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  optionLabel: { fontSize: 16, fontWeight: "400" },
  optionRight: { flexDirection: "row", alignItems: "center" },
  badgeContainer: {
    backgroundColor: "#007AFF",
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginRight: 6,
  },
  badgeText: { color: "#FFFFFF", fontSize: 13, fontWeight: "500" },
  divider: {
    position: "absolute",
    bottom: 0,
    right: 0,
    height: 0.5,
  },
  signOutText: { fontSize: 16, fontWeight: "400" },
});
