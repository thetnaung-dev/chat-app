// import React, { useEffect, useState, useRef, useCallback } from "react";
// import {
//   FlatList,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View,
//   KeyboardAvoidingView,
//   Platform,
//   ActivityIndicator,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { Ionicons } from "@expo/vector-icons";
// import { useTheme } from "../theme/ThemeContext";
// import { chatClient } from "../context/AuthContext";
// import { sendChatMessage } from "../lib/chatService";

// export default function ChatRoomScreen({
//   route,
//   navigation,
// }: {
//   route: any;
//   navigation: any;
// }) {
//   const { channelId, channelName } = route.params;
//   const { colors } = useTheme();

//   const [messages, setMessages] = useState<any[]>([]);
//   const [inputText, setInputText] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const flatListRef = useRef<FlatList>(null);
//   const channelRef = useRef<any>(null);

//   // Wait for Stream client to be ready
//   const waitForClient = useCallback((): Promise<void> => {
//     return new Promise((resolve, reject) => {
//       if (chatClient.userID) return resolve();
//       let attempts = 0;
//       const interval = setInterval(() => {
//         attempts++;
//         if (chatClient.userID) {
//           clearInterval(interval);
//           resolve();
//         } else if (attempts >= 20) {
//           clearInterval(interval);
//           reject(new Error("Stream client not ready. Please try again."));
//         }
//       }, 500);
//     });
//   }, []);

//   useEffect(() => {
//     let active = true;

//     async function initChannel() {
//       try {
//         setLoading(true);
//         setError(null);

//         await waitForClient();

//         const ch = chatClient.channel("messaging", channelId);
//         channelRef.current = ch;

//         const state = await ch.watch();
//         // Mark as read when user opens the chat
//         await ch.markRead();

//         if (!active) return;

//         // Deduplicate messages by id
//         const unique = Array.from(
//           new Map((state.messages || []).map((m: any) => [m.id, m])).values(),
//         );
//         setMessages(unique);
//       } catch (err: any) {
//         if (!active) return;
//         console.error("Error loading chat room:", err);
//         setError(err.message || "Failed to load chat room.");
//       } finally {
//         if (active) setLoading(false);
//       }
//     }

//     initChannel();

//     return () => {
//       active = false;
//       channelRef.current?.stopWatching?.();
//     };
//   }, [channelId]);

//   // Separate effect for real-time listener — after channel is ready
//   useEffect(() => {
//     if (!channelRef.current) return;

//     const listener = channelRef.current.on("message.new", (event: any) => {
//       if (!event.message) return;
//       setMessages((prev) => {
//         // Prevent duplicates
//         const exists = prev.some((m) => m.id === event.message.id);
//         if (exists) return prev;
//         return [...prev, event.message];
//       });
//       setTimeout(
//         () => flatListRef.current?.scrollToEnd({ animated: true }),
//         100,
//       );
//     });

//     return () => listener.unsubscribe();
//   }, [loading]); // Re-attach after channel finishes loading

//   const handleSend = async () => {
//     const trimmed = inputText.trim();
//     if (!trimmed) return;
//     setInputText("");

//     try {
//       await sendChatMessage(channelId, trimmed);
//       setTimeout(
//         () => flatListRef.current?.scrollToEnd({ animated: true }),
//         100,
//       );
//     } catch (err) {
//       console.error("Failed to send message:", err);
//     }
//   };

//   if (loading) {
//     return (
//       <View
//         style={[
//           styles.screen,
//           styles.center,
//           { backgroundColor: colors.background },
//         ]}
//       >
//         <ActivityIndicator size="small" color={colors.accent || "#007AFF"} />
//         <Text style={{ color: colors.subtext, marginTop: 8 }}>
//           Connecting to chat...
//         </Text>
//       </View>
//     );
//   }

//   if (error) {
//     return (
//       <View
//         style={[
//           styles.screen,
//           styles.center,
//           { backgroundColor: colors.background },
//         ]}
//       >
//         <Ionicons name="warning-outline" size={40} color="#FF3B30" />
//         <Text
//           style={{
//             color: "#FF3B30",
//             marginTop: 8,
//             textAlign: "center",
//             paddingHorizontal: 24,
//           }}
//         >
//           {error}
//         </Text>
//         <TouchableOpacity
//           onPress={() => navigation.goBack()}
//           style={styles.retryButton}
//         >
//           <Text style={{ color: "#007AFF", fontWeight: "700" }}>Go Back</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   }

