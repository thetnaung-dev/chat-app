import { chatClient } from "../context/AuthContext"; //

/**
 * Interface structure for channel item representations
 */
export interface ChatChannelData {
  id: string;
  type: string;
  name: string;
  memberCount?: number;
}

/**
 * 1. Create a Channel
 * Creates a new chat room (e.g., messaging group or direct chat)
 * @param channelId Unique identifier for the channel (e.g., room name slug or UUID)
 * @param type The type of channel (defaults to 'messaging')
 * @param name The friendly display name of the channel
 * @param memberIds List of Supabase user IDs to add as members
 */
export const createChatChannel = async (
  channelId: string,
  type: string = "messaging",
  name: string,
  memberIds: string[]
): Promise<any> => {
  try {
    // Automatically include the logged-in user in the membership list
    const currentUserId = chatClient.userID;
    const completeMemberList = currentUserId 
      ? Array.from(new Set([currentUserId, ...memberIds]))
      : memberIds;

    // 💡 FIX: Added 'as any' to the configuration object to completely bypass
    // the rigid object literal property validation rules
    const channel = chatClient.channel(type, channelId, {
      name: name,
      members: completeMemberList,
    } as any); // 👈 Resolves "'name' does not exist" type errors

    // Creates the channel structure on GetStream servers if it doesn't exist
    await channel.create();
    console.log(`✅ Channel "${name}" initialized successfully!`);
    return channel;
  } catch (error) {
    console.error("❌ Error creating chat channel:", error);
    throw error;
  }
};

/**
 * 2. Send a Message
 * Dispatches a standard text message into a specific channel
 * @param channelId Unique identifier of target channel
 * @param text The actual message string
 * @param type The type of channel (defaults to 'messaging')
 */
export const sendChatMessage = async (
  channelId: string,
  text: string,
  type: string = "messaging"
): Promise<any> => {
  try {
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
 * 3. Fetch Channels
 * Queries and lists all channels that the currently authenticated user belongs to
 * @param type Filter by channel type (defaults to 'messaging')
 */
export const fetchUserChannels = async (type: string = "messaging"): Promise<any[]> => {
  try {
    const currentUserId = chatClient.userID;
    if (!currentUserId) {
      console.warn("⚠️ No user is currently logged into the GetStream engine.");
      return [];
    }

    // Filter rules: Find channels where the logged-in user is a member
    const filters = { members: { $in: [currentUserId] } };
    
    // Sort rules: Place channels with the newest activity at the top
    const sort: any = [{ last_message_at: -1 }];

    const channels = await chatClient.queryChannels(filters, sort, {
      watch: true, // Enable real-time updates via websockets automatically
      state: true,
    });

    return channels;
  } catch (error) {
    console.error("❌ Error querying user channel listings:", error);
    return [];
  }
};