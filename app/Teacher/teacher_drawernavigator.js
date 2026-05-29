import { createDrawerNavigator, DrawerContentScrollView } from '@react-navigation/drawer';
import {
  Calendar,
  ChevronRight,
  Eye,
  LayoutDashboard,
  LockOpen,
  LogOut,
  Send,
  ShieldAlert
} from 'lucide-react-native';

import { useEffect, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { CommonActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDialog } from '../Utils/DialogContext';
import { getSession } from '../Utils/session';

import Teacher_ChangePassword from '../Common/ChangePassword';
import Teacher_Attendance from './teacher_attendance';
import TeacherDashboard from './teacher_dashboard';
import teacher_markAttendance from './teacher_markattendance';
import Teacher_Posting from './teacher_posting';
import teacher_viewNotification from './teacher_viewnotification';
import teacher_viewpost from './teacher_viewpost';

const Drawer = createDrawerNavigator();

/* =========================
   CUSTOM DRAWER CONTENT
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
  const MenuItem = ({ Icon, label, color, onPress }) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.85}>
      
      <View style={[styles.menuIconWrap, { backgroundColor: `${color}20` }]}>
        <Icon color={color} size={20} />
      </View>

      <Text style={styles.menuLabel}>{label}</Text>
      <ChevronRight color="#B0BEC5" size={18} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.drawerContainer}>
      <DrawerContentScrollView contentContainerStyle={{ paddingTop: insets.top }}>

        {/* PROFILE */}
        <View style={styles.profileCard}>
          <Image
            source={{ uri: `https://meetupschool.com/schimage/${userData?.School_Logo}` }}
            style={styles.avatar}
          />

          <View style={{ flex: 1 }}>
            <Text style={styles.schoolName}>{userData?.School_Name}</Text>
            <Text style={styles.subText}>Teacher Panel</Text>
          </View>

          <ChevronRight color="#4FC3F7" />
        </View>

        {/* MENU */}
        <MenuItem
          Icon={LayoutDashboard}
          label="Dashboard"
          color="#4FC3F7"
          onPress={() => navigation.navigate('TeacherDashboard')}
        />

        <MenuItem
          Icon={Calendar}
          label="My Attendance"
          color="#66BB6A"
          onPress={() => navigation.navigate('Teacher_Attendance')}
        />

        <MenuItem
          Icon={Calendar}
          label="Mark Attendance"
          color="#EF5350"
          onPress={() => navigation.navigate('teacher_markAttendance')}
        />

        <MenuItem
          Icon={Send}
          label="Teacher Posting"
          color="#FFA726"
          onPress={() => navigation.navigate('Teacher_Posting')}
        />

        <MenuItem
          Icon={Eye}
          label="View Posting"
          color="#AB47BC"
          onPress={() => navigation.navigate('teacher_viewpost')}
        />

        <MenuItem
          Icon={Eye}
          label="View Notification"
          color="#26A69A"
          onPress={() => navigation.navigate('teacher_viewNotification')}
        />

        <MenuItem
          Icon={LockOpen}
          label="Change Password"
          color="#5C6BC0"
          onPress={() => navigation.navigate('Teacher_ChangePassword')}
        />

      </DrawerContentScrollView>

      {/* LOGOUT */}
      <View style={{ paddingBottom: insets.bottom + 10 }}>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() =>
            showDialog({
              title: 'Alert',
              message: 'Are you sure want to exit?',
              confirmText: 'Exit',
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
export default function TeacherDrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          width: '85%',
          backgroundColor: '#F8FAFF',
        }
      }}
    >
      <Drawer.Screen name="TeacherDashboard" component={TeacherDashboard} />
      <Drawer.Screen name="Teacher_Attendance" component={Teacher_Attendance} />
      <Drawer.Screen name="Teacher_ChangePassword" component={Teacher_ChangePassword} />
      <Drawer.Screen name="Teacher_Posting" component={Teacher_Posting} />
      <Drawer.Screen name="teacher_viewpost" component={teacher_viewpost} />
      <Drawer.Screen name="teacher_viewNotification" component={teacher_viewNotification} />
      <Drawer.Screen name="teacher_markAttendance" component={teacher_markAttendance} />
    </Drawer.Navigator>
  );
}

/* =========================
   STYLES
========================= */
const styles = StyleSheet.create({

  drawerContainer: {
    flex: 1,
    backgroundColor: '#F8FAFF',
  },

  profileCard: {
    margin: 15,
    padding: 15,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',

    shadowColor: '#4FC3F7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 16,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#4FC3F7',
  },

  schoolName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#102A72',
  },

  subText: {
    fontSize: 12,
    color: '#6B7280',
  },

  /* MENU ITEM */
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 15,
    marginTop: 10,
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#fff',

    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },

  menuIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  menuLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },

  logoutBtn: {
    marginHorizontal: 15,
    marginTop: 15,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#4FC3F7',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',

    shadowColor: '#4FC3F7',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },

  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 8,
  },
});