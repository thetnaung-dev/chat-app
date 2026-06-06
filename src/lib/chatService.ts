import { chatClient } from "../context/AuthContext";

export interface ChatChannelData {
  id: string;
  type: string;
  name: string;
  memberCount?: number;
}

/**
 * Waits until Stream client is connected before proceeding
 */
const waitForClient = (): Promise<void> => {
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
        reject(new Error("⏱️ Stream client not ready after 10s. Please check your connection."));
      }
    }, 500);
  });
};

/**
 * 1. Create or Get a Direct Message Channel
 * UPDATED: Maps memberNames and optional accent colors explicitly for HomeScreen
 */
export const createChatChannel = async (
  channelId: string,
  type: string = "messaging",
  name: string,
  memberIds: string[],
  extraData?: Record<string, any>
): Promise<any> => {
  try {
    await waitForClient();

    const currentUserId = chatClient.userID!;
    // မိမိ ID ရော တစ်ဖက်လူ ID ရော နှစ်ခုလုံး ပါဝင်နေစေရန် ညှိယူခြင်း
    const completeMemberList = Array.from(new Set([currentUserId, ...memberIds]));

    // Construct memberNames object from extraData or fallback mapping if present
    const memberNames = extraData?.memberNames || {};

    const channelData = {
      name,
      members: completeMemberList,
      accent: extraData?.accent || "#52A9E5", // Matches item.data?.accent in ChatItem
      isSavedMessages: extraData?.isSavedMessages || false, // Matches item.data?.isSavedMessages in ChatItem
      memberNames, // Critical for getOtherPersonName mapping on HomeScreen
      ...extraData,
    } as any;

    // 💡 FIX: hide_empty_channels ကို ဒီနေရာမှာ ထည့်ပါက Object literal Error တက်သဖြင့် လုံးဝ မထည့်ထားပါ
    const channel = chatClient.channel(type, channelId, channelData);
    await channel.create();

    // Force update channel data even if channel already existed
    await channel.update(channelData);

    // Channel ကို တည်ဆောက်ပြီး စောင့်ကြည့်ခြင်း
    await channel.watch();

    console.log(`✅ Channel "${name}" initialized successfully!`);
    return channel;
  } catch (error) {
    console.error("❌ Error creating chat channel:", error);
    throw error;
  }
};

/**
 * 2. Get an existing channel by ID without creating
 */
export const getChatChannel = async (
  channelId: string,
  type: string = "messaging"
): Promise<any> => {
  try {
    await waitForClient();

    const channel = chatClient.channel(type, channelId);
    await channel.watch();
    return channel;
  } catch (error) {
    console.error(`❌ Error getting channel ${channelId}:`, error);
    throw error;
  }
};

/**
 * 3. Send a Message
 */
export const sendChatMessage = async (
  channelId: string,
  text: string,
  type: string = "messaging"
): Promise<any> => {
  try {
    await waitForClient();

    const channel = chatClient.channel(type, channelId);
    const response = await channel.sendMessage({
      text: text.trim(),
    });

    return response.message;
  } catch (error) {
    console.error(`❌ Error sending message to channel ${channelId}:`, error);
    throw error;
  }
};

/**
 * 4. Fetch all channels for the current user
 * OPTIMIZED: Added query option 'hide_empty_channels: false' legitimately here
 */
export const fetchUserChannels = async (
  type: string = "messaging"
): Promise<any[]> => {
  await waitForClient();

  const currentUserId = chatClient.userID!;
  const filters = { type, members: { $in: [currentUserId] } };
  const sort: any = [{ last_message_at: -1 }];

  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      await new Promise((res) => setTimeout(res, attempt * 1000));

      const channels = await chatClient.queryChannels(filters, sort, {
        watch: true,
        state: true,
        limit: 30,
      });

      console.log(`✅ Fetched ${channels.length} channels on attempt ${attempt}`);
      return channels;
    } catch (error: any) {
      console.warn(`⚠️ queryChannels attempt ${attempt}/5 failed: ${error.message}`);
      if (attempt === 5) {
        console.error("❌ Error querying user channel listings:", error.message);
        return [];
      }
    }
  }

  return [];
};

/**
 * 5. Delete a channel
 */
export const deleteChatChannel = async (
  channelId: string,
  type: string = "messaging"
): Promise<void> => {
  try {
    await waitForClient();

    const channel = chatClient.channel(type, channelId);
    await channel.delete();
    console.log(`🗑️ Channel "${channelId}" deleted.`);
  } catch (error) {
    console.error(`❌ Error deleting channel ${channelId}:`, error);
    throw error;
  }
};

/**
 * 6. Add members to a channel
 */
export const addMembersToChannel = async (
  channelId: string,
  memberIds: string[],
  type: string = "messaging"
): Promise<void> => {
  try {
    await waitForClient();

    const channel = chatClient.channel(type, channelId);
    await channel.addMembers(memberIds);
    console.log(`👥 Members added to channel "${channelId}".`);
  } catch (error) {
    console.error(`❌ Error adding members to channel ${channelId}:`, error);
    throw error;
  }
};

/**
 * 7. Remove a member from a channel
 */
export const removeMemberFromChannel = async (
  channelId: string,
  memberId: string,
  type: string = "messaging"
): Promise<void> => {
  try {
    await waitForClient();

    const channel = chatClient.channel(type, channelId);
    await channel.removeMembers([memberId]);
    console.log(`👤 Member "${memberId}" removed from channel "${channelId}".`);
  } catch (error) {
    console.error(`❌ Error removing member from channel ${channelId}:`, error);
    throw error;
  }
};

/**
 * 8. Mark all messages in a channel as read
 */
export const markChannelAsRead = async (
  channelId: string,
  type: string = "messaging"
): Promise<void> => {
  try {
    await waitForClient();

    const channel = chatClient.channel(type, channelId);
    await channel.markRead();
  } catch (error) {
    console.error(`❌ Error marking channel ${channelId} as read:`, error);
  }
};

/**
 * 9. Search messages across channels
 */
export const searchMessages = async (
  query: string,
  type: string = "messaging"
): Promise<any[]> => {
  try {
    await waitForClient();

    const currentUserId = chatClient.userID!;

    const results = await chatClient.search(
      { members: { $in: [currentUserId] }, type },
      query,
      { limit: 20 }
    );

    return results.results.map((r: any) => r.message);
  } catch (error) {
    console.error("❌ Error searching messages:", error);
    return [];
  }
};

/**
 * 10. Get unread count for current user
 */
export const getUnreadCount = async (): Promise<number> => {
  try {
    await waitForClient();

    const state = chatClient.user;
    return (state as any)?.total_unread_count ?? 0;
  } catch (error) {
    console.error("❌ Error getting unread count:", error);
    return 0;
  }
};