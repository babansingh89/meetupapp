import {
  ArrowRight,
  BellRing,
  Calendar,
  Eye,
  Menu,
  User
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

export default function StudentDashboard({ navigation }) {
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const session = await getSession();
        setUserData(session);
      } catch (error) {
        console.error(error);
      }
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
    { id: 1, title: 'My Attendance', icon: Calendar, count: 'Monthly Attendance', color: '#66BB6A', screen: 'student_attendance' },
    { id: 2, title: 'My Profile', icon: User, count: 'Edit info', color: '#4FC3F7', screen: 'student_profile' },
    { id: 3, title: 'View Post', icon: Eye, count: 'View Posting', color: '#AB47BC', screen: 'student_viewpost' },
    { id: 4, title: 'Notice Board', icon: BellRing, count: 'View Notice', color: '#26A69A', screen: 'student_viewNotification' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* BACKGROUND LAYERS */}
      <View style={styles.bg1} />
      <View style={styles.bg2} />

      {/* HEADER */}
      <View style={styles.topNav}>
        <TouchableOpacity
          onPress={() => navigation.openDrawer()}
          style={[styles.menuIcon, styles.shadow]}
        >
          <Menu color="#4FC3F7" size={26} />
        </TouchableOpacity>

        <Image
          source={{ uri: `https://meetupschool.com/schimage/${userData?.School_Logo}` }}
          style={styles.avatar}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* WELCOME */}
        <View style={styles.welcome}>
          <Text style={styles.hiText}>Hi, {userData?.SName}</Text>
          <View style={styles.dateChip}>
            <Text style={styles.dateText}>{getFormattedDate()}</Text>
          </View>
        </View>

        {/* OVERALL CARD */}
        <View style={[styles.overallCard, styles.shadow]}>
          <View>
            <Text style={styles.overallTitle}>Overall Progress</Text>
            <Text style={styles.overallSub}>Keep improving daily</Text>
          </View>

          <View style={styles.circle}>
            <Text style={styles.percent}>85%</Text>
          </View>
        </View>

        <Text style={styles.label}>MY ACADEMICS</Text>

        {/* CARDS */}
        <View style={styles.grid}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => navigation.navigate(item.screen)}
              style={[styles.card, { shadowColor: item.color }]}
              activeOpacity={0.9}
            >

              {/* TOP BAR */}
              <View style={[styles.topBar, { backgroundColor: item.color }]} />

              {/* BACKGROUND ICON */}
              <item.icon size={80} color={item.color} style={styles.bgIcon} />

              {/* ICON */}
              <View style={[styles.iconBox, { backgroundColor: `${item.color}15` }]}>
                <item.icon size={22} color={item.color} />
              </View>

              {/* TEXT */}
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.subtitle}>{item.count}</Text>

              {/* ARROW */}
              <View style={styles.arrow}>
                <ArrowRight size={16} color={item.color} />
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
    backgroundColor: '#F4F8FF',
  },

  /* BACKGROUND */
  bg1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(79,195,247,0.12)',
    top: -80,
    right: -100,
  },

  bg2: {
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
    paddingTop: 50,
  },

  menuIcon: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 14,
  },

  shadow: {
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 5 },
      },
      android: { elevation: 6 }
    })
  },

  avatar: {
    width: 45,
    height: 45,
    borderRadius: 15,
  },

  scroll: {
    paddingBottom: 40,
  },

  welcome: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 20,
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
    fontWeight: '700',
    color: '#4FC3F7',
  },

  overallCard: {
    margin: 20,
    backgroundColor: '#4FC3F7',
    borderRadius: 25,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  overallTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
  },

  overallSub: {
    color: '#fff',
    opacity: 0.8,
    marginTop: 4,
  },

  circle: {
    width: 55,
    height: 55,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },

  percent: {
    color: '#fff',
    fontWeight: '900',
  },

  label: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
    fontSize: 12,
    fontWeight: '800',
    color: '#9AA5B1',
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },

  /* CARD */
  card: {
    width: (width / 2) - 30,
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 16,
    marginBottom: 18,
    overflow: 'hidden',

    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 15,
    elevation: 5,
  },

  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },

  bgIcon: {
    position: 'absolute',
    right: -15,
    bottom: -15,
    opacity: 0.06,
  },

  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },

  title: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },

  subtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 3,
  },

  arrow: {
    marginTop: 12,
    alignItems: 'flex-end',
  },
});