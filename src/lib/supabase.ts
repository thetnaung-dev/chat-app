import AsyncStorage from "@react-native-async-storage/async-storage";
import { GoTrueClient } from "@supabase/auth-js";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase URL and anonymous key must be defined in .env");
}

// Auth-only client (keep as-is for your existing auth calls)
export const supabase = new GoTrueClient({
  url: `${supabaseUrl.replace(/\/$/, "")}/auth/v1`,
  headers: {
    apikey: supabaseAnonKey,
  },
  storageKey: "supabase-auth",
  persistSession: true,
  autoRefreshToken: true,
  storage: AsyncStorage as any,
});

// Full Supabase client for database queries
export const db = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage as any,
    persistSession: true,
    autoRefreshToken: true,
  },
});