//   return (
//     <SafeAreaView
//       style={[styles.screen, { backgroundColor: colors.background }]}
//       edges={["top", "bottom"]}
//     >
//       {/* Header */}
//       <View style={[styles.header, { backgroundColor: colors.card }]}>
//         <TouchableOpacity
//           onPress={() => navigation.goBack()}
//           style={styles.headerLeft}
//         >
//           <Ionicons
//             name="chevron-back"
//             size={24}
//             color={colors.accent || "#007AFF"}
//           />
//           <Text
//             style={[
//               styles.backButtonText,
//               { color: colors.accent || "#007AFF" },
//             ]}
//           >
//             Back
//           </Text>
//         </TouchableOpacity>

//         <View style={styles.headerCenter}>
//           <Text
//             style={[styles.headerTitle, { color: colors.text }]}
//             numberOfLines={1}
//           >
//             {channelName}
//           </Text>
//           <Text style={styles.headerSubtitle}>online</Text>
//         </View>

//         <View style={{ width: 60 }} />
//       </View>

//       {/* Messages + Input */}
//       <KeyboardAvoidingView
//         style={{ flex: 1 }}
//         behavior={Platform.OS === "ios" ? "padding" : undefined}
//         keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
//       >
//         <FlatList
//           ref={flatListRef}
//           data={messages}
//           keyExtractor={(item) => item.id}
//           contentContainerStyle={styles.messageList}
//           onContentSizeChange={() =>
//             flatListRef.current?.scrollToEnd({ animated: false })
//           }
//           renderItem={({ item }) => {
//             const isMyMessage = item.user?.id === chatClient.userID;
//             return (
//               <View
//                 style={[
//                   styles.messageRow,
//                   isMyMessage ? styles.myRow : styles.theirRow,
//                 ]}
//               >
//                 {!isMyMessage && (
//                   <Text style={styles.senderName}>
//                     {item.user?.name || "Unknown"}
//                   </Text>
//                 )}
//                 <View
//                   style={[
//                     styles.bubble,
//                     isMyMessage ? styles.myBubble : styles.theirBubble,
//                   ]}
//                 >
//                   <Text
//                     style={[
//                       styles.messageText,
//                       {
//                         color: isMyMessage
//                           ? "#FFFFFF"
//                           : colors.text || "#000000",
//                       },
//                     ]}
//                   >
//                     {item.text}
//                   </Text>
//                   <Text
//                     style={[
//                       styles.timeText,
//                       { color: isMyMessage ? "#E0E0E0" : "#8E8E93" },
//                     ]}
//                   >
//                     {new Date(item.created_at).toLocaleTimeString([], {
//                       hour: "2-digit",
//                       minute: "2-digit",
//                     })}
//                   </Text>
//                 </View>
//               </View>
//             );
//           }}
//           ListEmptyComponent={
//             <View style={styles.emptyContainer}>
//               <Ionicons
//                 name="chatbubble-outline"
//                 size={48}
//                 color={colors.textMuted}
//               />
//               <Text style={{ color: colors.textMuted, marginTop: 8 }}>
//                 No messages yet. Say hello!
//               </Text>
//             </View>
//           }
//         />

//         {/* Input Bar */}
//         <View style={[styles.inputBar, { backgroundColor: colors.card }]}>
//           <TouchableOpacity style={styles.iconButton}>
//             <Ionicons name="attach" size={24} color="#8E8E93" />
//           </TouchableOpacity>

//           <TextInput
//             placeholder="Message"
//             placeholderTextColor="#08081b"
//             value={inputText}
//             onChangeText={setInputText}
//             style={[
//               styles.inputField,
//               {
//                 backgroundColor: colors.surfaceAlt || "#F2F2F7",
//                 color: colors.text || "#000",
//               },
//             ]}
//             multiline
//             onSubmitEditing={handleSend}
//           />

