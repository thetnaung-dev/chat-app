import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { connect } from "https://deno.land/x/redis@v0.29.0/mod.ts" // (Optional if needed, but not for local token generation)
// We will use a lightweight pure-JS JWT library compatible with Deno edge environments to sign the Stream Token
import { create, getNumericDate } from "https://deno.land/x/djwt@v2.8/mod.ts"

// Change these two lines at the top:
const STREAM_API_KEY = Deno.env.get("GETSTREAM_API_KEY");
const STREAM_API_SECRET = Deno.env.get("GETSTREAM_SECRET_KEY");
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (!STREAM_API_KEY || !STREAM_API_SECRET) {
      throw new Error("Missing Stream credentials in backend environment variables.");
    }

    // 1. Get the payload passed from our React Native app
    const { userId } = await req.json();

    if (!userId) {
      return new Response(
        JSON.stringify({ error: "Missing required payload parameter: userId" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 2. Prepare the CryptoKey structure required by djwt
    const encoder = new TextEncoder();
    const keyData = encoder.encode(STREAM_API_SECRET);
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );

    // 3. Construct Stream payload tokens
    const payload = {
      user_id: userId,
      iat: getNumericDate(0), // Issued at now time
    };

    // 4. Generate the signed JWT token string using HS256 encryption
    const token = await create({ alg: "HS256", type: "JWT" }, payload, cryptoKey);

    return new Response(
      JSON.stringify({ token, apiKey: STREAM_API_KEY }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
})