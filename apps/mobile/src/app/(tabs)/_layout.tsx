import { Tabs } from "expo-router/js-tabs";
import { fonts, useColors } from "@/theme";

export default function TabsLayout() {
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: c.ground },
        tabBarStyle: { backgroundColor: c.paper, borderTopColor: c.line },
        tabBarActiveTintColor: c.ink,
        tabBarInactiveTintColor: c.muted,
        tabBarIconStyle: { display: "none" },
        tabBarLabelStyle: { fontFamily: fonts.sansMedium, fontSize: 14 },
        tabBarItemStyle: { justifyContent: "center" },
      }}
    >
      <Tabs.Screen name="today" options={{ title: "Today" }} />
      <Tabs.Screen name="shelf" options={{ title: "Shelf" }} />
      <Tabs.Screen name="progress" options={{ title: "Progress" }} />
      <Tabs.Screen name="settings" options={{ title: "Settings" }} />
    </Tabs>
  );
}
