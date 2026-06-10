import React from "react";
import { View, StyleSheet, TouchableOpacity, Platform } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { BlurView } from "expo-blur";
import { Icon } from "react-native-paper";

import AIChatScreen from "./AIChatScreen";
import TodayDashboardScreen from "./TodayDashboardScreen";
import CommunityFeedScreen from "./CommunityFeedScreen";
import GroupsScreen from "./GroupsScreen";
// ProfileScreen moved to App.js
import AdminStack from "./AdminStack";
import useUIStore from "../stores/useUIStore";
import { useEffect, useRef } from "react";
import { Animated } from "react-native";

const Tab = createBottomTabNavigator();

const CustomTabBar = ({ state, descriptors, navigation }) => {
  const { isTabBarVisible } = useUIStore();
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: isTabBarVisible ? 0 : 100, // Slide down 100px to hide
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isTabBarVisible]);

  return (
    <Animated.View style={[styles.outerWrapper, { transform: [{ translateY }] }]}>
      <BlurView intensity={90} tint="light" style={styles.tabBarContainer}>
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

            let iconName;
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
              case "Admin":
                iconName = "shield-account-outline";
                break;
              default:
                iconName = "home-outline";
            }

            return (
              <TouchableOpacity
                key={route.key}
                onPress={onPress}
                activeOpacity={0.7}
                style={styles.tabButton}
              >
                <View
                  style={[
                    styles.iconWrapper,
                    isFocused && styles.activeIconWrapper,
                  ]}
                >
                  <Icon
                    source={iconName}
                    size={24}
                    color={isFocused ? "#000000" : "#999999"}
                  />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </BlurView>
    </Animated.View>
  );
};

const Routes = () => (
  <Tab.Navigator
    initialRouteName="Today"
    screenOptions={{
      headerShown: false,
    }}
    sceneContainerStyle={{ backgroundColor: 'transparent' }}
    tabBar={(props) => <CustomTabBar {...props} />}
  >
    <Tab.Screen name="Today" component={TodayDashboardScreen} />
    <Tab.Screen name="Genie" component={AIChatScreen} />
    <Tab.Screen name="Feed" component={CommunityFeedScreen} />
    <Tab.Screen name="Groups" component={GroupsScreen} />
    <Tab.Screen name="Admin" component={AdminStack} />
  </Tab.Navigator>
);

const styles = StyleSheet.create({
  outerWrapper: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  tabBarContainer: {
    borderRadius: 30,
    overflow: "hidden",
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  tabBar: {
    flexDirection: "row",
    height: 65,
    justifyContent: "space-around",
    alignItems: "center",
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  activeIconWrapper: {
    backgroundColor: "rgba(0,0,0,0.05)",
  },
});

export default Routes;
