import { ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import messaging, {
  AuthorizationStatus,
} from '@react-native-firebase/messaging';

import config from '../Utils/config';
import { useDialog } from '../Utils/DialogContext';
import { getSession } from '../Utils/session';

export default function StudentNotificationSettings({ navigation }) {
  const insets = useSafeAreaInsets();
  const { showDialog } = useDialog();

  const [isEnabled, setIsEnabled] = useState(false);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  /* ---------------- LOAD SESSION + STATUS ---------------- */
  useEffect(() => {
    const init = async () => {
      try {
        const session = await getSession();
        setUserData(session);

        if (session) {
          await fetchNotificationStatus(session);
        }
      } catch (error) {
        console.error('Initialization error:', error);
      } finally {
        setInitialized(true);
      }
    };

    init();
  }, []);

  /* ---------------- FETCH STATUS (PER DEVICE) ---------------- */
  const fetchNotificationStatus = async session => {
    try {
      const token = await messaging().getToken();

      const payload = {
        UserId: session.SR_ID,
        AppId: session.AppID,
        Token: token,
      };

      const response = await fetch(
        `${config.API_BASE_URL}/app/GetFCMToken`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) throw new Error('Status fetch failed');

      const result = await response.json();

      if (
        result?.isSuccess === 'success' &&
        Array.isArray(result.Data) &&
        result.Data.length > 0
      ) {
        setIsEnabled(Boolean(result.Data[0].IsEnabled));
      } else {
        setIsEnabled(false);
      }
    } catch (error) {
      console.log('Failed to fetch notification status:', error);
      setIsEnabled(false);
    }
  };

  /* ---------------- TOGGLE SWITCH ---------------- */
const toggleNotifications = async value => {
  if (!userData) return;

  setLoading(true);

  try {
    let permissionGranted = true;

    if (Platform.OS === 'ios') {
      const status = await messaging().hasPermission();
      if (
        status !== AuthorizationStatus.AUTHORIZED &&
        status !== AuthorizationStatus.PROVISIONAL
      ) {
        const reqStatus = await messaging().requestPermission();
        permissionGranted =
          reqStatus === AuthorizationStatus.AUTHORIZED ||
          reqStatus === AuthorizationStatus.PROVISIONAL;
      }
    }

    if (Platform.OS === 'android') {
      if (Platform.Version >= 33) {
        // Android 13+ requires runtime permission
        const status = await messaging().requestPermission();
        permissionGranted = status === AuthorizationStatus.AUTHORIZED;
      } else {
        // Android < 13: notifications auto-granted
        permissionGranted = true;
      }
    }

    if (!permissionGranted) {
      Alert.alert(
        'Permission Required',
        'Please enable notifications from system settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: Linking.openSettings },
        ]
      );
      setIsEnabled(false);
      return;
    }

    const token = await messaging().getToken();
    await saveTokenToServer(token, value);
    setIsEnabled(value);
  } catch (e) {
    console.log('Permission error:', e);
    setIsEnabled(!value);
  } finally {
    setLoading(false);
  }
};

  /* ---------------- SAVE TO SERVER ---------------- */
  const saveTokenToServer = async (token, enabled) => {
    const payload = {
      UserId: userData.SR_ID,
      AppId: userData.AppID,
      Token: token,
      DeviceType: Platform.OS,
      IsEnabled: enabled,
    };

    try {
      const response = await fetch(
        `${config.API_BASE_URL}/app/InsertUpdateFCMToken`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) throw new Error('Save failed');

      const result = await response.json();

      if (result.isSuccess === 'success') {
        showDialog({
          title: 'Success',
          message: enabled
            ? 'Notification setting enabled successfully'
            : 'Notification setting disabled successfully',
          confirmText: 'Ok',
          showCancel: false,
          iconColor: '#4CAF50',
          Icon: CheckCircle2,
        });
      } else {
        throw new Error(result.outputMessage);
      }
    } catch (error) {
      showDialog({
        title: 'Error',
        message: error.message || 'Something went wrong',
        confirmText: 'Ok',
        showCancel: false,
        iconColor: '#FF5252',
        Icon: ShieldAlert,
      });
    }
  };

  /* ---------------- UI ---------------- */
  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={[styles.topNav, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.menuIconContainer, styles.navShadow]}
        >
          <ArrowLeft color="#4FC3F7" size={26} />
        </TouchableOpacity>

        <Text style={styles.title}>Notifications</Text>
        <View style={{ width: 46 }} />
      </View>

      {/* CONTENT */}
      <View style={styles.centerContent}>
        <Text style={styles.label}>Enable Notifications</Text>

        {initialized && (
          <Switch
            value={isEnabled}
            disabled={loading}
            onValueChange={toggleNotifications}
            trackColor={{ false: '#ccc', true: '#4FC3F7' }}
            thumbColor="#fff"
          />
        )}
      </View>
    </View>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFF',
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A237E',
  },
  menuIconContainer: {
    backgroundColor: '#FFF',
    padding: 10,
    borderRadius: 14,
  },
  navShadow: {
    ...Platform.select({
      ios: {
        shadowColor: '#4FC3F7',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
      },
      android: { elevation: 8 },
    }),
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    marginBottom: 12,
    color: '#1A237E',
    fontWeight: '600',
  },
});
