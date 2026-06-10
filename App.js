import { StatusBar } from "expo-status-bar";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Routes from "./screens/Navigation";
import SplashScreen from "./src/screens/SplashScreen";
import AuthScreen from "./src/screens/AuthScreen";
import AuthFlowScreen from "./src/screens/AuthFlowScreen";
import GlobalBackgroundLayout from "./components/ui/GlobalBackgroundLayout";

import ProfileScreen from "./screens/ProfileScreen";
import DatingProfileEditScreen from "./screens/DatingProfileEditScreen";
import DatingProfileScreen from "./screens/DatingProfileScreen";
import ChatListScreen from "./screens/ChatListScreen";
import ChatScreen from "./screens/ChatScreen";
import UserSearchScreen from "./screens/UserSearchScreen";

const Stack = createNativeStackNavigator();

// Development-only configuration can be added here if needed.
// The api.js service handles backend URL inference.

export default function App() {
  return (
    <SafeAreaProvider style={styles.container}>
      <NavigationContainer>
        <StatusBar style="dark" />
        <GlobalBackgroundLayout>
          <Stack.Navigator
            initialRouteName="Splash"
            screenOptions={{
              headerShown: false,
              animation: "fade_from_bottom",
              contentStyle: { backgroundColor: 'transparent' }, // Make screens transparent
            }}
          >
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen
              name="Auth"
              component={AuthScreen}
              options={{ animation: "slide_from_bottom" }}
            />
            <Stack.Screen
              name="AuthFlow"
              component={AuthFlowScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen name="Main" component={Routes} options={{ headerShown: false }} />
            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="DatingProfile"
              component={DatingProfileScreen}
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="DatingProfileEdit"
              component={DatingProfileEditScreen}
              options={{ animation: "slide_from_bottom" }}
            />
            <Stack.Screen
              name="ChatList"
              component={ChatListScreen}
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="Chat"
              component={ChatScreen}
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="UserSearch"
              component={UserSearchScreen}
              options={{ animation: "slide_from_bottom" }}
            />
          </Stack.Navigator>
        </GlobalBackgroundLayout>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#000",
  },
});
