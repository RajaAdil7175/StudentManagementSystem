import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const LOCAL_IP = "localhost";

const DEFAULT_URL = Platform.select({
  ios: `http://${LOCAL_IP}:5000`,
  android: `http://10.0.2.2:5000`, // Android Emulator loopback IP
  default: `http://${LOCAL_IP}:5000`,
});

let cachedApiUrl = DEFAULT_URL;

/**
 * Load the saved API url from AsyncStorage.
 * Call this during application bootstrap.
 */
export const loadConfigUrl = async () => {
  try {
    const savedUrl = await AsyncStorage.getItem("customApiUrl");
    if (savedUrl && savedUrl.trim()) {
      cachedApiUrl = savedUrl.trim();
    } else {
      cachedApiUrl = DEFAULT_URL;
    }
  } catch (error) {
    console.log("Error loading custom API url, using default:", error);
    cachedApiUrl = DEFAULT_URL;
  }
  console.log("🎒 [StudentApp] Resolved API URL:", cachedApiUrl);
  return cachedApiUrl;
};

/**
 * Retrieve the active API base URL.
 */
export const getApiUrl = () => {
  return cachedApiUrl;
};
