import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { StreamChat } from "stream-chat";
import { supabase } from "../lib/supabase";
import { fetchStreamTokenAndApiKey } from "../lib/stream";

// Static instance ကို စတင်သတ်မှတ်ခြင်း
export let chatClient = StreamChat.getInstance("yjky48drfu9x", {
  baseURL: "https://us-east.stream-io-api.com",
});

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (
    email: string,
    password: string,
    username?: string,
  ) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // စပ်လျဉ်းခြင်းမရှိဘဲ redundant ချိတ်ဆက်မှု ထပ်ခါထါခေါ်ခြင်းကို ကာကွယ်ရန် Ref သုံးခြင်း
  const connectedUserIdRef = React.useRef<string | null>(null);

  const handleStreamConnect = async (currentUser: User) => {
    // လက်ရှိ အသုံးပြုသူသည် ချိတ်ဆက်ဆဲ သို့မဟုတ် ချိတ်ဆက်ပြီးသားဖြစ်ပါက ဆက်မလုပ်ဘဲ ကျော်သွားမည်
    if (
      connectedUserIdRef.current === currentUser.id &&
      chatClient.userID === currentUser.id
    ) {
      return;
    }

    try {
      // အပြိုင်အဆိုင် လုပ်ဆောင်မှုများကို ပိတ်ဆို့ရန် Lock ချလိုက်ခြင်း
      connectedUserIdRef.current = currentUser.id;

      const streamCredentials = await fetchStreamTokenAndApiKey(currentUser.id);

      if (streamCredentials) {
        // 💡 ရှင်းလင်းချက်: ဒေသအလိုက် Gateway ပြောင်းလဲမှုကို သေချာစေရန်
        // ၎င်း method ကို တိုက်ရိုက်ခေါ်သုံးခြင်းက red line ကို ရှင်းစေပြီး instance လည်း အမှန်အလုပ်လုပ်စေသည်
        chatClient.setBaseURL("https://us-east.stream-io-api.com");

        // အသုံးပြုသူအဟောင်း ကျန်ရှိနေပါက WebSocket မချိတ်မီ အရင်ဖြတ်တောက်ခြင်း
        if (chatClient.userID && chatClient.userID !== currentUser.id) {
          await chatClient.disconnectUser();
        }

        await chatClient.connectUser(
          {
            id: currentUser.id,
            name:
              currentUser.user_metadata?.username ||
              currentUser.email?.split("@")[0] ||
              "User",
          },
          streamCredentials.token,
        );
        console.log("🚀 GetStream connection established successfully!");
      }
    } catch (error) {
      connectedUserIdRef.current = null; // Error ဖြစ်သွားပါက Lock ကို ပြန်ဖွင့်ပေးခြင်း
      console.error("❌ Failed to connect user to GetStream server:", error);
    }
  };

  const handleStreamDisconnect = async () => {
    try {
      connectedUserIdRef.current = null;
      if (chatClient && chatClient.userID) {
        await chatClient.disconnectUser();
        console.log("🔌 Disconnected safely from GetStream chat network.");
      }
    } catch (error) {
      console.error("❌ Error running GetStream disconnect routines:", error);
    }
  };

  useEffect(() => {
    let active = true;

    // 🌐 [Network Test] လက်ရှိ အင်တာနက်လိုင်းက server ကို လှမ်းမိရဲ့လား စမ်းသပ်ခြင်း
    fetch("https://us-east.stream-io-api.com")
      .then((res) =>
        console.log(
          "🌐 Network test: Reached GetStream Gateway successfully! Status:",
          res.status,
        ),
      )
      .catch((err) =>
        console.error(
          "🚨 Network test failed: Cannot resolve GetStream endpoint.",
          err,
        ),
      );

    // Supabase ရဲ့ Auth ပြောင်းလဲမှုများကို စောင့်ကြည့်ခြင်း
    const { data: authListener } = supabase.onAuthStateChange(
      async (event, currentSession) => {
        if (!active) return;

        const currentUser = currentSession?.user ?? null;

        setSession(currentSession ?? null);
        setUser(currentUser);
        setLoading(false);

        if (
          (event === "SIGNED_IN" || event === "INITIAL_SESSION") &&
          currentUser
        ) {
          await handleStreamConnect(currentUser);
        } else if (event === "SIGNED_OUT") {
          await handleStreamDisconnect();
        }
      },
    );

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo(
    () => ({
      session,
      user,
      loading,
      signIn: async (email: string, password: string) => {
        const { error } = await supabase.signInWithPassword({
          email,
          password,
        });
        return { error: error ? new Error(error.message) : null };
      },
      signUp: async (email: string, password: string, username?: string) => {
        const { error } = await supabase.signUp({
          email,
          password,
          options: {
            data: {
              username: username?.trim() || undefined,
              full_name: username?.trim() || undefined,
            },
          },
        });

        return {
          error: error
            ? new Error(
                error.message ||
                  "Database error saving new user. Please try again.",
              )
            : null,
        };
      },
      signOut: async () => {
        await handleStreamDisconnect();
        await supabase.signOut();
      },
    }),
    [loading, session, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
