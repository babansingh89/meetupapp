import * as DocumentPicker from "@react-native-documents/picker";
import { Buffer } from 'buffer';
import { AlertTriangle, CheckCircle2, FileText, GraduationCap, Grid, Send, ShieldAlert } from 'lucide-react-native';
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  BackHandler,
  KeyboardAvoidingView,
  Modal,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import RNFS from "react-native-fs";
import { launchImageLibrary } from "react-native-image-picker";
import { RichEditor, RichToolbar, actions } from "react-native-pell-rich-editor";
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import CustomHeader from '../Common/customheader';
import config from "../Utils/config";
import { useDialog } from '../Utils/DialogContext';
import { useLoader } from '../Utils/LoaderContext';
import { getSession } from '../Utils/session';

const ACTION_UPLOAD_DOC = "ACTION_UPLOAD_DOC";

const FullRichEditor = () => {
  const insets = useSafeAreaInsets();
  const richText = useRef(null);
  const [descHTML, setDescHTML] = useState("");
 const { showLoader, hideLoader } = useLoader();
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkText, setLinkText] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
 const { showDialog } = useDialog();

 const [selectedPostType, setSelectedPostType] = useState("");
 const [selectedClass, setSelectedClass] = useState(null);
const [selectedSection, setSelectedSection] = useState(null);

 const [classList, setClassList] = useState([]);
 const [sectionList, setSectionList] = useState([]);
  const [modal1, setModal1] = useState(false);
  const [modal2, setModal2] = useState(false);
  const [modal3, setModal3] = useState(false);


  const [userData, setUserData] = useState(null);
const [selectedImages, setSelectedImages] = useState([]);
const [selectedFiles, setSelectedFiles] = useState([]);

const postTypes = [
  { label: "CLASS WORK", value: "CW" },
  { label: "HOME WORK", value: "HW" },
  { label: "ASSIGNMENT", value: "AS" },
];

  useEffect(() => {
    const loadSession = async () => {
      const session = await getSession();
      setUserData(session);
       getclass(session);
    };
    loadSession();
  }, []);

  useEffect(() => {
    const onBackPress = () => {
      richText.current?.blurContentEditor();
      return false;
    };
    const handler = BackHandler.addEventListener("hardwareBackPress", onBackPress);
    return () => handler.remove();
  }, []);

  const requestAndroidPermission = async () => {
  if (Platform.OS !== "android") return true;

  try {
    const permission =
      Platform.Version >= 33
        ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
        : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

    const granted = await PermissionsAndroid.request(permission, {
      title: "Gallery Permission",
      message: "App needs access to your gallery to select images",
      buttonPositive: "OK",
      buttonNegative: "Cancel",
    });

    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.warn(err);
    return false;
  }
};

const handleInsertImage = async () => {
  const hasPermission = await requestAndroidPermission();

  if (!hasPermission) {
    Alert.alert("Permission Denied", "Gallery access is required to select images.");
    return;
  }

  launchImageLibrary(
    {
      mediaType: "photo",
      quality: 1,
      selectionLimit: 1,
    },
    async (response) => {
      if (response.didCancel) {
        console.log("User cancelled image picker");
      } else if (response.errorMessage) {
        Alert.alert("Error", response.errorMessage);
      } else if (response.assets && response.assets.length > 0) {

        const imageUri = response.assets[0].uri;

        if (imageUri) {
          try {
            const newImages = response.assets.map((asset) => ({
              uri: asset.uri,
              name: getImageNameWithTimestamp(asset.uri, 1),
              type: asset.type || "image/jpeg",
            }));

            setSelectedImages((prev) => [...prev, ...newImages]);

            const ImgName = getImageNameWithTimestamp(imageUri, 1);
            const imgUrl = `${config.API_BASE_URL}/ImagesPost/${ImgName}`;
            const base64Image = await RNFS.readFile(imageUri, "base64");

          const imageHtml = `
            <div style="
              background:#eef6ff;
              padding:10px;
              border-radius:6px;
              margin:2px 0;
              display:inline-block;
            ">
              <a href="${imgUrl}" target="_blank"
                style="color:#1a73e8; text-decoration:none; font-weight:500;">
                ${ImgName}
              </a>
            </div><br>
          `;

            richText.current?.insertHTML(minifyHTML(imageHtml));

          } catch (err) {
            console.error("Error handling image:", err);
          }
        }
      }
    }
  );
};

 const handleLinkPress = () => {
    richText.current?.focusContentEditor();
    setShowLinkModal(true);
  };

  const onConfirmLink = () => {
    if (linkUrl) {
      const textToDisplay = linkText || linkUrl;
      richText.current?.insertLink(textToDisplay, linkUrl);
    }
    closeLinkModal();
  };

  const closeLinkModal = () => {
    setShowLinkModal(false);
    setLinkText("");
    setLinkUrl("");
  };

