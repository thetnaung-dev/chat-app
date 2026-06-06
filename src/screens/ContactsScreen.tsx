import React, { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../theme/ThemeContext";
import { createChatChannel } from "../lib/chatService"; //
import { useAuth, chatClient } from "../context/AuthContext"; //

// Inline database client instantiation
import { createClient } from "@supabase/supabase-js";
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_KEY || "";
const dbClient = createClient(supabaseUrl, supabaseAnonKey);

export default function ContactsScreen({ navigation }: { navigation: any }) {
  const { colors } = useTheme();
  const { user } = useAuth(); //
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUsers() {
      try {
        // 💡 FIX: Removed both 'full_name' and 'avatar_url' to match your database schema perfectly
        const { data, error } = await dbClient
          .from("profiles")
          .select("id, username");

        if (error) throw error;

        if (data) {
          const otherUsers = data.filter((p: any) => p.id !== user?.id);

          // Map to guarantee a fallback name property exists in memory for the UI
          const mappedUsers = otherUsers.map((u: any) => ({
            ...u,
            full_name: u.username || "Telegram User",
          }));

          setProfiles(mappedUsers);
        }
      } catch (err) {
        console.error("Error loading application user data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, [user]);

  const handleSelectContact = async (selectedUser: any) => {
    if (!chatClient || !chatClient.userID) {
      console.warn("Stream chat client is not ready yet.");
      return;
    }

    if (actionLoadingId) return;
    setActionLoadingId(selectedUser.id);

    try {
      const displayName = selectedUser.full_name;
      const channelId = [user?.id, selectedUser.id]
        .sort()
        .join("-")
        .substring(0, 60);

      await createChatChannel(channelId, "messaging", displayName, [
        selectedUser.id,
      ]);

      navigation.navigate("ChatRoom", {
        channelId,
        channelName: displayName,
      });
    } catch (err) {
      console.error("Failed to build a message channel:", err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const getInitials = (name: string) => {
    return name ? name.substring(0, 2).toUpperCase() : "U";
  };

  if (loading) {
    return (
      <View
        style={[
          styles.screen,
          styles.center,
          { backgroundColor: colors.background || "#FFFFFF" },
        ]}
      >
        <ActivityIndicator size="small" color="#007AFF" />
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[
        styles.screen,
        { backgroundColor: colors.background || "#FFFFFF" },
      ]}
      edges={["top", "bottom"]}
    >
      <View
        style={[styles.topNav, { backgroundColor: colors.card || "#FFFFFF" }]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.navButtonText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: colors.text || "#000000" }]}>
          New Message
        </Text>
        <View style={{ width: 50 }} />
      </View>

      <View style={styles.searchContainer}>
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
            style={styles.searchIcon}
          />
          <TextInput
            placeholder="Search for people"
            placeholderTextColor="#8E8E93"
            style={styles.searchInput}
            autoCapitalize="none"
          />
        </View>
      </View>

      {profiles.length === 0 ? (
        <View style={styles.center}>
          <Text style={{ color: colors.subtext || "#8E8E93", fontSize: 16 }}>
            No users discovered on this server.
          </Text>
        </View>
      ) : (
        <FlatList
          data={profiles}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => {
            const finalName = item.full_name;
            const isLoadingThisContact = actionLoadingId === item.id;

            return (
              <TouchableOpacity
                activeOpacity={0.7}
                style={[
                  styles.contactRow,
                  { backgroundColor: colors.card || "#FFFFFF" },
                ]}
                onPress={() => handleSelectContact(item)}
              >
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {getInitials(finalName)}
                  </Text>
                </View>
                <View style={styles.infoBlock}>
                  <Text
                    style={[
                      styles.contactName,
                      { color: colors.text || "#000000" },
                    ]}
                  >
                    {finalName}
                  </Text>
                  <Text style={styles.contactStatus}>
                    {isLoadingThisContact ? "Configuring chat..." : "online"}
                  </Text>
                  {index === profiles.length - 1 ? null : (
                    <View
                      style={[
                        styles.divider,
                        { backgroundColor: colors.cardBorder || "#E5E5EA" },
                      ]}
                    />
                  )}
                </View>
                {isLoadingThisContact ? (
                  <ActivityIndicator
                    size="small"
                    color="#007AFF"
                    style={{ marginRight: 16 }}
                  />
                ) : null}
              </TouchableOpacity>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  topNav: {
    height: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  navButtonText: { color: "#007AFF", fontSize: 17, fontWeight: "400" },
  navTitle: { fontSize: 17, fontWeight: "600" },
  searchContainer: { paddingHorizontal: 10, paddingBottom: 10 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    height: 36,
    paddingHorizontal: 8,
  },
  searchIcon: { marginRight: 6 },
  searchInput: { flex: 1, fontSize: 15, color: "#000000", padding: 0 },
  listContent: { paddingBottom: 20 },
  contactRow: { flexDirection: "row", alignItems: "center", paddingLeft: 16 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#34AADC",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
    marginVertical: 8,
  },
  avatarText: { color: "#FFFFFF", fontWeight: "600", fontSize: 16 },
  infoBlock: {
    flex: 1,
    justifyContent: "center",
    height: 60,
    paddingRight: 16,
    position: "relative",
  },
  contactName: { fontSize: 16, fontWeight: "600" },
  contactStatus: { fontSize: 13, color: "#34C759", marginTop: 2 },
  divider: { position: "absolute", bottom: 0, left: 0, right: 0, height: 0.5 },
});
