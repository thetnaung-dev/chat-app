import { supabase } from "./supabase"; // Imports your existing Supabase client setup

interface StreamAuthResponse {
  token: string;
  apiKey: string;
  error?: string;
}

/**
 * Connects directly to your live Supabase Cloud Edge Function 
 * to request a signed GetStream JWT token.
 * @param userId The ID of your authenticated Supabase user
 */
export const fetchStreamTokenAndApiKey = async (userId: string): Promise<{ token: string; apiKey: string } | null> => {
  try {
    console.log(`🌐 [Edge Function] Contacting cloud gateway for user: ${userId}...`);
    
    // Points directly to your production Cloud project gateway
    const response = await fetch("https://blmwxotjyvwiqzuoujpm.supabase.co/functions/v1/get-stream-token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Passes your public anon key to get through the cloud gateway rules securely
        "Authorization": `Bearer ${process.env.EXPO_PUBLIC_SUPABASE_KEY}`, 
      },
      body: JSON.stringify({ userId }),
    });

    // 💡 DIAGNOSTIC: Check if the gateway is rejecting the request before parsing JSON
    console.log(`📡 [Edge Function] HTTP Status Code: ${response.status} ${response.statusText}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ [Edge Function] HTTP Failure! Server returned: ${errorText}`);
      return null;
    }

    const data: StreamAuthResponse = await response.json();

    // 💡 DIAGNOSTIC: Print exactly what data values your cloud backend is serving
    console.log("🔑 [Edge Function] Payload received from Supabase Cloud:", {
      hasToken: !!data.token,
      tokenPreview: data.token ? `${data.token.substring(0, 15)}...` : "NONE",
      apiKey: data.apiKey || "NONE",
      serverError: data.error || "NONE"
    });

    if (data.error) {
      console.error("❌ Cloud Edge function business logic error:", data.error);
      return null;
    }

    if (!data.token || !data.apiKey) {
      console.error("❌ Cloud Edge function returned empty credentials!");
      return null;
    }

    return { token: data.token, apiKey: data.apiKey };
  } catch (error) {
    console.error("❌ Failed to resolve network handshake to cloud edge function:", error);
    return null;
  }
};