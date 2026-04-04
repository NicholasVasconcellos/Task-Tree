import { Pressable, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Action {
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

interface ThreeDotMenuProps {
  actions: Action[];
}

export default function ThreeDotMenu({ actions }: ThreeDotMenuProps) {
  const showActionSheet = () => {
    Alert.alert(
      "Actions",
      undefined,
      [
        ...actions.map((action) => ({
          text: action.label,
          onPress: action.onPress,
          style: (action.destructive ? "destructive" : "default") as "destructive" | "default",
        })),
        { text: "Cancel", style: "cancel" as const },
      ],
    );
  };

  return (
    <Pressable onPress={showActionSheet} style={{ padding: 8 }}>
      <Ionicons name="ellipsis-vertical" size={22} color="#333" />
    </Pressable>
  );
}
