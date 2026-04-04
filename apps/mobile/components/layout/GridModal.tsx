import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const PAGES = [
  { name: "Projects", route: "/(tabs)/projects", icon: "folder-outline" as const },
  { name: "Ideas", route: "/(tabs)/ideas", icon: "bulb-outline" as const },
  { name: "Planner", route: "/(tabs)/planner", icon: "calendar-outline" as const },
  { name: "Activity", route: "/(tabs)/activity", icon: "pulse-outline" as const },
  { name: "Search", route: "/(tabs)/search", icon: "search-outline" as const },
  { name: "Settings", route: "/settings", icon: "settings-outline" as const },
];

interface GridModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function GridModal({ visible, onClose }: GridModalProps) {
  const router = useRouter();

  const navigate = (route: string) => {
    onClose();
    router.push(route as never);
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.grid}>
          {PAGES.map((page) => (
            <Pressable
              key={page.name}
              style={styles.item}
              onPress={() => navigate(page.route)}
            >
              <Ionicons name={page.icon} size={28} color="#333" />
              <Text style={styles.label}>{page.name}</Text>
            </Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  grid: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    flexDirection: "row",
    flexWrap: "wrap",
    width: 280,
    justifyContent: "space-between",
  },
  item: {
    width: 80,
    alignItems: "center",
    paddingVertical: 12,
  },
  label: {
    marginTop: 6,
    fontSize: 12,
    color: "#333",
  },
});
