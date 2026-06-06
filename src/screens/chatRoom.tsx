import React, { useEffect, useState, useRef } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../theme/ThemeContext";
import { chatClient } from "../context/AuthContext"; //
import { sendChatMessage } from "../lib/chatService"; //

export default function ChatRoomScreen({
  route,
  navigation,
}: {
  route: any;
  navigation: any;
}) {
  const { channelId, channelName } = route.params;
  const { colors } = useTheme();

  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const flatListRef = useRef<FlatList>(null);

  const channel = chatClient.channel("messaging", channelId);

  useEffect(() => {
    async function initChannel() {
      try {
        // Watch the channel to load past history and sync websocket updates
        const state = await channel.watch();
        setMessages(state.messages || []);
      } catch (error) {
        console.error("Error loading chat room state:", error);
      } finally {
        setLoading(false);
      }
    }

    initChannel();

    // 👈 Listen for incoming real-time message events instantly
    const listener = channel.on("message.new", (event: any) => {
      // 👈 Explicit type declaration added
      if (event.message) {
        setMessages((prev) => [...prev, event.message]);
      }
    });

    return () => {
      listener.unsubscribe();
    };
  }, [channelId]);

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const messageToSend = inputText;
    setInputText(""); // Clear immediately for snappy UX

    try {
      await sendChatMessage(channelId, messageToSend);
      // Auto scroll to bottom when a message is dispatched
      setTimeout(
        () => flatListRef.current?.scrollToEnd({ animated: true }),
        100,
      );
    } catch (error) {
      console.error("Failed to transmit message:", error);
    }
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
        { backgroundColor: colors.background || "#E5DDD5" },
      ]}
      edges={["top", "bottom"]}
    >
      {/* iOS Telegram Style Top Header Navigation Bar */}
      <View
        style={[styles.header, { backgroundColor: colors.card || "#FFFFFF" }]}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerLeft}
        >
          <Ionicons name="chevron-back" size={24} color="#007AFF" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text
            style={[styles.headerTitle, { color: colors.text || "#000000" }]}
            numberOfLines={1}
          >
            {channelName}
          </Text>
          <Text style={styles.headerSubtitle}>online</Text>
        </View>
        <View style={{ width: 60 }} /> {/* Layout Spacer */}
      </View>

      {/* Message History Bubble List */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
          renderItem={({ item }) => {
            const isMyMessage = item.user?.id === chatClient.userID;

            return (
              <View
                style={[
                  styles.messageRow,
                  isMyMessage ? styles.myRow : styles.theirRow,
                ]}
              >
                <View
                  style={[
                    styles.bubble,
                    isMyMessage ? styles.myBubble : styles.theirBubble,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      { color: isMyMessage ? "#FFFFFF" : "#000000" },
                    ]}
                  >
                    {item.text}
                  </Text>
                  <Text
                    style={[
                      styles.timeText,
                      { color: isMyMessage ? "#E0E0E0" : "#8E8E93" },
                    ]}
                  >
                    {new Date(item.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>
              </View>
            );
          }}
        />

        {/* Telegram Bottom Input Text Box Composer */}
        <View
          style={[
            styles.inputBar,
            { backgroundColor: colors.card || "#FFFFFF" },
          ]}
        >
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="attach" size={24} color="#8E8E93" />
          </TouchableOpacity>

          <TextInput
            placeholder="Message"
            placeholderTextColor="#8E8E93"
            value={inputText}
            onChangeText={setInputText}
            style={[
              styles.inputField,
              {
                backgroundColor: colors.surfaceAlt || "#F2F2F7",
                color: colors.text || "#000",
              },
            ]}
            multiline
          />

          {inputText.trim().length > 0 ? (
            <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
              <Ionicons name="arrow-up-circle" size={32} color="#007AFF" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="mic-outline" size={24} color="#8E8E93" />
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { justifyContent: "center", alignItems: "center" },
  header: {
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 0.5,
    borderBottomColor: "#A7A7AA",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 8,
    width: 60,
  },
  backButtonText: { color: "#007AFF", fontSize: 17, marginLeft: -4 },
  headerCenter: { alignItems: "center", flex: 1 },
  headerTitle: { fontSize: 17, fontWeight: "600", textAlign: "center" },
  headerSubtitle: { fontSize: 12, color: "#34C759", marginTop: 1 },
  messageList: { paddingHorizontal: 12, paddingVertical: 16 },
  messageRow: { flexDirection: "row", marginBottom: 8, width: "100%" },
  myRow: { justifyContent: "flex-end" },
  theirRow: { justifyContent: "flex-start" },
  bubble: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    maxWidth: "75%",
    elevation: 1,
  },
  myBubble: { backgroundColor: "#0088CC", borderBottomRightRadius: 4 },
  theirBubble: { backgroundColor: "#FFFFFF", borderBottomLeftRadius: 4 },
  messageText: { fontSize: 16 },
  timeText: { fontSize: 11, textAlign: "right", marginTop: 4, minWidth: 40 },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderTopWidth: 0.5,
    borderTopColor: "#A7A7AA",
  },
  iconButton: { padding: 6 },
  inputField: {
    flex: 1,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 6,
    fontSize: 16,
    maxHeight: 100,
    marginHorizontal: 4,
  },
  sendButton: { paddingLeft: 4, paddingRight: 2 },
});
