import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { savePushToken } from "@task-tree/shared/src/queries/notifications";

/**
 * Register for push notifications and save the Expo push token to Supabase.
 * Returns the token string, or null if registration failed.
 */
export async function registerForPushNotificationsAsync(): Promise<
  string | null
> {
  if (!Device.isDevice) {
    console.warn("Push notifications require a physical device");
    return null;
  }

  // Request permission
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.warn("Push notification permission not granted");
    return null;
  }

  // Android notification channel
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  // Get Expo push token using the EAS projectId
  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    "25b8a4b4-7ad3-4e65-9fd2-830dcbfb2a96";

  const tokenData = await Notifications.getExpoPushTokenAsync({
    projectId,
  });
  const expoPushToken = tokenData.data;

  // Save push token to Supabase
  await savePushToken(expoPushToken, Device.deviceName ?? undefined);

  return expoPushToken;
}

/**
 * Set up notification response handler (when user taps a notification).
 */
export function setupNotificationHandler(
  onNotificationPress?: (objectType: string, objectId: string) => void,
) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });

  const subscription = Notifications.addNotificationResponseReceivedListener(
    (response) => {
      const data = response.notification.request.content.data;
      if (data?.object_type && data?.object_id && onNotificationPress) {
        onNotificationPress(
          data.object_type as string,
          data.object_id as string,
        );
      }
    },
  );

  return subscription;
}
