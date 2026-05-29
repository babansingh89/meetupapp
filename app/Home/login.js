import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  BadgeCheck,
  BookOpen,
  CalendarCheck,
  Lock,
  LogIn,
  NotebookPen,
  PencilRuler,
  School,
  ShieldAlert,
  Trash2,
  User
} from 'lucide-react-native';

import { useState } from 'react';

import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { ConfirmationDialog } from '../ConfirmationDialog/ConfirmationDialog';
import config from "../Utils/config";
import { useDialog } from '../Utils/DialogContext';
import { useLoader } from '../Utils/LoaderContext';
import { saveSession } from '../Utils/session';

export default function Login({ route, navigation }) {

  const { userid, usertype } = route.params;

  const { showLoader, hideLoader } = useLoader();
  const { showDialog } = useDialog();

  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  //   const [username, setUsername] = useState('8250326232');  //6896999999
  // const [password, setPassword] = useState('123456');

  //   const [username, setUsername] = useState('skk182');
  // const [password, setPassword] = useState('1234567');

  const [showPassword, setShowPassword] = useState(false);

  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPassFocused, setIsPassFocused] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);

  const [isSubmitted, setIsSubmitted] = useState(false);

  const isUsernameEmpty = username.trim().length === 0;
  const isPasswordEmpty = password.trim().length === 0;

  const handleLogin = async () => {

    setIsSubmitted(true);

    if (!isUsernameEmpty && !isPasswordEmpty) {

      try {

        showLoader();

        await callAPI();

      }
      catch (error) {

        showDialog({
          title: "Error",
          message: "Login failed. Please try again.",
          confirmText: "Got it",
          showCancel: false,
          iconColor: "#FF5252",
          Icon: ShieldAlert
        });

      }
      finally {
        hideLoader();
      }
    }
  };

  const callAPI = async () => {

    const apiUrl = `${config.API_BASE_URL}/Account/CheckAdminAuthentication_App`;

    const data = {
      userType: usertype,
      Email: username,
      Password: password,
      AppID: config.AppID,
      Domain: "meetupschool.com",
    };

    try {

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.statusText}`);
      }

      const result = await response.json();

      if (result.Output === "success") {

        const retData = result.Data;

        if (retData.UserID != null) {

          const userDetail = {
            School_Name: retData.Name,
            School_Logo: retData.SchoolLogo,
            UserType: retData.userType,
            UserID: retData.UserID,
            LoginID: retData.LoginID,
            AppID: retData.AppID,
            SR_ID: retData.SR_ID,
            SR_Pic: retData.SR_Pic,
            SR_Gender: retData.SR_Gender,
            SR_PhNo: retData.SR_PhNo,
            SR_Email: retData.SR_Email,
            SName: retData.SName,
            DOB: retData.DOB,
            ClassName: retData.ClassName,
            SectionName: retData.SectionName,
            Session_ActiveMonth: retData.Session_ActiveMonth,
            School_MediumType: retData.School_MediumType,
          };

          await saveSession(userDetail);

          if (usertype === "Student") {
            navigation.replace('StudentDrawer');
          }
          else if (usertype === "Teacher") {
            navigation.replace('TeacherDrawer');
          }

        } else {

          showDialog({
            title: "Warning",
            message: "Please Enter Correct Credential.",
            confirmText: "Ok",
            showCancel: false,
            iconColor: "#FF9100",
            Icon: AlertTriangle
          });

        }

      } else {

        showDialog({
          title: "Error",
          message: "Login failed.",
          confirmText: "Ok",
          showCancel: false,
          iconColor: "#FF5252",
          Icon: ShieldAlert
        });

      }

    } catch (error) {

      console.log("FETCH ERROR FULL:", error);

      Alert.alert(`Error: ${error}`);

    } finally {

      hideLoader();

    }
  };

  const handleDelete = () => {
    setModalVisible(false);
  };

  return (

    <LinearGradient
      colors={[
  '#E3F2FD',
  '#F8FAFF',
  '#FFFFFF',
      ]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >

      {/* BACKGROUND DESIGN */}

      <View style={styles.bgElements} pointerEvents="none">

        <BookOpen
          size={1000}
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
          size={1000}
          color="rgba(76,175,80,0.11)"
          style={[
            styles.bgIcon,
            {
              top: 80,
              right: -205,
              transform: [{ rotate: '35deg' }],
            },
          ]}
        />

        <NotebookPen
          size={120}
          color="rgba(255,152,0,0.11)"
          style={[
            styles.bgIcon,
            {
              top: 210,
              left: -30,
              transform: [{ rotate: '-15deg' }],
            },
          ]}
        />

        <School
          size={120}
          color="rgba(156,39,176,0.10)"
          style={[
            styles.bgIcon,
            {
              bottom: 160,
              right: -35,
              transform: [{ rotate: '12deg' }],
            },
          ]}
        />

        <CalendarCheck
          size={80}
          color="rgba(244,67,54,0.10)"
          style={[
            styles.bgIcon,
            {
              bottom: 80,
              left: 20,
              transform: [{ rotate: '-10deg' }],
            },
          ]}
        />

        <BadgeCheck
          size={800}
          color="rgba(0,188,212,0.10)"
          style={[
            styles.bgIcon,
            {
              bottom: 220,
              right: -150,
              transform: [{ rotate: '-25deg' }],
            },
          ]}
        />

      </View>

      <SafeAreaView style={{ flex: 1 }}>

<KeyboardAvoidingView
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  style={{ flex: 1 }}
>

  <View style={styles.screenContainer}>

    {/* MAIN CONTENT */}
    <View style={styles.mainContent}>

      {/* HEADER */}

      <View style={styles.headerContainer}>

        <Text style={[styles.title, styles.textGlow]}>
          Meetup School
        </Text>

        <Text style={styles.subtitle}>
          Enter your credentials to continue
        </Text>

      </View>

      {/* FORM CARD */}

      <View style={styles.formCard}>

        {/* USER NAME */}

        <Text style={styles.label}>
          User Name
        </Text>

        <View
          style={[
            styles.inputWrapper,
            isEmailFocused && styles.inputGlow,
            (isSubmitted && isUsernameEmpty) && styles.errorBorder
          ]}
        >

          <User
            size={20}
            color="#4FC3F7"
            style={styles.inputIcon}
          />

          <TextInput
            style={styles.input}
            placeholder="Enter user name"
            placeholderTextColor="#9CA3AF"
            value={username}
            onChangeText={(text) => {
              setUsername(text);
              if (isSubmitted) setIsSubmitted(false);
            }}
            autoCapitalize="none"
          />

        </View>

        {isSubmitted && isUsernameEmpty && (
          <Text style={styles.errorText}>
            User name is required
          </Text>
        )}

        {/* PASSWORD */}

        <Text style={styles.label}>
          Password
        </Text>

        <View
          style={[
            styles.inputWrapper,
            isPassFocused && styles.inputGlow,
            (isSubmitted && isPasswordEmpty) && styles.errorBorder
          ]}
        >

          <Lock
            size={20}
            color="#4FC3F7"
            style={styles.inputIcon}
          />

          <TextInput
            style={styles.input}
            placeholder="Enter password"
            placeholderTextColor="#9CA3AF"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (isSubmitted) setIsSubmitted(false);
            }}
            secureTextEntry={!showPassword}
          />

          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
          >
            <Text style={styles.showHideText}>
              {showPassword ? "Hide" : "Show"}
            </Text>
          </TouchableOpacity>

        </View>

        {isSubmitted && isPasswordEmpty && (
          <Text style={styles.errorText}>
            Password is required
          </Text>
        )}

        <TouchableOpacity style={styles.forgotBtn}>
          <Text style={styles.forgotText}>
            Forgot Password?
          </Text>
        </TouchableOpacity>

        {/* LOGIN BUTTON */}

        <TouchableOpacity
          style={styles.loginBtn}
          onPress={handleLogin}
          activeOpacity={0.9}
        >

          <LinearGradient
            colors={['#4FC3F7', '#1ecee5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.loginGradient}
          >

            <LogIn
              color="#FFF"
              size={21}
              style={styles.btnIcon}
            />

            <Text style={styles.loginBtnText}>
              Log In
            </Text>

          </LinearGradient>

        </TouchableOpacity>

      </View>

      {/* DIVIDER */}

      <View style={styles.dividerContainer}>

        <View style={styles.line} />

        <Text style={styles.dividerText}>
          Or Change User Panel
        </Text>

        <View style={styles.line} />

      </View>

      {/* FOOTER */}

      <View style={styles.footer}>

        <Text style={styles.footerText}>
          Access the User Panel here
        </Text>

        <TouchableOpacity
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.signUpText}>
            Click here
          </Text>
        </TouchableOpacity>

      </View>

    </View>

    {/* FIXED COPYRIGHT FOOTER */}

    <View style={styles.bottomFooter}>

      <Text style={styles.bottomFooterText}>
        Copyright © 2024. All rights reserved.
      </Text>

      <Text style={styles.bottomFooterSubText}>
        Developed by R.V TECHNOLOGY PH-8777735516
      </Text>

    </View>

  </View>

  <ConfirmationDialog
    visible={modalVisible}
    onClose={() => setModalVisible(false)}
    onConfirm={handleDelete}
    title="Delete article"
    message="Are you sure you want to delete this article?"
    confirmText="Delete"
    Icon={Trash2}
    iconColor="#FF5252"
  />

</KeyboardAvoidingView>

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
    opacity: 0.80,
  },

  scrollContent: {
  flexGrow: 1,
  paddingTop: 50,
  paddingBottom: 120,
  },

  headerContainer: {
    alignItems: 'center',
    marginBottom: 35,
  },
  mainContent: {
  paddingHorizontal: 24,
  paddingTop: 50,
},

  title: {
    fontSize: 34,
    fontWeight: '900',
    color: '#102A72',
    textAlign: 'center',
    letterSpacing: 0.3,
  },

  textGlow: {
    textShadowColor: 'rgba(79,195,247,0.35)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },

  subtitle: {
    fontSize: 15,
    color: '#5B6475',
    marginTop: 8,
    textAlign: 'center',
    fontWeight: '500',
  },

  formCard: {
    backgroundColor: 'transparent',
    borderRadius: 0,
    padding: 22,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#102A72',
    marginBottom: 8,
    marginTop: 16,
    marginLeft: 4,
  },

 inputWrapper: {
  flexDirection: 'row',
  alignItems: 'center',
  borderRadius: 10,
  paddingHorizontal: 14,
  height: 48,
  borderWidth: 1,
  borderColor: 'rgba(0,0,0,0.1)',
  backgroundColor: 'rgba(255,255,255,0.9)',
},

  inputGlow: {
    borderColor: '#4FC3F7',
    borderWidth: 1.5,
  },

  errorBorder: {
    borderColor: '#FF5252',
  },

  inputIcon: {
    marginRight: 10,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
    fontWeight: '600',
  },

  showHideText: {
    color: '#4FC3F7',
    fontWeight: '700',
    fontSize: 13,
  },

  errorText: {
    color: '#FF5252',
    fontSize: 12,
    marginTop: 5,
    marginLeft: 5,
    fontWeight: '600',
  },

  forgotBtn: {
    alignSelf: 'flex-end',
    marginTop: 12,
  },

  forgotText: {
    color: '#4FC3F7',
    fontWeight: '700',
    fontSize: 13,
  },

  loginBtn: {
    marginTop: 35,
    borderRadius: 18,
    overflow: 'hidden',

    ...Platform.select({
      ios: {
        shadowColor: '#4FC3F7',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
      },

      android: {
        elevation: 10,
      },
    }),
  },

  loginGradient: {
    height: 56,
    borderRadius: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  btnIcon: {
    marginRight: 10,
  },

  loginBtnText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.3,
  },

  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 38,
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#D1D5DB',
  },

  dividerText: {
    marginHorizontal: 15,
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '700',
  },

  footer: {
  flexDirection: 'row',
  justifyContent: 'center',
  marginTop: 25,
  },

  footerText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '500',
  },

  signUpText: {
    color: '#4FC3F7',
    fontWeight: '800',
    fontSize: 14,
    marginLeft: 4,
  },
screenContainer: {
  flex: 1,
  justifyContent: 'space-between',
},
 bottomFooter: {
  paddingVertical: 10,
  alignItems: 'center',
  borderTopWidth: 1,
  borderTopColor: 'rgba(203,213,225,0.6)',
  backgroundColor: 'transparent',
},

 bottomFooterText: {
  fontSize: 11,
  color: '#6B7280',
  fontWeight: '500',
},

 bottomFooterSubText: {
  fontSize: 11,
  color: '#102A72',
  fontWeight: '800',
  marginTop: 2,
},

});