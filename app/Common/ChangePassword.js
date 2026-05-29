import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, CheckCircle2, Lock, ShieldAlert } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import config from "../Utils/config";
import { useDialog } from '../Utils/DialogContext';
import { useLoader } from '../Utils/LoaderContext';
import { getSession } from '../Utils/session';

export default function ChangePassword({ navigation }) {
  const { showLoader, hideLoader } = useLoader();
  const { showDialog } = useDialog();

  const [userData, setUserData] = useState(null);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const session = await getSession();
        setUserData(session);
      } catch (error) {
        console.error("Error loading session:", error);
      }
    };
    loadSession();
  }, []);

  const isOldPasswordEmpty = oldPassword.trim().length === 0;
  const isPasswordEmpty = newPassword.trim().length === 0;
  const isConfirmEmpty = confirmPassword.trim().length === 0;
  const passwordsMatch = newPassword === confirmPassword;

  const handleUpdatePassword = async () => {
    setIsSubmitted(true);

    if (isOldPasswordEmpty || isPasswordEmpty || isConfirmEmpty || !passwordsMatch) {
      return;
    }

    try {
      showLoader();
      await callAPI("Update");
    } finally {
      hideLoader();
    }
  };

  const handleResetPassword = () => {
  showDialog({
    title: "Reset Password",
    message: "Are you sure you want to reset your password?",
    confirmText: "Yes",
    cancelText: "No",
    showCancel: true,
    iconColor: "#4FC3F7",
    Icon: ShieldAlert,
    onConfirm: async () => {
      try {
        showLoader();
        await callAPI("Reset"); 
      } finally {
        hideLoader();
      }
    }
  });
};