const handleInsertDocument = async () => {
  try {
    const results = await DocumentPicker.pick({
      type: [DocumentPicker.types.allFiles],
    });

    const result = results?.[0];

    if (!result?.uri) {
      console.warn("No file selected or invalid file.");
      return;
    }
    const newFiles = [
      {
        uri: result.uri,
        name: getImageNameWithTimestamp(result.uri, 2), // `${ImgName}.${fileExtension}`,
        type: result.type || "application/octet-stream",
      },
    ];

    setSelectedFiles((prev) => [...prev, ...newFiles]);

    const fileName = result.name ?? "Unknown File";
    const fileExtension = fileName.split(".").pop()?.toLowerCase() ?? "";

    const ImgName = getImageNameWithTimestamp(result.uri, 2);


    const fileUrl = `${config.API_BASE_URL}/DocPost/${ImgName}.${fileExtension}`;

    const fileExt = fileName.includes(".")
      ? `.${fileName.split(".").pop()}`
      : "";

    const selectedFile = {
      uri: result.uri,
      name: `${ImgName}.${fileExtension}`,
      type: result.type || "application/octet-stream",
    };

    // optional state
     setSelectedFiles(prev => [...prev, selectedFile]);

    // const html = `
    //   <div style="background:#f3e5f5;padding:12px;border:1px dashed #6c3483;border-radius:8px;margin:10px 0;">
    //     <a href="${fileUrl}" target="_blank" style="color:#6c3483;font-weight:bold;text-decoration:none;">
    //       📄 ${ImgName}${fileExt}
    //     </a>
    //   </div><br>
    // `;

              const html = `
            <div style="
              background:#eef6ff;
              padding:10px;
              border-radius:6px;
              margin:2px 0;
              display:inline-block;
            ">
              <a href="${fileUrl}" target="_blank"
                style="color:#1a73e8; text-decoration:none; font-weight:500;">
                ${ImgName}${fileExt}
              </a>
            </div><br>
          `;

   

    richText.current?.insertHTML(minifyHTML(html)); 

  } catch (err) {
    if (DocumentPicker.isCancel?.(err)) {
      console.log("User cancelled picker");
    } else {
      console.error("File Picker Error:", err);
    }
  }
};

const getImageNameWithTimestamp = (imageUri, con) => {
  const originalName = imageUri.split("/").pop();
  const fileExtension = originalName?.includes(".")
    ? `.${originalName.split(".").pop()}`
    : "";

  const now = new Date();

  const formattedDate =
    now.getFullYear() +
    ("0" + (now.getMonth() + 1)).slice(-2) +
    ("0" + now.getDate()).slice(-2);

  const formattedTime =
    ("0" + now.getHours()).slice(-2) +
    ("0" + now.getMinutes()).slice(-2) +
    ("0" + now.getSeconds()).slice(-2);

  return con === 1
    ? `IMG_${formattedDate}_${formattedTime}${fileExtension}`
    : `DOC_${formattedDate}_${formattedTime}${fileExtension}`;
};

const minifyHTML = (html) => html.replace(/&nbsp;/g, "").replace(/\s+/g, " ").trim();

