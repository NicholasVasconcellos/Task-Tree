import { Text, View } from "react-native";
import { SHARED_VERSION } from "@task-tree/shared";

export default function HomeScreen() {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontSize: 24, fontWeight: "bold" }}>Task Tree</Text>
      <Text>Shared package version: {SHARED_VERSION}</Text>
    </View>
  );
}