const callAPI = async (type) => {
  const apiUrl = `${config.API_BASE_URL}/app/ChangePassword`;

  const data = {
    Type: type,
    UserID: userData?.UserID,
    UserType: userData?.UserType,
    OldPassword: oldPassword,
    NewPassword: newPassword,
    AppID: userData?.AppID || "0",
  };

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Network response was not ok: ${response.statusText}`);
    }

    const result = await response.json();

    if (result?.Output === "success" && result?.Data) {

      if (result.Data === "success") {

        // UPDATE PASSWORD SUCCESS
        if (type === "Update") {
          showDialog({
            title: "Success",
            message: "Password has been updated successfully.",
            confirmText: "OK",
            showCancel: false,
            iconColor: "#4FC3F7",
            Icon: CheckCircle2,
            onConfirm: () => {
              setOldPassword("");
              setNewPassword("");
              setConfirmPassword("");
              navigation.goBack();
            }
          });
        } 
        // RESET PASSWORD SUCCESS
        else {
          showDialog({
            title: "Confirmation",
            message: "Password has been reset successfully. Your default password is 12345",
            confirmText: "OK",
            showCancel: false,
            iconColor: "#4FC3F7",
            Icon: CheckCircle2
          });
        }

      } else {
        showDialog({
          title: "Error",
          message: "There is some error found. Please check credentials again.",
          confirmText: "OK",
          showCancel: false,
          iconColor: "#FF5252",
          Icon: ShieldAlert
        });
      }

    } else {
      showDialog({
        title: "Error",
        message: "No data found or operation was not successful.",
        confirmText: "OK",
        showCancel: false,
        iconColor: "#FF5252",
        Icon: ShieldAlert
      });
    }

  } catch (error) {
    console.error("Error during API call:", error);

    showDialog({
      title: "Error",
      message: "Error during API call. Please try again.",
      confirmText: "OK",
      showCancel: false,
      iconColor: "#FF5252",
      Icon: ShieldAlert
    });
  }
};



  return (
    <LinearGradient
      colors={['#E3F2FD', '#F8FAFF', '#FFFFFF']}
      style={styles.container}
    >
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft color="#1A237E" size={24} />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.headerContainer}>
              <Text style={[styles.title, styles.textGlow]}>
                Change Password
              </Text>
              <Text style={styles.subtitle}>
                Please enter your password details below.
              </Text>
            </View>

            <View style={styles.formContainer}>

              {/* Old Password */}
              <Text style={styles.label}>Old Password</Text>
              <View style={[
                styles.inputWrapper,
                styles.glowBorder,
                (isSubmitted && isOldPasswordEmpty) && styles.errorBorder
              ]}>
                <Lock size={20} color="#4FC3F7" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter old password"
                  placeholderTextColor="#A0A0A0"
                  value={oldPassword}
                  onChangeText={(text) => {
                    setOldPassword(text);
                    if (isSubmitted) setIsSubmitted(false);
                  }}
                  secureTextEntry={!showPassword}
                />
              </View>
              {isSubmitted && isOldPasswordEmpty && (
                <Text style={[styles.helperText, { color: '#FF5252' }]}>
                  Old password is required.
                </Text>
              )}

              {/* New Password */}
              <Text style={styles.label}>New Password</Text>
              <View style={[
                styles.inputWrapper,
                styles.glowBorder,
                (isSubmitted && isPasswordEmpty) && styles.errorBorder
              ]}>
                <Lock size={20} color="#4FC3F7" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter new password"
                  placeholderTextColor="#A0A0A0"
                  value={newPassword}
                  onChangeText={(text) => {
                    setNewPassword(text);
                    if (isSubmitted) setIsSubmitted(false);
                  }}
                  secureTextEntry={!showPassword}
                />
              </View>
              {isSubmitted && isPasswordEmpty && (
                <Text style={[styles.helperText, { color: '#FF5252' }]}>
                  New password is required.
                </Text>
              )}

              {/* Confirm Password */}
              <Text style={styles.label}>Confirm Password</Text>
              <View style={[
                styles.inputWrapper,
                styles.glowBorder,
                (isSubmitted && (isConfirmEmpty || !passwordsMatch)) && styles.errorBorder
              ]}>
                <Lock size={20} color="#4FC3F7" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Repeat new password"
                  placeholderTextColor="#A0A0A0"
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    if (isSubmitted) setIsSubmitted(false);
                  }}
                  secureTextEntry={!showPassword}
                />
              </View>

              {isSubmitted && isConfirmEmpty && (
                <Text style={[styles.helperText, { color: '#FF5252' }]}>
                  Confirm password is required.
                </Text>
              )}
              {isSubmitted && !isConfirmEmpty && !passwordsMatch && (
                <Text style={[styles.helperText, { color: '#FF5252' }]}>
                  Passwords do not match.
                </Text>
              )}

              {/* 🔹 Forgot Password Link */}
              <TouchableOpacity
                style={styles.forgotPasswordContainer}
                onPress={handleResetPassword}
              >
                <Text style={styles.forgotPasswordText}>
                  Reset Password?
                </Text>
              </TouchableOpacity>

              {/* Update Button */}
              <TouchableOpacity
                style={[styles.resetBtn, styles.buttonGlow]}
                onPress={handleUpdatePassword}
                activeOpacity={0.8}
              >
                <View style={styles.resetBtnContent}>
                  <Text style={styles.resetBtnText}>Update Password</Text>
                </View>
              </TouchableOpacity>

            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A237E',
    marginLeft: 5
  },
  scrollContent: { paddingHorizontal: 30, paddingTop: 30, paddingBottom: 40 },
  headerContainer: { marginBottom: 30 },
  title: { fontSize: 28, fontWeight: '900', color: '#1A237E', lineHeight: 34 },
  textGlow: {
    textShadowColor: 'rgba(79, 195, 247, 0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  subtitle: { fontSize: 15, color: '#757575', marginTop: 15, lineHeight: 22 },
  formContainer: { width: '100%' },
  label: { fontSize: 14, fontWeight: '700', color: '#1A237E', marginBottom: 8, marginTop: 20, marginLeft: 4 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    paddingHorizontal: 15,
    height: 55,
    borderWidth: 1,
  },
  glowBorder: { borderColor: '#4FC3F7' },
  errorBorder: { borderColor: '#FF5252' },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 16, color: '#333', fontWeight: '500' },
  helperText: { fontSize: 12, marginTop: 6, marginLeft: 5, fontWeight: '600' },

  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    marginTop: 12,
    marginRight: 5,
  },
  forgotPasswordText: {
    color: '#4FC3F7',
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },

  resetBtn: {
    backgroundColor: '#4FC3F7',
    height: 50,
    borderRadius: 18,
    marginTop: 25,
  },
  resetBtnContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonGlow: {
    ...Platform.select({
      ios: {
        shadowColor: '#4FC3F7',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
      },
      android: { elevation: 10 }
    })
  },
  resetBtnText: { color: '#FFF', fontSize: 18, fontWeight: '800' },
});
