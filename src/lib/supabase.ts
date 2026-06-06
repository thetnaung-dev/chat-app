import AsyncStorage from "@react-native-async-storage/async-storage";
import { GoTrueClient } from "@supabase/auth-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase URL and anonymous key must be defined in .env");
}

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
