import { useState } from "react";
import { Pressable } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import GridModal from "../../components/layout/GridModal";

export default function TabsLayout() {
  const [gridVisible, setGridVisible] = useState(false);

  const gridButton = () => (
    <Pressable onPress={() => setGridVisible(true)} style={{ marginRight: 16 }}>
      <Ionicons name="grid-outline" size={24} color="#333" />
    </Pressable>
  );

  return (
    <>
      <Tabs
        initialRouteName="projects"
        screenOptions={{
          tabBarActiveTintColor: "#2563eb",
          headerRight: gridButton,
        }}
      >
        <Tabs.Screen
          name="projects"
          options={{
            title: "Projects",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="folder-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="ideas"
          options={{
            title: "Ideas",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="bulb-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="planner"
          options={{
            title: "Planner",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="calendar-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="activity"
          options={{
            title: "Activity",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="pulse-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: "Search",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="search-outline" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
      <GridModal visible={gridVisible} onClose={() => setGridVisible(false)} />
    </>
  );
}
