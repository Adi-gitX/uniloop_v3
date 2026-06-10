import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { BlurView } from "expo-blur";
import { Icon } from "react-native-paper";

import AIChatScreen from "./AIChatScreen";
import TodayDashboardScreen from "./TodayDashboardScreen";
import CommunityFeedScreen from "./CommunityFeedScreen";
import GroupsScreen from "./GroupsScreen";
import ProfileScreen from "./ProfileScreen";
import AdminStack from "./AdminStack";

const Tab = createBottomTabNavigator();

const CustomTabBar = ({ state, descriptors, navigation }) => {
  return (
    <BlurView intensity={80} tint="dark" style={styles.tabBarContainer}>
      <View style={styles.tabBar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          let iconName = "home-outline";
          switch (route.name) {
            case "Today":
              iconName = "calendar-today";
              break;
            case "Genie":
              iconName = "robot-excited-outline";
              break;
            case "Feed":
              iconName = "newspaper-variant-outline";
              break;
            case "Groups":
              iconName = "account-group-outline";
              break;
            case "Profile":
              iconName = "account-circle-outline";
              break;
            case "Admin":
              iconName = "shield-account-outline";
              break;
          }

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              activeOpacity={0.9}
              style={styles.tabButton}
            >
              <View
                style={[
                  styles.iconWrapper,
                  isFocused && styles.activeIconWrapper,
                ]}
              >
                <BlurView
                  intensity={isFocused ? 0 : 40}
                  tint={isFocused ? "light" : "default"}
                  style={[
                    styles.iconBlur,
                    isFocused ? styles.iconBlurActive : styles.iconBlurInactive,
                  ]}
                >
                  <Icon
                    source={iconName}
                    size={24}
                    color={isFocused ? "#000" : "rgba(255,255,255,0.9)"}
                  />
                </BlurView>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </BlurView>
  );
};

const Routes = () => {
  return (
    <Tab.Navigator
      initialRouteName="Today"
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Today" component={TodayDashboardScreen} />
      <Tab.Screen name="Genie" component={AIChatScreen} />
      <Tab.Screen name="Feed" component={CommunityFeedScreen} />
      <Tab.Screen name="Groups" component={GroupsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      <Tab.Screen name="Admin" component={AdminStack} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    position: "absolute",
    bottom: 25,
    left: 20,
    right: 20,
    borderRadius: 40,
    overflow: "hidden",
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "rgba(20,20,20,0.55)",
    borderRadius: 40,
    height: 65,
    justifyContent: "space-around",
    alignItems: "center",
    borderColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 4 },
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapper: {
    width: 45,
    height: 45,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  iconBlur: {
    width: 45,
    height: 45,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
  },
  iconBlurInactive: {
    borderColor: "rgba(255,255,255,0.15)",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  iconBlurActive: {
    borderColor: "rgba(255,255,255,0.3)",
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  activeIconWrapper: {
    transform: [{ scale: 1.05 }],
  },
});

export default Routes;
