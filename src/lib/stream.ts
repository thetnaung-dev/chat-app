import Constants from "expo-constants";

const SUPABASE_ANON_KEY =
  (Constants.expoConfig?.extra?.supabaseKey as string) ||
  process.env.EXPO_PUBLIC_SUPABASE_KEY ||
  "";

export const fetchStreamTokenAndApiKey = async (
  userId: string
): Promise<{ token: string; apiKey: string } | null> => {
  try {
    console.log("🔗 Calling edge function URL:", "https://blmwxotjyvwiqzuoujpm.supabase.co/functions/v1/get-stream-token");
    console.log("🔑 Auth key present:", !!SUPABASE_ANON_KEY);

    console.log(`🌐 [Edge Function] Contacting cloud gateway for user: ${userId}...`);

    const response = await fetch(
      "https://blmwxotjyvwiqzuoujpm.supabase.co/functions/v1/get-stream-token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ userId }),
      }
    );

    console.log(`📡 [Edge Function] HTTP Status Code: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ [Edge Function] HTTP Failure! Server returned: ${errorText}`);
      return null;
    }

    const data = await response.json();

    console.log("🔑 [Edge Function] Payload received from Supabase Cloud:", {
      hasToken: !!data.token,
      tokenPreview: data.token ? `${data.token.substring(0, 15)}...` : "NONE",
      apiKey: data.apiKey || "NONE",
      serverError: data.error || "NONE",
    });

    if (data.error || !data.token || !data.apiKey) return null;

    return { token: data.token, apiKey: data.apiKey };
  } catch (error) {
    console.error("❌ Failed to resolve network handshake to cloud edge function:", error);
    return null;
  }
};