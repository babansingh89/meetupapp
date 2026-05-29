import { AlertTriangle, Calendar, Camera, CheckCircle2, ChevronLeft, GraduationCap, Mail, Phone, User } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { launchImageLibrary } from "react-native-image-picker";
import { PERMISSIONS, request, RESULTS } from "react-native-permissions";
import { SafeAreaView } from 'react-native-safe-area-context';
import config from "../Utils/config";
import { useDialog } from '../Utils/DialogContext';
import { useLoader } from '../Utils/LoaderContext';
import { getSession } from '../Utils/session';

const StudentProfile = ({ navigation }) => {
  const [userData, setUserData] = useState(null);
  const [imageUri, setImageUri] = useState(null);
  const { showLoader, hideLoader } = useLoader();
  const { showDialog } = useDialog();

  // Form States
  const [studentname, setStudentname] = useState('');
  const [dob, setDob] = useState('');
  const [className, setClassName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('male');

  // ✅ Validation States
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Logic checks for editable fields
  const isMobileEmpty = mobile.trim().length === 0;
  const isEmailEmpty = email.trim().length === 0;

  useEffect(() => {
    const loadSession = async () => {
      const session = await getSession();
      setUserData(session);

      if (session) {
        setStudentname(session.SName || '');
        setDob(session.DOB || '');
        setClassName(`${session.ClassName}-${session.SectionName}` || '');
        setMobile(session.SR_PhNo || '');
        setEmail(session.SR_Email || '');
        setGender(session.SR_Gender?.toLowerCase() || 'male');
      }
    };
    loadSession();
  }, []);

  const requestGalleryPermission = async () => {
    let permission;
    if (Platform.OS === "android") {
      permission = Platform.Version >= 33
        ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
        : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;
    } else {
      permission = PERMISSIONS.IOS.PHOTO_LIBRARY;
    }

    const result = await request(permission);
    if (result === RESULTS.GRANTED) return true;

    Alert.alert("Permission Denied", "Gallery access is required.");
    return false;
  };

  const pickImage = async () => {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) return;

    launchImageLibrary(
      { mediaType: "photo", quality: 1, maxWidth: 800, maxHeight: 800 },
      (response) => {
        if (response.didCancel) return;
        if (response.assets && response.assets.length > 0) {
          setImageUri(response.assets[0].uri);
        }
      }
    );
  };

  const handleSave = async () => {
    setIsSubmitted(true); // Trigger validation UI

    // Validate blanks
    if (isMobileEmpty || isEmailEmpty) {
      return; // Stop if fields are blank
    }

    // Validate mobile length
    if (mobile.length < 10) {
      showDialog({
        title: "Invalid Input",
        message: "Please enter a valid 10-digit mobile number.",
        confirmText: "Ok",
        showCancel: false,
        iconColor: "#FF9100",
        Icon: AlertTriangle 
      });
      return;
    }

    try {
      showLoader();
      const apiUrl = `${config.API_BASE_URL}/app/UploadProfile`;
      
      const formData = new FormData();
      formData.append("Mobile", mobile);
      formData.append("Email", email);
      formData.append("AppID", userData?.AppID || "0");
      formData.append("SR_ID", userData?.SR_ID || "0");

      if (imageUri) {
        formData.append("ProfileImage", {
          uri: imageUri,
          type: "image/jpeg",
          name: "profile.jpg",
        });
      }

      const response = await fetch(apiUrl, {
        method: "POST",
        body: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      const result = await response.json();
      
      showDialog({
        title: "Success",
        message: "Profile updated successfully",
        confirmText: "Ok",
        showCancel: false,
        iconColor: "#4CAF50",
        Icon: CheckCircle2 
      });
      setIsSubmitted(false); // Reset validation on success
    } catch (error) {
      Alert.alert("Update Failed", "Could not connect to the server.");
    } finally {
      hideLoader();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.iconButton}>
              <ChevronLeft color="#1A237E" size={28} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Personal Data</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.profileContainer}>
            <View style={styles.imageWrapper}>
              <Image
                source={
                  imageUri ? { uri: imageUri }
                  : userData?.SR_Pic ? { uri: `${config.API_BASE_URL}/UploadedImage/${userData?.SR_Pic}` }
                  : require("../../assets/images/default.png")
                }
                style={styles.profileImage}
              />
              <TouchableOpacity style={styles.cameraButton} onPress={pickImage}>
                <Camera color="#4FC3F7" size={18} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.form}>
            {/* Name - READ ONLY */}
            <Text style={styles.label}>Student Name</Text>
            <View style={[styles.inputWrapper, styles.disabledWrapper]}>
              <User size={20} color="#BDBDBD" />
              <TextInput style={[styles.input, styles.disabledText]} value={studentname} editable={false} />
            </View>

            {/* DOB - READ ONLY */}
            <Text style={styles.label}>Date of Birth</Text>
            <View style={[styles.inputWrapper, styles.disabledWrapper]}>
              <Calendar size={20} color="#BDBDBD" />
              <TextInput style={[styles.input, styles.disabledText]} value={dob} editable={false} />
            </View>

            {/* Class - READ ONLY */}
            <Text style={styles.label}>Class/Section</Text>
            <View style={[styles.inputWrapper, styles.disabledWrapper]}>
              <GraduationCap size={20} color="#BDBDBD" />
              <TextInput style={[styles.input, styles.disabledText]} value={className} editable={false} />
            </View>

            {/* Mobile - EDITABLE (Validated) */}
            <Text style={styles.label}>Mobile Number</Text>
            <View style={[
              styles.inputWrapper, 
              (isSubmitted && isMobileEmpty) && styles.errorBorder
            ]}>
              <Phone size={20} color="#4FC3F7" />
              <TextInput 
                style={styles.input} 
                value={mobile}
                onChangeText={(t) => {
                  setMobile(t);
                  if(isSubmitted) setIsSubmitted(false);
                }}
                keyboardType="phone-pad"
                maxLength={10}
                placeholder="Enter mobile number"
              />
            </View>
            {isSubmitted && isMobileEmpty && <Text style={styles.errorText}>Mobile number is required</Text>}

            {/* Email - EDITABLE (Validated) */}
            <Text style={styles.label}>Email Address</Text>
            <View style={[
              styles.inputWrapper, 
              (isSubmitted && isEmailEmpty) && styles.errorBorder
            ]}>
              <Mail size={20} color="#4FC3F7" />
              <TextInput 
                style={styles.input} 
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  if(isSubmitted) setIsSubmitted(false);
                }}
                placeholder="Enter email"
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>
            {isSubmitted && isEmailEmpty && <Text style={styles.errorText}>Email is required</Text>}

            {/* Gender - READ ONLY */}
            <Text style={styles.label}>Gender</Text>
            <View style={styles.genderContainer}>
              <View style={[styles.genderBox, gender === 'male' && styles.genderBoxSelectedActive, styles.disabledGender]}>
                <Text style={gender === 'male' ? styles.selectedText : styles.disabledText}>Male</Text>
              </View>
              <View style={[styles.genderBox, gender === 'female' && styles.genderBoxSelectedActive, styles.disabledGender]}>
                <Text style={gender === 'female' ? styles.selectedText : styles.disabledText}>Female</Text>
              </View>
            </View>

            <TouchableOpacity 
              style={styles.saveBtn}
              onPress={handleSave}
            >
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </TouchableOpacity>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 15, alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A237E' },
  profileContainer: { alignItems: 'center', marginTop: 25 },
  imageWrapper: { position: 'relative' },
  profileImage: { width: 110, height: 110, borderRadius: 25, backgroundColor: '#E3F2FD', borderWidth: 1, borderColor: '#E0E0E0' },
  cameraButton: { position: 'absolute', bottom: -5, right: -5, backgroundColor: '#FFF', padding: 10, borderRadius: 12, elevation: 4 },
  form: { paddingHorizontal: 30, marginTop: 10 },
  label: { fontSize: 13, fontWeight: '700', color: '#1A237E', marginTop: 18, marginLeft: 5 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, paddingHorizontal: 15, height: 55, borderWidth: 1, borderColor: '#4FC3F7', marginTop: 8 },
  input: { flex: 1, fontSize: 16, marginLeft: 10, color: '#333', fontWeight: '500' },
  
  disabledWrapper: { backgroundColor: '#F5F5F5', borderColor: '#E0E0E0' },
  disabledText: { color: '#9E9E9E' },
  disabledGender: { backgroundColor: '#F9F9F9' },
  
  errorBorder: { borderColor: '#FF5252' }, // New error style
  errorText: { color: '#FF5252', fontSize: 11, marginTop: 4, marginLeft: 10, fontWeight: '600' }, // New error text style

  genderContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  genderBox: { width: '48%', padding: 15, borderRadius: 16, borderWidth: 1, borderColor: '#E0E0E0', alignItems: 'center' },
  genderBoxSelectedActive: { borderColor: '#4FC3F7', backgroundColor: '#E3F2FD' },
  selectedText: { color: '#1A237E', fontWeight: 'bold' },

  saveBtn: { backgroundColor: '#4FC3F7', height: 55, borderRadius: 18, marginTop: 40, alignItems: 'center', justifyContent: 'center', elevation: 5 },
  saveBtnText: { color: '#FFF', fontSize: 18, fontWeight: '800' }
});

export default StudentProfile;