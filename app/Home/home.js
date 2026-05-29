import {
  BadgeCheck,
  BookOpen,
  Calculator,
  CalendarCheck,
  GraduationCap,
  LibraryBig,
  NotebookPen,
  PencilRuler,
  School,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react-native';

import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen({ navigation }) {

  const obj2 = [
    [
      {
        id: 1001,
        name: 'Student',
        desc: 'You study in this school',
        color: '#4FC3F7',
      },

      {
        id: 1002,
        name: 'Teacher',
        desc: 'You teach in this school',
        color: '#1A237E',
      },
    ],

    [
      {
        id: 1004,
        name: 'Super Admin',
        desc: 'Administrator of school',
        color: '#E91E63',
      },
    ],

    [
      {
        id: 1005,
        name: 'Accounts',
        desc: 'Account section of school',
        color: '#4CAF50',
      },

      {
        id: 1006,
        name: 'Library',
        desc: 'School library',
        color: '#FF9800',
      },
    ],

    [
      {
        id: 1007,
        name: 'Attendance',
        desc: 'Face attendance',
        color: '#F44336',
      },
    ],
  ];

  const finalData = obj2.flat();

  const getWatermarkPosition = (index) => ({
    top: index % 2 === 0 ? -8 : undefined,
    bottom: index % 2 !== 0 ? -8 : undefined,
    right: -8,
    transform: [{ rotate: index % 2 === 0 ? '15deg' : '-15deg' }],
  });

  const getIcon = (item, watermark = false) => {

    const name = item.name.toLowerCase();
    const size = watermark ? 30 : 24;

    if (name.includes('student')) {
      return <GraduationCap color={item.color} size={size} />;
    }

    if (name.includes('teacher')) {
      return <BookOpen color={item.color} size={size} />;
    }

    if (name.includes('admin')) {
      return <ShieldCheck color={item.color} size={size} />;
    }

    if (name.includes('accounts')) {
      return <Calculator color={item.color} size={size} />;
    }

    if (name.includes('library')) {
      return <LibraryBig color={item.color} size={size} />;
    }

    if (name.includes('attendance')) {
      return <CalendarCheck color={item.color} size={size} />;
    }

    if (name.includes('parents')) {
      return <Users color={item.color} size={size} />;
    }

    return <User color={item.color} size={size} />;
  };

  const renderItem = ({ item, index }) => (

    <TouchableOpacity
      activeOpacity={0.92}
      style={[
        styles.card,
        {
          borderLeftColor: item.color,
          shadowColor: item.color,
        },
      ]}
      onPress={() =>
        navigation.navigate('Login', {
          userid: item.id,
          usertype: item.name,
        })
      }
    >

      {/* Gradient Background */}
      <LinearGradient
        colors={[
          `${item.color}35`,
          `${item.color}18`,
          `${item.color}08`,
          '#FFFFFF',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardGradient}
      />

      {/* Glow Circle */}
      <View
        style={[
          styles.glowCircle,
          {
            backgroundColor: `${item.color}18`,
          },
        ]}
      />

      {/* Watermark */}
      <View
        style={[
          styles.rightWatermark,
          getWatermarkPosition(index),
        ]}
      >
        {getIcon(item, true)}
      </View>

      <View style={styles.cardRow}>

        {/* Left Icon */}
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor: '#FFFFFF',
              borderColor: `${item.color}35`,
            },
          ]}
        >
          {getIcon(item)}
        </View>

        {/* Text */}
        <View style={styles.cardInfo}>

          <Text style={styles.userName}>
            {item.name}
          </Text>

          <Text
            style={styles.descriptionText}
            numberOfLines={2}
          >
            {item.desc}
          </Text>

        </View>

      </View>

    </TouchableOpacity>
  );

  return (

    <LinearGradient
      colors={[
        '#CFE8FF',
        '#EAF4FF',
        '#FFFFFF',
      ]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >

      {/* Background Design */}

      <View style={styles.bgElements} pointerEvents="none">

        <BookOpen
          size={130}
          color="rgba(33,150,243,0.12)"
          style={[
            styles.bgIcon,
            {
              top: 20,
              left: -35,
              transform: [{ rotate: '-18deg' }],
            },
          ]}
        />

        <PencilRuler
          size={110}
          color="rgba(76,175,80,0.11)"
          style={[
            styles.bgIcon,
            {
              top: 140,
              right: -25,
              transform: [{ rotate: '25deg' }],
            },
          ]}
        />

        <LibraryBig
          size={130}
          color="rgba(255,152,0,0.11)"
          style={[
            styles.bgIcon,
            {
              top: 280,
              left: -35,
              transform: [{ rotate: '-18deg' }],
            },
          ]}
        />

        <GraduationCap
          size={140}
          color="rgba(156,39,176,0.11)"
          style={[
            styles.bgIcon,
            {
              top: 390,
              right: -40,
              transform: [{ rotate: '14deg' }],
            },
          ]}
        />

        <NotebookPen
          size={110}
          color="rgba(244,67,54,0.10)"
          style={[
            styles.bgIcon,
            {
              top: 520,
              left: 10,
              transform: [{ rotate: '-10deg' }],
            },
          ]}
        />

        <School
          size={120}
          color="rgba(63,81,181,0.10)"
          style={[
            styles.bgIcon,
            {
              bottom: 110,
              right: 5,
              transform: [{ rotate: '-12deg' }],
            },
          ]}
        />

        <CalendarCheck
          size={100}
          color="rgba(233,30,99,0.10)"
          style={[
            styles.bgIcon,
            {
              bottom: 40,
              left: 20,
              transform: [{ rotate: '12deg' }],
            },
          ]}
        />

        <BadgeCheck
          size={90}
          color="rgba(0,188,212,0.10)"
          style={[
            styles.bgIcon,
            {
              bottom: 15,
              right: 110,
              transform: [{ rotate: '-15deg' }],
            },
          ]}
        />

      </View>

      <SafeAreaView style={{ flex: 1 }}>

        {/* Header */}

        <View style={styles.headerBox}>

          <Text style={styles.headerTitle}>
            Select Your Panel
          </Text>

          <Text style={styles.headerSub}>
            Securely continue with your assigned role
          </Text>

        </View>

        {/* Cards */}

        <FlatList
          data={finalData}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listPadding}
          showsVerticalScrollIndicator={false}
        />

        {/* Footer */}

        <View style={styles.footer}>

          <Text style={styles.footerText}>
            Copyright © 2024. All rights reserved.
          </Text>

          <Text style={styles.footerSubText}>
            Developed by R.V TECHNOLOGY PH-8777735516
          </Text>

        </View>

      </SafeAreaView>

    </LinearGradient>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
  },

  bgElements: {
    ...StyleSheet.absoluteFillObject,
  },

  bgIcon: {
    position: 'absolute',
    opacity: 0.85,
  },

  headerBox: {
    paddingHorizontal: 22,
    paddingTop: 16,
    marginBottom: 10,
  },

  headerTitle: {
    fontSize: 27,
    fontWeight: '900',
    color: '#102A72',
    letterSpacing: 0.3,
  },

  headerSub: {
    fontSize: 14,
    color: '#5B6475',
    marginTop: 5,
    letterSpacing: 0.2,
    fontWeight: 'bold'
  },

  listPadding: {
    paddingHorizontal: 18,
    paddingBottom: 100,
    paddingTop: 4,
  },

  card: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    padding: 15,
    borderRadius: 24,
    marginBottom: 15,
    borderLeftWidth: 5,
    overflow: 'hidden',

    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.18,
        shadowRadius: 12,
      },

      android: {
        elevation: 6,
      },
    }),
  },

  cardGradient: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },

  glowCircle: {
    position: 'absolute',
    width: 85,
    height: 85,
    borderRadius: 100,
    top: -15,
    right: -15,
    opacity: 0.55,
    zIndex: 0,
  },

  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 5,
  },

  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,

    overflow: 'hidden',
    position: 'relative',
    zIndex: 20,
    elevation: 20,

    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.12,
        shadowRadius: 5,
      },

      android: {
        elevation: 5,
      },
    }),
  },

  cardInfo: {
    flex: 1,
    marginLeft: 14,
    zIndex: 10,
  },

  userName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#102A72',
  },

  descriptionText: {
    fontSize: 13.5,
    color: '#6B7280',
    marginTop: 3,
    fontWeight: '800',
  },

  rightWatermark: {
    position: 'absolute',
    opacity: 0.08,
    zIndex: 0,
  },

  footer: {
    paddingVertical: 10,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(203,213,225,0.6)',
    backgroundColor: 'transparent',
  },

  footerText: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500',
  },

  footerSubText: {
    fontSize: 11,
    color: '#102A72',
    fontWeight: '800',
    marginTop: 2,
  },

});