//           {inputText.trim().length > 0 ? (
//             <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
//               <Ionicons
//                 name="arrow-up-circle"
//                 size={32}
//                 color={colors.accent || "#007AFF"}
//               />
//             </TouchableOpacity>
//           ) : (
//             <TouchableOpacity style={styles.iconButton}>
//               <Ionicons name="mic-outline" size={24} color="#8E8E93" />
//             </TouchableOpacity>
//           )}
//         </View>
//       </KeyboardAvoidingView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   screen: { flex: 1 },
//   center: { justifyContent: "center", alignItems: "center" },
//   retryButton: {
//     marginTop: 16,
//     paddingHorizontal: 24,
//     paddingVertical: 10,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#007AFF",
//   },
//   header: {
//     height: 50,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     borderBottomWidth: 0.5,
//     borderBottomColor: "#A7A7AA",
//   },
//   headerLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingLeft: 8,
//     width: 60,
//   },
//   backButtonText: { fontSize: 17, marginLeft: -4 },
//   headerCenter: { alignItems: "center", flex: 1 },
//   headerTitle: { fontSize: 17, fontWeight: "600", textAlign: "center" },
//   headerSubtitle: { fontSize: 12, color: "#34C759", marginTop: 1 },
//   messageList: {
//     paddingHorizontal: 12,
//     paddingVertical: 16,
//     flexGrow: 1,
//   },
//   emptyContainer: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     paddingTop: 80,
//   },
//   messageRow: { marginBottom: 8, width: "100%" },
//   myRow: { alignItems: "flex-end" },
//   theirRow: { alignItems: "flex-start" },
//   senderName: {
//     fontSize: 12,
//     color: "#8E8E93",
//     marginBottom: 2,
//     marginLeft: 4,
//   },
//   bubble: {
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 16,
//     maxWidth: "75%",
//     elevation: 1,
//   },
//   myBubble: { backgroundColor: "#0088CC", borderBottomRightRadius: 4 },
//   theirBubble: { backgroundColor: "#FFFFFF", borderBottomLeftRadius: 4 },
//   messageText: { fontSize: 16 },
//   timeText: { fontSize: 11, textAlign: "right", marginTop: 4, minWidth: 40 },
//   inputBar: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 8,
//     paddingVertical: 6,
//     borderTopWidth: 0.5,
//     borderTopColor: "#A7A7AA",
//   },
//   iconButton: { padding: 6 },
//   inputField: {
//     flex: 1,
//     borderRadius: 18,
//     paddingHorizontal: 12,
//     paddingTop: 6,
//     paddingBottom: 6,
//     fontSize: 16,
//     maxHeight: 100,
//     marginHorizontal: 4,
//   },
//   sendButton: { paddingLeft: 4, paddingRight: 2 },
// });
import React, { useEffect, useState, useRef, useCallback } from "react";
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
import { chatClient } from "../context/AuthContext";
import { sendChatMessage } from "../lib/chatService";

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
  const [error, setError] = useState<string | null>(null);
  const [, forceUpdate] = useState(0); // for seen status re-render
  const flatListRef = useRef<FlatList>(null);
  const channelRef = useRef<any>(null);

  const waitForClient = useCallback((): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (chatClient.userID) return resolve();
      let attempts = 0;
      const interval = setInterval(() => {
        attempts++;
        if (chatClient.userID) {
          clearInterval(interval);
          resolve();
        } else if (attempts >= 20) {
          clearInterval(interval);
          reject(new Error("Stream client not ready. Please try again."));
        }
      }, 500);
    });
  }, []);

  // Check if other person has read up to this message
  const isMessageSeen = useCallback((message: any): boolean => {
    if (message.user?.id !== chatClient.userID) return false;

    const members = channelRef.current?.state?.members || {};
    const otherMember = Object.values(members).find(
      (m: any) => m.user_id !== chatClient.userID,
    ) as any;

    if (!otherMember?.last_read) return false;

    const lastRead = new Date(otherMember.last_read);
    const msgDate = new Date(message.created_at);
    return lastRead >= msgDate;
  }, []);

  useEffect(() => {
    let active = true;

    async function initChannel() {
      try {
        setLoading(true);
        setError(null);

        await waitForClient();

        const ch = chatClient.channel("messaging", channelId);
        channelRef.current = ch;

        const state = await ch.watch();
        await ch.markRead();

        if (!active) return;

        const unique = Array.from(
          new Map((state.messages || []).map((m: any) => [m.id, m])).values(),
        );
        setMessages(unique);
      } catch (err: any) {
        if (!active) return;
        console.error("Error loading chat room:", err);
        setError(err.message || "Failed to load chat room.");
      } finally {
        if (active) setLoading(false);
      }
    }

    initChannel();

    return () => {
      active = false;
      channelRef.current?.stopWatching?.();
    };
  }, [channelId]);

  // Real-time listeners
  useEffect(() => {
    if (!channelRef.current || loading) return;

    // New message listener
    const messageListener = channelRef.current.on(
      "message.new",
      (event: any) => {
        if (!event.message) return;
        setMessages((prev) => {
          const exists = prev.some((m) => m.id === event.message.id);
          if (exists) return prev;
          return [...prev, event.message];
        });
        // Mark as read if it's from the other person
        if (event.message.user?.id !== chatClient.userID) {
          channelRef.current?.markRead();
        }
        setTimeout(
          () => flatListRef.current?.scrollToEnd({ animated: true }),
          100,
        );
      },
    );

    // Read event listener — force re-render to update seen status
    const readListener = channelRef.current.on("message.read", (event: any) => {
      if (event.user?.id !== chatClient.userID) {
        forceUpdate((n) => n + 1);
      }
    });

    return () => {
      messageListener.unsubscribe();
      readListener.unsubscribe();
    };
  }, [loading]);

  const handleSend = async () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    setInputText("");

    try {
      await sendChatMessage(channelId, trimmed);
      setTimeout(
        () => flatListRef.current?.scrollToEnd({ animated: true }),
        100,
      );
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  if (loading) {
    return (
      <View
        style={[
          styles.screen,
          styles.center,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="small" color={colors.accent || "#007AFF"} />
        <Text style={{ color: colors.subtext, marginTop: 8 }}>
          Connecting to chat...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={[
          styles.screen,
          styles.center,
          { backgroundColor: colors.background },
        ]}
      >
        <Ionicons name="warning-outline" size={40} color="#FF3B30" />
        <Text
          style={{
            color: "#FF3B30",
            marginTop: 8,
            textAlign: "center",
            paddingHorizontal: 24,
          }}
        >
          {error}
        </Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.retryButton}
        >
          <Text style={{ color: "#007AFF", fontWeight: "700" }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.screen, { backgroundColor: colors.background }]}
      edges={["top", "bottom"]}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerLeft}
        >
          <Ionicons
            name="chevron-back"
            size={24}
            color={colors.accent || "#007AFF"}
          />
          <Text
            style={[
              styles.backButtonText,
              { color: colors.accent || "#007AFF" },
            ]}
          >
            Back
          </Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text
            style={[styles.headerTitle, { color: colors.text }]}
            numberOfLines={1}
          >
            {channelName}
          </Text>
          <Text style={styles.headerSubtitle}>online</Text>
        </View>

        <View style={{ width: 60 }} />
      </View>

      {/* Messages + Input */}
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
            flatListRef.current?.scrollToEnd({ animated: false })
          }
          renderItem={({ item }) => {
            const isMyMessage = item.user?.id === chatClient.userID;
            const seen = isMessageSeen(item);

            return (
              <View
                style={[
                  styles.messageRow,
                  isMyMessage ? styles.myRow : styles.theirRow,
                ]}
              >
                {!isMyMessage && (
                  <Text style={styles.senderName}>
                    {item.user?.name || "Unknown"}
                  </Text>
                )}
                <View
                  style={[
                    styles.bubble,
                    isMyMessage ? styles.myBubble : styles.theirBubble,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      {
                        color: isMyMessage
                          ? "#FFFFFF"
                          : colors.text || "#000000",
                      },
                    ]}
                  >
                    {item.text}
                  </Text>
                  <View style={styles.messageFooter}>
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
                    {isMyMessage && seen && (
                      <Text style={styles.seenText}>Seen</Text>
                    )}
                  </View>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="chatbubble-outline"
                size={48}
                color={colors.textMuted}
              />
              <Text style={{ color: colors.textMuted, marginTop: 8 }}>
                No messages yet. Say hello!
              </Text>
            </View>
          }
        />

        {/* Input Bar */}
        <View style={[styles.inputBar, { backgroundColor: colors.card }]}>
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
            onSubmitEditing={handleSend}
          />

          {inputText.trim().length > 0 ? (
            <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
              <Ionicons
                name="arrow-up-circle"
                size={32}
                color={colors.accent || "#007AFF"}
              />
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
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#007AFF",
  },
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
  backButtonText: { fontSize: 17, marginLeft: -4 },
  headerCenter: { alignItems: "center", flex: 1 },
  headerTitle: { fontSize: 17, fontWeight: "600", textAlign: "center" },
  headerSubtitle: { fontSize: 12, color: "#34C759", marginTop: 1 },
  messageList: {
    paddingHorizontal: 12,
    paddingVertical: 16,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
  },
  messageRow: { marginBottom: 8, width: "100%" },
  myRow: { alignItems: "flex-end" },
  theirRow: { alignItems: "flex-start" },
  senderName: {
    fontSize: 12,
    color: "#8E8E93",
    marginBottom: 2,
    marginLeft: 4,
  },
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
  messageFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    marginTop: 4,
  },
  timeText: { fontSize: 11, minWidth: 40, textAlign: "right" },
  seenText: {
    fontSize: 11,
    color: "#E0E0E0",
    fontStyle: "italic",
  },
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
