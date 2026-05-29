import AsyncStorage from "@react-native-async-storage/async-storage";

const SESSION_KEY = "session";

/**
 * Save session data to phone storage
 * @param {Object} sessionData - Object containing school and user details
 */
export const saveSession = async (sessionData) => {
  try {
    const jsonValue = JSON.stringify(sessionData);
    await AsyncStorage.setItem(SESSION_KEY, jsonValue);
  } catch (error) {
    console.error("Failed to save session data:", error);
    throw error;
  }
};

/**
 * Retrieve session data from phone storage
 */
export const getSession = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(SESSION_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error("Failed to retrieve session data:", error);
    throw error;
  }
};

/**
 * Clear session data (Logout)
 */
export const clearSession = async () => {
  try {
    await AsyncStorage.removeItem(SESSION_KEY);
  } catch (error) {
    console.error("Failed to clear session data:", error);
    throw error;
  }
};


const SessionProvider = {
    saveSession,
    getSession,
    clearSession
};

export default SessionProvider;