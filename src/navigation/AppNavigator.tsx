import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AuthScreen from "../screens/AuthScreen";
import AppearanceScreen from "../screens/AppearanceScreen";
import CallsScreen from "../screens/CallsScreen";
import ContactsScreen from "../screens/ContactsScreen";
import HomeScreen from "../screens/HomeScreen";
import SettingsScreen from "../screens/SettingsScreen";
import ChatRoomScreen from "../screens/chatRoom"; // 👈 Add this
import { useTheme } from "../theme/ThemeContext";
import { useAuth } from "../context/AuthContext";

export type RootStackParamList = {
  Auth: undefined;
  MainApp: undefined;
};

export type MainTabParamList = {
  Chats: undefined;
  Calls: undefined;
  Contacts: undefined;
  Settings: undefined;
};

export type ChatsStackParamList = {
  ChatList: undefined;
  ChatRoom: { channelId: string; channelName: string }; // 👈 Add this
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
const SettingsStackNav = createNativeStackNavigator();
const ChatsStackNav = createNativeStackNavigator<ChatsStackParamList>(); // 👈 Add this

function SettingsStack() {
  return (
    <SettingsStackNav.Navigator screenOptions={{ headerShown: false }}>
      <SettingsStackNav.Screen name="SettingsHome" component={SettingsScreen} />
      <SettingsStackNav.Screen name="Appearance" component={AppearanceScreen} />
    </SettingsStackNav.Navigator>
  );
}

// 👇 New ChatsStack wrapping HomeScreen + ChatRoom
function ChatsStack() {
  return (
    <ChatsStackNav.Navigator screenOptions={{ headerShown: false }}>
      <ChatsStackNav.Screen name="ChatList" component={HomeScreen} />
      <ChatsStackNav.Screen name="ChatRoom" component={ChatRoomScreen} />
    </ChatsStackNav.Navigator>
  );
}

function MainTabs() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.status,
          borderTopColor: colors.divider,
          height: 64,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
        },
        tabBarIcon: ({ color, size }) => {
          const iconName =
            route.name === "Chats"
              ? "chatbubble-ellipses-outline"
              : route.name === "Calls"
                ? "call-outline"
                : route.name === "Contacts"
                  ? "people-outline"
                  : "settings-outline";
          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Chats" component={ChatsStack} />
      <Tab.Screen name="Calls" component={CallsScreen} />
      <Tab.Screen name="Contacts" component={ContactsScreen} />
      <Tab.Screen name="Settings" component={SettingsStack} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { session, loading } = useAuth();

  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {session ? (
          <Stack.Screen name="MainApp" component={MainTabs} />
        ) : (
          <Stack.Screen name="Auth" component={AuthScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
