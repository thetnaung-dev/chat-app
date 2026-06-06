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
import { Swipeable } from "react-native-gesture-handler";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../theme/ThemeContext";
import { fetchUserChannels } from "../lib/chatService"; // 👈 Connected: Import backend fetch routine

function ChatItem({
  item,
  isLast,
  onPress,
}: {
  item: any; // 👈 Connected: Accepts GetStream channel instance object structures
  isLast: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();

  // Extract necessary layout strings safely from Stream payload data keys
  const channelName = item.data?.name || "Telegram User";
  const channelAccent = item.data?.accent || "#52A9E5";
  const isSavedMessages = item.data?.isSavedMessages || false;

  // Calculate unread badge numbers dynamically
  const unreadCount = item.unreadCount !== undefined ? item.unreadCount : 0;

  // Extract latest message text context dynamically
  const latestMessageArray = item.state?.messages;
  const lastMessageText =
    latestMessageArray && latestMessageArray.length > 0
      ? latestMessageArray[latestMessageArray.length - 1].text
      : "No messages yet";

  // Parse beautiful dates out of raw message timestamps
  const formatChatTime = () => {
    const dateSrc = item.data?.last_message_at || item.data?.updated_at;
    if (!dateSrc) return "Fri";
    const parsedDate = new Date(dateSrc);
    return parsedDate.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderLeftActions = () => (
    <View style={styles.leftActionPanel}>
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: "#007AFF" }]}
      >
        <Ionicons name="mail-unread" size={20} color="#FFFFFF" />
        <Text style={styles.actionLabel}>Unread</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: "#34AADC" }]}
      >
        <Ionicons name="pin" size={20} color="#FFFFFF" />
        <Text style={styles.actionLabel}>Pin</Text>
      </TouchableOpacity>
    </View>
  );

  const renderRightActions = () => (
    <View style={styles.rightActionPanel}>
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: "#C7C7CC" }]}
      >
        <Ionicons name="archive" size={20} color="#FFFFFF" />
        <Text style={styles.actionLabel}>Archive</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: "#FF3B30" }]}
      >
        <Ionicons name="trash" size={20} color="#FFFFFF" />
        <Text style={styles.actionLabel}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  const getAvatarLetter = (name: string) => {
    const words = name.split(" ");
    if (words.length >= 2 && !isSavedMessages) {
      return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  };

  return (
    <Swipeable
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
      overshootLeft={false}
      overshootRight={false}
    >
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress} // 👈 Added interaction: Clicking standard list items triggers navigation paths
        style={[styles.chatRow, { backgroundColor: colors.card || "#FFFFFF" }]}
      >
        <View style={styles.avatarWrap}>
          {isSavedMessages ? (
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: "#FFFFFF",
                  borderWidth: 1.5,
                  borderColor: "#000000",
                },
              ]}
            >
              <Ionicons name="bookmark" size={22} color="#000000" />
            </View>
          ) : (
            <View style={[styles.avatar, { backgroundColor: channelAccent }]}>
              <Text style={styles.avatarText}>
                {getAvatarLetter(channelName)}
              </Text>
            </View>
          )}
        </View>

        <View style={{ flex: 1, position: "relative" }}>
          <View style={styles.chatMeta}>
            <View style={styles.chatTopRow}>
              <View style={styles.nameContainer}>
                <Text
                  style={[styles.chatName, { color: colors.text || "#000000" }]}
                  numberOfLines={1}
                >
                  {channelName}
                </Text>
              </View>
              <Text
                style={[
                  styles.chatTime,
                  {
                    color:
                      unreadCount > 0
                        ? "#007AFF"
                        : colors.textMuted || "#8E8E93",
                  },
                ]}
              >
                {formatChatTime()}
              </Text>
            </View>

            <View style={styles.chatBottomRow}>
              <Text
                style={[
                  styles.chatMessage,
                  { color: colors.subtext || "#8E8E93" },
                ]}
                numberOfLines={1}
              >
                {lastMessageText}
              </Text>

              <View style={styles.statusRight}>
                {unreadCount > 0 && (
                  <View style={[styles.badge, { backgroundColor: "#007AFF" }]}>
                    <Text style={styles.badgeText}>{unreadCount}</Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          {!isLast && (
            <View
              style={[
                styles.divider,
                { backgroundColor: colors.cardBorder || "#E5E5EA" },
              ]}
            />
          )}
        </View>
      </TouchableOpacity>
    </Swipeable>
  );
}

export default function HomeScreen({ navigation }: { navigation: any }) {
  const { colors } = useTheme();
  const [channels, setChannels] = useState<any[]>([]); // 👈 Connected: State management tracks live streaming arrays
  const [loading, setLoading] = useState(true);

  // Hook fetches runtime channel feeds inside standard React context layers
  useEffect(() => {
    async function loadConversations() {
      try {
        const liveChannels = await fetchUserChannels();
        setChannels(liveChannels);
      } catch (err) {
        console.error("Error setting active user conversations:", err);
      } finally {
        setLoading(false);
      }
    }
    loadConversations();
  }, []);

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
        <TouchableOpacity>
          <Text style={styles.navButtonText}>Edit</Text>
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: colors.text || "#000000" }]}>
          Chats
        </Text>
        <TouchableOpacity>
          <Ionicons name="create-outline" size={24} color="#007AFF" />
        </TouchableOpacity>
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
            placeholder="Search for messages or users"
            placeholderTextColor="#8E8E93"
            style={styles.searchInput}
            autoCapitalize="none"
          />
        </View>
      </View>

      {channels.length === 0 ? (
        <View style={[styles.center, { padding: 40 }]}>
          <Ionicons name="chatbubbles-outline" size={48} color="#8E8E93" />
          <Text style={[styles.emptyText, { color: colors.text || "#000000" }]}>
            No Conversations Yet
          </Text>
          <Text style={styles.actionLabelText}>
            Tap the compose button or open Contacts to start a discussion
            thread.
          </Text>
        </View>
      ) : (
        <FlatList
          data={channels} // 👈 Connected: Dynamic server items fuel row distribution
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <ChatItem
              item={item}
              isLast={index === channels.length - 1}
              onPress={() =>
                navigation.navigate("ChatRoom", {
                  channelId: item.id,
                  channelName: item.data?.name || "Telegram User",
                })
              }
            />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { justifyContent: "center", alignItems: "center" },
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
  chatRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 16,
  },
  avatarWrap: { paddingVertical: 10, marginRight: 12 },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#FFFFFF", fontSize: 20, fontWeight: "500" },
  chatMeta: {
    flex: 1,
    paddingRight: 16,
    paddingVertical: 10,
    justifyContent: "center",
  },
  chatTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 3,
  },
  nameContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    paddingRight: 8,
  },
  chatName: { fontSize: 16, fontWeight: "600" },
  chatTime: { fontSize: 14 },
  chatBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  chatMessage: { fontSize: 15, flex: 1, paddingRight: 10 },
  statusRight: { flexDirection: "row", alignItems: "center" },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  badgeText: { color: "#FFFFFF", fontSize: 13, fontWeight: "500" },
  divider: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 0.5,
  },
  leftActionPanel: { flexDirection: "row", width: 160 },
  rightActionPanel: { flexDirection: "row", width: 160 },
  actionButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  actionLabel: { color: "#FFFFFF", fontSize: 12, fontWeight: "500" },
  emptyText: { fontSize: 18, fontWeight: "600", marginTop: 12 },
  actionLabelText: {
    fontSize: 14,
    color: "#8E8E93",
    textAlign: "center",
    marginTop: 6,
    paddingHorizontal: 20,
  },
});
