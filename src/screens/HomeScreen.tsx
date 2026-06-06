import React, { useEffect, useState, useCallback } from "react";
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
import { fetchUserChannels } from "../lib/chatService";
import { useAuth, chatClient } from "../context/AuthContext";

function getOtherPersonName(item: any): string {
  const currentUserId = chatClient.userID;
  const memberNames = item.data?.memberNames;
  if (memberNames && currentUserId) {
    const entry = Object.entries(memberNames).find(
      ([id]) => id !== currentUserId,
    );
    if (entry) return entry[1] as string;
  }
  return item.data?.name || "Telegram User";
}

function ChatItem({
  item,
  isLast,
  onPress,
}: {
  item: any;
  isLast: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();

  const channelName = getOtherPersonName(item);
  const channelAccent = item.data?.accent || "#52A9E5";
  const isSavedMessages = item.data?.isSavedMessages || false;
  const unreadCount = item.countUnread?.() ?? item.unreadCount ?? 0;

  // Get other member's online status
  const otherMember = Object.values(item.state?.members || {}).find(
    (m: any) => m.user_id !== chatClient.userID,
  ) as any;
  const isOnline = otherMember?.user?.online ?? false;

  // Last message
  const latestMessageArray = item.state?.messages;
  const lastMessage =
    latestMessageArray && latestMessageArray.length > 0
      ? latestMessageArray[latestMessageArray.length - 1]
      : null;

  const lastMessageText = lastMessage
    ? lastMessage.attachments?.length > 0
      ? "📎 Attachment"
      : lastMessage.text || "No messages yet"
    : "No messages yet";

  const lastMessagePrefix = lastMessage
    ? lastMessage.user?.id === chatClient.userID
      ? "You: "
      : `${lastMessage.user?.name?.split(" ")[0] || ""}: `
    : "";

  const formatChatTime = () => {
    const dateSrc =
      item.data?.last_message_at || item.data?.updated_at || item.created_at;
    if (!dateSrc) return "";
    const now = new Date();
    const msgDate = new Date(dateSrc);
    const isToday = now.toDateString() === msgDate.toDateString();
    if (isToday) {
      return msgDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    return msgDate.toLocaleDateString([], { weekday: "short" });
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
        onPress={onPress}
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
            <View style={{ position: "relative" }}>
              <View style={[styles.avatar, { backgroundColor: channelAccent }]}>
                <Text style={styles.avatarText}>
                  {getAvatarLetter(channelName)}
                </Text>
              </View>
              {isOnline && (
                <View
                  style={[
                    styles.onlineDot,
                    { borderColor: colors.card || "#FFFFFF" },
                  ]}
                />
              )}
            </View>
          )}
        </View>

        <View style={{ flex: 1, position: "relative" }}>
          <View style={styles.chatMeta}>
            <View style={styles.chatTopRow}>
              <View style={styles.nameContainer}>
                <Text
                  style={[
                    styles.chatName,
                    {
                      color: colors.text || "#000000",
                      fontWeight: unreadCount > 0 ? "700" : "600",
                    },
                  ]}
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
                    fontWeight: unreadCount > 0 ? "600" : "400",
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
                  {
                    color:
                      unreadCount > 0
                        ? colors.text || "#000000"
                        : colors.subtext || "#8E8E93",
                    fontWeight: unreadCount > 0 ? "500" : "400",
                  },
                ]}
                numberOfLines={1}
              >
                <Text style={{ color: colors.subtext || "#8E8E93" }}>
                  {lastMessagePrefix}
                </Text>
                {lastMessageText}
              </Text>
              <View style={styles.statusRight}>
                {unreadCount > 0 && (
                  <View style={[styles.badge, { backgroundColor: "#007AFF" }]}>
                    <Text style={styles.badgeText}>
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </Text>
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
  const { streamReady } = useAuth();
  const [channels, setChannels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  const loadConversations = useCallback(async () => {
    try {
      const liveChannels = await fetchUserChannels("messaging");
      setChannels(liveChannels || []);
    } catch (err) {
      console.error("❌ Error loading conversations:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!streamReady || !chatClient.userID) return;

    loadConversations();

    const handleEvent = (event: any) => {
      if (
        event.type === "message.new" ||
        event.type === "notification.message_new" ||
        event.type === "channel.updated" ||
        event.type === "notification.added_to_channel" ||
        event.type === "message.read" ||
        event.type === "user.presence.changed" ||
        event.type === "user.updated"
      ) {
        loadConversations();
      }
    };

    const listener = chatClient.on(handleEvent);
    return () => listener.unsubscribe();
  }, [streamReady, retryCount, loadConversations]);

  const handleOpenChat = (item: any) => {
    const channelName = getOtherPersonName(item);
    navigation.navigate("ChatRoom", {
      channelId: item.id,
      channelName,
    });
  };

  if (!streamReady || (loading && channels.length === 0)) {
    return (
      <View
        style={[
          styles.screen,
          styles.center,
          { backgroundColor: colors.background || "#FFFFFF" },
        ]}
      >
        <ActivityIndicator size="small" color="#007AFF" />
        <Text style={{ color: colors.subtext || "#8E8E93", marginTop: 8 }}>
          {!streamReady ? "Connecting to server..." : "Loading chats..."}
        </Text>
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
        <TouchableOpacity onPress={() => navigation.navigate("Contacts")}>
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
        <View style={[styles.center, { padding: 40, flex: 1 }]}>
          <Ionicons name="chatbubbles-outline" size={48} color="#8E8E93" />
          <Text style={[styles.emptyText, { color: colors.text || "#000000" }]}>
            No Conversations Yet
          </Text>
          <Text style={styles.actionLabelText}>
            Tap the compose button or open Contacts to start a discussion.
          </Text>
          <TouchableOpacity
            onPress={() => setRetryCount((c) => c + 1)}
            style={styles.retryButton}
          >
            <Text style={{ color: "#007AFF", fontWeight: "700" }}>Refresh</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={channels}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <ChatItem
              item={item}
              isLast={index === channels.length - 1}
              onPress={() => handleOpenChat(item)}
            />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          onRefresh={loadConversations}
          refreshing={loading}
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
  onlineDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#34C759",
    borderWidth: 2,
  },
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
  chatName: { fontSize: 16 },
  chatTime: { fontSize: 13 },
  chatBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  chatMessage: { fontSize: 15, flex: 1, paddingRight: 10, lineHeight: 18 },
  statusRight: { flexDirection: "row", alignItems: "center" },
  badge: {
    minWidth: 22,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    marginLeft: 10,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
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
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#007AFF",
  },
});
