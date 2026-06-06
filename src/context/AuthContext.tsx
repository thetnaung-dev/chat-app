import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { StreamChat } from "stream-chat";
import { supabase, db } from "../lib/supabase";
import { fetchStreamTokenAndApiKey } from "../lib/stream";

export const chatClient = StreamChat.getInstance("yjky48drfu9x");

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  streamReady: boolean;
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
  const [streamReady, setStreamReady] = useState(false);

  const connectedUserIdRef = useRef<string | null>(null);
  const connectingRef = useRef(false); // prevent race conditions

  const handleStreamConnect = async (currentUser: User, retries = 3) => {
    if (
      connectedUserIdRef.current === currentUser.id &&
      chatClient.userID === currentUser.id
    ) {
      setStreamReady(true);
      return;
    }

    if (connectingRef.current) return;
    connectingRef.current = true;

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        if (chatClient.userID && chatClient.userID !== currentUser.id) {
          await chatClient.disconnectUser();
          connectedUserIdRef.current = null;
        }

        const streamCredentials = await fetchStreamTokenAndApiKey(
          currentUser.id,
        );

        if (!streamCredentials?.token) {
          console.warn("⚠️ No Stream token received.");
          break;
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

        connectedUserIdRef.current = currentUser.id;
        setStreamReady(true);
        console.log(`🚀 Stream connected on attempt ${attempt}`);
        break; // success, stop retrying
      } catch (error) {
        console.warn(`⚠️ Stream connect attempt ${attempt}/${retries} failed`);
        if (attempt === retries) {
          connectedUserIdRef.current = null;
          setStreamReady(false);
          console.error("❌ Failed to connect to Stream:", error);
        } else {
          // Wait before retrying: 2s, 4s, 8s
          await new Promise((res) => setTimeout(res, attempt * 2000));
        }
      }
    }

    connectingRef.current = false;
  };

  const handleStreamDisconnect = async () => {
    try {
      connectedUserIdRef.current = null;
      connectingRef.current = false;
      setStreamReady(false);
      if (chatClient.userID) {
        await chatClient.disconnectUser();
        console.log("🔌 Stream disconnected safely.");
      }
    } catch (error) {
      console.error("❌ Stream disconnect error:", error);
    }
  };

  useEffect(() => {
    let active = true;

    const { data: authListener } = supabase.onAuthStateChange(
      (event, currentSession) => {
        if (!active) return;

        const currentUser = currentSession?.user ?? null;
        setSession(currentSession ?? null);
        setUser(currentUser);
        setLoading(false);

        // Use setTimeout to defer async work outside the sync callback
        if (
          (event === "SIGNED_IN" || event === "INITIAL_SESSION") &&
          currentUser
        ) {
          setTimeout(() => {
            if (active) handleStreamConnect(currentUser);
          }, 0);
        } else if (event === "SIGNED_OUT") {
          setTimeout(() => {
            if (active) handleStreamDisconnect();
          }, 0);
        }
      },
    );

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
      // 👇 REMOVED handleStreamDisconnect() from here to fix background token dropping on layout re-renders
    };
  }, []);

  const value = useMemo(
    () => ({
      session,
      user,
      loading,
      streamReady,
      signIn: async (email: string, password: string) => {
        const { error } = await supabase.signInWithPassword({
          email,
          password,
        });
        return { error: error ? new Error(error.message) : null };
      },
      signUp: async (email: string, password: string, username?: string) => {
        const trimmedUsername = username?.trim() || "";

        const { data, error: authError } = await supabase.signUp({
          email,
          password,
          options: {
            data: {
              username: trimmedUsername || undefined,
              full_name: trimmedUsername || undefined,
            },
          },
        });

        if (authError) {
          return { error: new Error(authError.message) };
        }

        if (!data.user) {
          return { error: new Error("Sign up failed. Please try again.") };
        }

        if (trimmedUsername) {
          const { error: profileError } = await db.from("profiles").upsert({
            id: data.user.id,
            username: trimmedUsername,
            full_name: trimmedUsername,
            updated_at: new Date().toISOString(),
          });

          if (profileError) {
            console.error("Profile insert error:", profileError);
          }
        }

        return { error: null };
      },
      signOut: async () => {
        // Explicitly disconnect only when a manual logging out event occurs
        await handleStreamDisconnect();
        await supabase.signOut();
      },
    }),
    [loading, session, user, streamReady],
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
