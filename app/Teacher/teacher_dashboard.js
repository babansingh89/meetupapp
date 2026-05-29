import {
  ArrowRight,
  BellRing,
  Calendar,
  Eye,
  LockOpen,
  Menu,
  Send
} from 'lucide-react-native';

import { useEffect, useState } from 'react';
import {
  Dimensions,
  Image,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { getSession } from '../Utils/session';

const { width } = Dimensions.get('window');

export default function TeacherDashboard({ navigation }) {
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const loadSession = async () => {
      const session = await getSession();
      setUserData(session);
    };
    loadSession();
  }, []);

  const getFormattedDate = () => {
    const date = new Date();
    const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
    const day = date.toLocaleDateString('en-US', { day: '2-digit' });
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const year = date.toLocaleDateString('en-US', { year: '2-digit' });
    return `${weekday}, ${day}-${month}-${year}`;
  };

  const menuItems = [
    { id: 1, title: 'My Attendance', icon: Calendar, count: 'Daily attendance', color: '#4FC3F7', screen: 'Teacher_Attendance' },
    { id: 2, title: 'Mark Attendance', icon: Calendar, count: 'Mark Attendance', color: '#EF5350', screen: 'teacher_markAttendance' },
    { id: 3, title: 'Posting', icon: Send, count: 'Teacher Posting', color: '#FFA726', screen: 'Teacher_Posting' },
    { id: 4, title: 'View Post', icon: Eye, count: 'View Posting', color: '#AB47BC', screen: 'teacher_viewpost' },
    { id: 5, title: 'Notice Board', icon: BellRing, count: 'View Notice', color: '#5667d7', screen: 'teacher_viewNotification' },
    { id: 6, title: 'Password', icon: LockOpen, count: 'Change Password', color: '#66BB6A', screen: 'Teacher_ChangePassword' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* BACKGROUND */}
      <View style={styles.bgGlow1} />
      <View style={styles.bgGlow2} />

      {/* HEADER */}
      <View style={styles.topNav}>
        <TouchableOpacity
          onPress={() => navigation.openDrawer()}
          style={[styles.menuIconContainer, styles.navShadow]}
        >
          <Menu color="#4FC3F7" size={26} />
        </TouchableOpacity>

        <Image
          source={{ uri: `https://meetupschool.com/schimage/${userData?.School_Logo}` }}
          style={styles.avatarSmall}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollPadding}>

        {/* WELCOME */}
        <View style={styles.welcomeSection}>
          <Text style={styles.hiText}>Hi, {userData?.SName}</Text>

          <View style={styles.dateChip}>
            <Text style={styles.dateText}>{getFormattedDate()}</Text>
          </View>
        </View>

        {/* OVERVIEW */}
        <View style={[styles.overviewCard, styles.bannerShadow]}>
          <View>
            <Text style={styles.overviewTitle}>Overall Progress</Text>
            <Text style={styles.overviewSub}>Keep up the great work!</Text>
          </View>

          <View style={styles.progressCircle}>
            <Text style={styles.progressText}>85%</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>MY ACADEMICS</Text>

        {/* GRID */}
        <View style={styles.grid}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.gridCard, { shadowColor: item.color }]}
              activeOpacity={0.9}
              onPress={() => navigation.navigate(item.screen)}
            >

              {/* TOP BAR */}
              <View style={[styles.topBar, { backgroundColor: item.color }]} />

              {/*  BACKGROUND WATERMARK ICON */}
              <View style={styles.bgIconWrap}>
                <item.icon size={75} color={item.color} />
              </View>

              {/* ICON */}
              <View style={[styles.iconContainer, { backgroundColor: `${item.color}15` }]}>
                <item.icon color={item.color} size={24} />
              </View>

              {/* TEXT */}
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSubtitle}>{item.count}</Text>

              {/* ARROW */}
              <View style={styles.cardFooter}>
                <ArrowRight color={item.color} size={16} />
              </View>

            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F8FAFF',
  },

  bgGlow1: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(79,195,247,0.12)',
    top: -80,
    right: -100,
  },

  bgGlow2: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(171,71,188,0.10)',
    bottom: -80,
    left: -90,
  },

  topNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 35 : 50,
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
      android: {
        elevation: 8,
      }
    })
  },

  avatarSmall: {
    width: 45,
    height: 45,
    borderRadius: 15,
  },

  scrollPadding: {
    paddingBottom: 60,
  },

  welcomeSection: {
    paddingHorizontal: 20,
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  hiText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A237E',
  },

  dateChip: {
    backgroundColor: 'rgba(79,195,247,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  dateText: {
    fontSize: 12,
    color: '#4FC3F7',
    fontWeight: '700',
  },

  overviewCard: {
    backgroundColor: '#4FC3F7',
    marginHorizontal: 20,
    marginTop: 10,
    padding: 22,
    borderRadius: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  bannerShadow: {
    ...Platform.select({
      ios: {
        shadowColor: '#4FC3F7',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.4,
        shadowRadius: 15,
      },
      android: {
        elevation: 10,
      }
    })
  },

  overviewTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
  },

  overviewSub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
  },

  progressCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },

  progressText: {
    color: '#fff',
    fontWeight: '900',
  },

  sectionLabel: {
    marginHorizontal: 20,
    marginTop: 25,
    marginBottom: 15,
    fontSize: 12,
    fontWeight: '800',
    color: '#A0AEC0',
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },

  gridCard: {
    width: (width / 2) - 30,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 16,
    marginBottom: 18,

    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',

    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.08,
        shadowRadius: 14,
      },
      android: {
        elevation: 6,
      },
    }),
  },

  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    zIndex: 2,
  },

  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },

  cardSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },

  cardFooter: {
    marginTop: 14,
    alignItems: 'flex-end',
  },

  /*  NEW WATERMARK ICON */
  bgIconWrap: {
    position: 'absolute',
    right: -15,
    bottom: -15,
    opacity: 0.07,
    transform: [{ rotate: '15deg' }],
  },
});