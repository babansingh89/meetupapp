import { createDrawerNavigator, DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import {
  Calendar,
  ChevronRight,
  Eye,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldAlert,
  User
} from 'lucide-react-native';

import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CommonActions } from '@react-navigation/native';
import { useDialog } from '../Utils/DialogContext';
import { getSession } from '../Utils/session';

import student_attendance from './student_attendance';
import StudentDashboard from './student_dashboard';
import StudentNotificationSettings from './student_notification_settings';
import student_profile from './student_profile';
import student_viewNotification from './student_viewnotification';
import student_viewpost from './student_viewpost';

const Drawer = createDrawerNavigator();

/* =========================
   CUSTOM DRAWER
========================= */
function CustomDrawerContent(props) {
  const { navigation } = props;
  const [userData, setUserData] = useState(null);
  const { showDialog } = useDialog();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    (async () => {
      const session = await getSession();
      setUserData(session);
    })();
  }, []);

  /* COLORFUL ICONS */
  const renderIcon = (Icon, color) => (
    <View style={[styles.iconBox, { backgroundColor: `${color}20` }]}>
      <Icon color={color} size={20} />
    </View>
  );

  return (
    <View style={styles.container}>

      <DrawerContentScrollView showsVerticalScrollIndicator={false}>

        {/* HEADER */}
        <View style={styles.header}>

          <Image
            source={{ uri: `https://meetupschool.com/schimage/${userData?.School_Logo}` }}
            style={styles.avatar}
          />

          <View style={{ flex: 1 }}>
            <Text style={styles.schoolName}>{userData?.School_Name}</Text>
            <Text style={styles.subText}>Student Panel</Text>
          </View>

          <ChevronRight color="#4FC3F7" />
        </View>

        {/* MENU */}
        <View style={styles.menuSection}>

          <DrawerItem
            label="Dashboard"
            labelStyle={styles.label}
            icon={() => renderIcon(LayoutDashboard, '#4FC3F7')}
            style={styles.item}
            onPress={() => navigation.navigate('StudentDashboard')}
          />

          <DrawerItem
            label="Profile"
            labelStyle={styles.label}
            icon={() => renderIcon(User, '#AB47BC')}
            style={styles.item}
            onPress={() => navigation.navigate('student_profile')}
          />

          <DrawerItem
            label="Attendance"
            labelStyle={styles.label}
            icon={() => renderIcon(Calendar, '#66BB6A')}
            style={styles.item}
            onPress={() => navigation.navigate('student_attendance')}
          />

          <DrawerItem
            label="View Posts"
            labelStyle={styles.label}
            icon={() => renderIcon(Eye, '#FFA726')}
            style={styles.item}
            onPress={() => navigation.navigate('student_viewpost')}
          />

          <DrawerItem
            label="Settings"
            labelStyle={styles.label}
            icon={() => renderIcon(Settings, '#EF5350')}
            style={styles.item}
            onPress={() => navigation.navigate('student_notification_settings')}
          />

        </View>

      </DrawerContentScrollView>

      {/* LOGOUT */}
      <View style={[styles.logoutWrap, { paddingBottom: insets.bottom + 10 }]}>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() =>
            showDialog({
              title: 'Logout',
              message: 'Do you really want to exit?',
              confirmText: 'Logout',
              showCancel: true,
              Icon: ShieldAlert,
              onConfirm: () => {
                navigation.dispatch(
                  CommonActions.reset({
                    index: 0,
                    routes: [{ name: 'Home' }],
                  })
                );
              },
            })
          }
        >
          <LogOut color="#fff" size={18} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

/* =========================
   NAVIGATOR
========================= */
export default function StudentDrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: { width: '85%' },
      }}
    >
      <Drawer.Screen name="StudentDashboard" component={StudentDashboard} />
      <Drawer.Screen name="student_profile" component={student_profile} />
      <Drawer.Screen name="student_attendance" component={student_attendance} />
      <Drawer.Screen name="student_notification_settings" component={StudentNotificationSettings} />
      <Drawer.Screen name="student_viewpost" component={student_viewpost} />
      <Drawer.Screen name="student_viewNotification" component={student_viewNotification} />
    </Drawer.Navigator>
  );
}

/* =========================
   STYLES (PRO UI)
========================= */
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F8FAFF',
  },

  /* HEADER */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomRightRadius: 30,
    borderBottomLeftRadius: 30,

    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
  },

  avatar: {
    width: 55,
    height: 55,
    borderRadius: 18,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#4FC3F7',
  },

  schoolName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1A237E',
  },

  subText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },

  /* MENU */
  menuSection: {
    marginTop: 20,
    paddingHorizontal: 10,
  },

  item: {
    marginVertical: 6,
    borderRadius: 14,
    backgroundColor: '#fff',
    paddingLeft: 10,

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },

  /* COLORFUL ICON BOX */
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* LOGOUT */
  logoutWrap: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },

  logoutBtn: {
    backgroundColor: '#4FC3F7',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',

    paddingVertical: 14,
    borderRadius: 16,

    shadowColor: '#4FC3F7',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },

  logoutText: {
    color: '#fff',
    fontWeight: '800',
    marginLeft: 8,
  },
});