const handleSave = async () => {
  showLoader();

  const apiUrl = `${config.API_BASE_URL}/app/Student_Communication`;

  try {
    const formData = new FormData();

    //  FIX: UTF-8 safe base64
    // const base64Html = btoa(minifyHTML(editorContent));
    const base64Html = Buffer.from(
      minifyHTML(descHTML),
      "utf-8"
    ).toString("base64");

    formData.append("Content", base64Html);
    formData.append("ClassID", selectedClass?.ClassID);
    formData.append("SectionID", selectedSection?.SectionID);
    formData.append("PostType", selectedPostType);
    formData.append("UserType", userData?.UserType);
    formData.append("UserID", userData?.UserID);
    formData.append("AppID", userData?.AppID);

    //  Images
    selectedImages.forEach((image) => {
      formData.append("images", {
        uri: image.uri,
        name: image.name,
        type: image.type,
      });
    });

    //  Files
    selectedFiles.forEach((file) => {
      formData.append("files", {
        uri: file.uri,
        name: file.name,
        type: file.type,
      });
    });
console.log("Payload :", formData);

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "multipart/form-data",
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Network error: ${response.statusText}`);
    }

    const rawResult = await response.json();
    console.log("RAW API:", rawResult);
    // IMPORTANT: unwrap _j
    const result = rawResult?._j || rawResult;

    console.log("Final Result:", result);

        if (result.Output === "success") {
          showDialog({
            title: "Success",
            message: result.Message,
            confirmText: "OK",
            showCancel: false,
            iconColor: "#4CAF50",
            Icon: CheckCircle2,
            onConfirm: () => resetForm(),
          });

    } else {
      showDialog({
        title: "Error",
        message: result.Message || "Something went wrong",
        confirmText: "OK",
        showCancel: false,
        iconColor: "#FF5252",
        Icon: ShieldAlert,
      });
    }


  } catch (error) {
    console.log("FETCH ERROR FULL:", error);

    showDialog({
      title: "Error",
      message: error.message || "Something went wrong",
      confirmText: "OK",
      showCancel: false,
      iconColor: "#FF5252",
      Icon: ShieldAlert,
    });

  } finally {
    hideLoader();
  }
};

const validateForm = () => {
  if (!selectedPostType) {
    showDialog({
      title: "Validation Error",
      message: "Please select Post Type",
      confirmText: "OK",
      showCancel: false,
      iconColor: "#FF9100",
      Icon: AlertTriangle,
    });
    return false;
  }

  if (!selectedClass) {
    showDialog({
      title: "Validation Error",
      message: "Please select Class",
      confirmText: "OK",
      showCancel: false,
      iconColor: "#FF9100",
      Icon: AlertTriangle,
    });
    return false;
  }

  if (!selectedSection) {
    showDialog({
      title: "Validation Error",
      message: "Please select Section",
      confirmText: "OK",
      showCancel: false,
      iconColor: "#FF9100",
      Icon: AlertTriangle,
    });
    return false;
  }

  if (!descHTML || descHTML === "<p></p>") {
    showDialog({
      title: "Validation Error",
      message: "Please write content",
      confirmText: "OK",
      showCancel: false,
      iconColor: "#FF9100",
      Icon: AlertTriangle,
    });
    return false;
  }

  return true;
};

const getclass = async (session) => {
    if (!session) return;

    try {
      showLoader();

      const payload = {
         AppID: session.AppID
      };

      const response = await fetch(`${config.API_BASE_URL}/app/Get_Class`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const json = await response.json();
      //console.log(json);
      if (json.Output === "success" && json.Data) {
        setClassList(json.Data);
      } else {
        setClassList([]);
        Alert.alert("No data found");
      }

    } catch (err) {
      console.log(err);
      Alert.alert("API Error");
    } finally {
      hideLoader();
    }
};

const getsection = async (classid) => {
    if (!classid) return;

    try {
      showLoader();

      const payload = {
        ClassID: classid,
        AppID: userData?.AppID
      };
 console.log('payload :', payload);
      const response = await fetch(`${config.API_BASE_URL}/app/Get_Section`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const json = await response.json();
      console.log(json);
      if (json.Output === "success" && json.Data) {
        setSectionList(json.Data);
      } else {
        setSectionList([]);
        Alert.alert("No data found");
      }

    } catch (err) {
      console.log(err);
      Alert.alert("API Error");
    } finally {
      hideLoader();
    }
  };

const resetForm = () => {
  // Clear editor
  richText.current?.setContentHTML("");

  // Clear states
  setDescHTML("");
  setSelectedPostType("");
  setSelectedClass(null);
  setSelectedSection(null);

  // Clear lists (optional)
  setSectionList([]);

  // Clear media
  setSelectedImages([]);
  setSelectedFiles([]);
};

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <CustomHeader title="Create Post" subtitle="For students" />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.container}
        >

          {/* TOP BUTTONS */}
          <View style={styles.topButtonsContainer}>

            {/* POST TYPE */}
            <View style={styles.topItem}>
              <TouchableOpacity
                style={styles.topButton}
                onPress={() => setModal1(true)}
              >
                <View style={styles.buttonRow}>
                  <FileText size={16} color="#3995bf" />
                  <Text style={styles.topButtonTitle}>Post Type</Text>
                </View>
              </TouchableOpacity>

              <Text style={styles.selectedText}>
                {postTypes.find(p => p.value === selectedPostType)?.label || "-"}
              </Text>
            </View>

            {/* CLASS */}
            <View style={styles.topItem}>
              <TouchableOpacity
                style={styles.topButton}
                onPress={() => setModal2(true)}
              >
                <View style={styles.buttonRow}>
                  <GraduationCap Circle2 size={16} color="#3995bf" />
                  <Text style={styles.topButtonTitle}>Class</Text>
                </View>
              </TouchableOpacity>

              <Text style={styles.selectedText}>
                {selectedClass?.ClassName || "-"}
              </Text>
            </View>

            {/* SECTION */}
            <View style={styles.topItem}>
              <TouchableOpacity
                style={styles.topButton}
                onPress={() => setModal3(true)}
              >
                <View style={styles.buttonRow}>
                  <Grid size={16} color="#3995bf" />
                  <Text style={styles.topButtonTitle}>Section</Text>
                </View>
              </TouchableOpacity>

              <Text style={styles.selectedText}>
                {selectedSection?.SectionName || "-"}
              </Text>
            </View>

          </View>


          {/* TOOLBAR */}
          <RichToolbar
            editor={richText}
            actions={[
              actions.undo,
              actions.redo,
              actions.setBold,
              actions.setItalic,
              actions.setUnderline,
              actions.heading1,
              actions.insertBulletsList,
              actions.insertOrderedList,
              actions.insertImage,
              actions.insertLink,
              ACTION_UPLOAD_DOC,
            ]}
            iconMap={{
              [ACTION_UPLOAD_DOC]: ({ tintColor }) => (
                <TouchableOpacity onPress={handleInsertDocument}>
                  <View style={[styles.customIcon, { borderColor: tintColor }]}>
                    <View style={{ width: 8, height: 10, backgroundColor: tintColor }} />
                  </View>
                </TouchableOpacity>
              ),
            }}
            onPressAddImage={handleInsertImage}
            onInsertLink={handleLinkPress}
            style={styles.toolbar}
            selectedIconTint="#6c3483"
            iconTint="#3995bf"
          />

          <ScrollView style={styles.editorContainer} keyboardShouldPersistTaps="always">
            <RichEditor
              ref={richText}
              onChange={setDescHTML}
              placeholder="Write instructions..."
              style={styles.richEditor}
              initialContentEditorHeight={500}
              androidHardwareAccelerationDisabled={true}
            />
          </ScrollView>

          {/* SUBMIT */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              { marginBottom: insets.bottom + 10 } // dynamic spacing
            ]}
            onPress={() => {
              if (!validateForm()) return;
              handleSave();
            }}
            activeOpacity={0.85}
          >
            <View style={styles.submitContent}>
              <Send size={20} color="#fff" strokeWidth={2.5} />
              <Text style={styles.submitText}>Submit</Text>
            </View>
          </TouchableOpacity>

          {/* FIXED HYPERLINK MODAL */}
          <Modal visible={showLinkModal} transparent animationType="fade">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Insert Hyperlink</Text>

                <TextInput
                  style={styles.input}
                  placeholder="Text"
                  value={linkText}
                  onChangeText={setLinkText}
                  placeholderTextColor="#999"
                />

                <TextInput
                  style={styles.input}
                  placeholder="URL"
                  value={linkUrl}
                  onChangeText={setLinkUrl}
                  placeholderTextColor="#999"
                  autoCapitalize="none"
                  keyboardType="url"
                />

                <View style={styles.modalButtons}>
                  <TouchableOpacity onPress={closeLinkModal} style={styles.btnCancel}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={onConfirmLink} style={styles.btnConfirm}>
                    <Text style={styles.confirmText}>Insert</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          {/* MODAL 1 */}
          <Modal visible={modal1} transparent animationType="fade">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>

                <Text style={styles.modalTitle}>Select Post Type</Text>

                {postTypes.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.optionButton,
                      selectedPostType === item.value && styles.optionSelected
                    ]}
                    onPress={() => {
                      setSelectedPostType(item.value);
                      setModal1(false);
                    }}
                  >
                    <Text style={styles.optionText}>{item.label}</Text>
                  </TouchableOpacity>
                ))}


                <TouchableOpacity
                  onPress={() => setModal1(false)}
                  style={styles.cancelButtonFull}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

              </View>
            </View>
          </Modal>

          {/* MODAL 2 - CLASS SELECTOR */}
          <Modal visible={modal2} transparent animationType="fade">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>

                {/* Title */}
                <Text style={styles.modalTitle}>Select Class</Text>

                {/* Class List */}
                {Array.isArray(classList) && classList.length > 0 ? (
                  classList.map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.optionButton,
                        selectedClass?.ClassID === item.ClassID && styles.optionSelected
                      ]}
                      onPress={() => {
                        setSelectedClass(item);
                        setSelectedSection(null);
                        getsection(item.ClassID);
                        setModal2(false);
                      }}
                    >
                      <Text style={styles.optionText}>
                        {item.ClassName || item.name || "Unnamed Class"}
                      </Text>
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text style={{ textAlign: "center", color: "#999", marginVertical: 10 }}>
                    No classes available
                  </Text>
                )}

                {/* Cancel Button (same design as Modal 1) */}
                <TouchableOpacity
                  onPress={() => setModal2(false)}
                  style={styles.cancelButtonFull}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

              </View>
            </View>
          </Modal>

          {/* MODAL 3 - SECTION SELECTOR */}
          <Modal visible={modal3} transparent animationType="fade">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>

                {/* Title */}
                <Text style={styles.modalTitle}>Select Section</Text>

                {/* Section List */}
                {Array.isArray(sectionList) && sectionList.length > 0 ? (
                  sectionList.map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.optionButton,
                        selectedSection?.SectionID === item.SectionID && styles.optionSelected
                      ]}
                      onPress={() => {
                        setSelectedSection(item);
                        setModal3(false);
                      }}
                    >
                      <Text style={styles.optionText}>
                        {item.SectionName || item.name || "Unnamed Section"}
                      </Text>
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text style={{ textAlign: "center", color: "#999", marginVertical: 10 }}>
                    No sections available
                  </Text>
                )}

                {/* Cancel Button */}
                <TouchableOpacity
                  onPress={() => setModal3(false)}
                  style={styles.cancelButtonFull}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

              </View>
            </View>
          </Modal>

        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f5f5f5" },
  container: { flex: 1, backgroundColor: "#fff" },

  toolbar: { backgroundColor: "#f5f5f5", borderBottomWidth: 1, borderColor: "#e0e0e0" },

  topButtonsContainer: {
  flexDirection: "row",
  padding: 10,
  backgroundColor: "#f5f5f5",
  },
  topButton: {
  width: "90%",
  paddingVertical: 8,
  borderRadius: 8,
  borderWidth: 1,
  borderColor: "#ddd",
  backgroundColor: "#fff",
  alignItems: "center",
  },
  topButtonText: {
    color: '#3995bf',
    fontWeight: '600',
  },

  editorContainer: { flex: 1 },
  richEditor: { flex: 1 },

  customIcon: { width: 20, height: 20, borderWidth: 1 },


  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContent: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },

  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
    color: '#000',
  },

modalButtons: {
  flexDirection: 'row',
  justifyContent: 'flex-end',
  alignItems: 'center', 
  marginTop: 10,
},

btnCancel: {
  backgroundColor: '#f1f5f9',
  height: 36,              
  paddingHorizontal: 16,
  borderRadius: 6,
  marginRight: 10,
  justifyContent: 'center', 
  alignItems: 'center',
},

cancelText: {
  color: '#555',
  fontSize: 14,
  fontWeight: '500',
},

  btnConfirm: {
  backgroundColor: '#4FC3F7',
  height: 36,            
  paddingHorizontal: 16,
  borderRadius: 6,
  justifyContent: 'center',
  alignItems: 'center',
  },

  confirmText: {
    color: '#fff',
    fontWeight: '600',
  },

  submitContainer: {
    padding: 12,
  },

submitButton: {
  backgroundColor: '#4FC3F7',
  padding: 14,
  borderRadius: 12,
  marginHorizontal: 16, 
},

  submitContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  submitText: {
    color: '#fff',
    marginLeft: 10,
    fontWeight: '600',
    fontSize: 18
  },
  optionButton: {
  width: "100%",             
  paddingVertical: 12,
  paddingHorizontal: 12,
  borderRadius: 8,
  backgroundColor: "#f1f5f9",
  marginBottom: 10,
},

optionSelected: {
  backgroundColor: "#d0f0ff",
  borderWidth: 1,
  borderColor: "#4FC3F7",
},

optionText: {
  fontSize: 15,
  fontWeight: "600",
  color: "#333",
  textAlign: "center",
},

cancelButtonFull: {
  width: "100%",              
  paddingVertical: 12,
  borderRadius: 8,
  backgroundColor: "#ffebee",
  marginTop: 5,
},

cancelText: {
  color: "#d32f2f",
  fontWeight: "600",
  textAlign: "center",
  fontSize: 18
},
topItem: {
  flex: 1,
  alignItems: "center",
},

selectedText: {
  marginTop: 4,
  fontSize: 11,
  color: "#333",
  fontWeight: "500",
  textAlign: "center",
  maxWidth: 90,
},
topButtonTitle: {
  color: "#3995bf",
  fontWeight: "600",
  fontSize: 13,
},
buttonRow: {
  flexDirection: "row",
  alignItems: "center",
  gap: 6, // if RN < 0.71, use marginLeft instead
},
});

export default FullRichEditor;