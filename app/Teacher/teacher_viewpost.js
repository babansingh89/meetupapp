import {
  FileImage,
  FileSpreadsheet,
  FileText,
  ShieldAlert,
  Trash2
} from 'lucide-react-native';

import { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Linking,
  Platform, // Added Platform
  StatusBar // Added StatusBar
  ,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions
} from "react-native";

import RenderHTML from 'react-native-render-html';
import CustomHeader from '../Common/customheader';
import { useDialog } from '../Utils/DialogContext';
import { useLoader } from "../Utils/LoaderContext";
import config from "../Utils/config";
import { getSession } from "../Utils/session";

const TABS = [
  { label: "Class Work", value: "CW" },
  { label: "Home Work", value: "HW" },
  { label: "Assignment", value: "AS" },
];

export default function TeacherViewPost() {
  const [activeTab, setActiveTab] = useState("CW");
  const [userData, setUserData] = useState(null);
  const [data, setData] = useState([]);

  const { showLoader, hideLoader } = useLoader();
  const { showDialog } = useDialog();
  const { width } = useWindowDimensions();

  useEffect(() => {
    const loadSession = async () => {
      const session = await getSession();
      setUserData(session);
    };
    loadSession();
  }, []);

  useEffect(() => {
    if (userData) {
      callAPI(activeTab, userData);
    }
  }, [activeTab, userData]);

  const callAPI = async (screenType, sessionData) => {
    showLoader();
    try {
      const response = await fetch(`${config.API_BASE_URL}/app/ViewStudentPost`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Type: "ViewPostTeacher",
          UserType: sessionData.UserType,
          SR_ID: sessionData.SR_ID,
          UserID: sessionData.UserID,
          PostMode: screenType,
          AppID: sessionData?.AppID || "0",
        }),
      });

      const result = await response.json();

      if (result?.Output === "success" && Array.isArray(result.Data)) {
        setData(result.Data);
      } else {
        setData([]);
      }
    } catch (e) {
      console.error("API Error:", e);
      setData([]);
    } finally {
      hideLoader();
    }
  };

  const callDeleteAPI = async (postId) => {
    showLoader();
    try {
      const response = await fetch(`${config.API_BASE_URL}/app/DeleteTeacherPost`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Type: "Delete",
          PostID: postId,
          UserID: userData?.UserID,
          AppID: userData?.AppID || "0",
        }),
      });

      const result = await response.json();

      if (result?.Output === "success") {
        setData(prev => prev.filter(d => d.PostID !== postId));
      }
    } catch (e) {
      console.error("Delete Error:", e);
    } finally {
      hideLoader();
    }
  };

  const handleDelete = (postId) => {
    showDialog({
      title: "Delete Post",
      message: "Are you sure you want to delete this post?",
      confirmText: "Delete",
      showCancel: true,
      Icon: ShieldAlert,
      iconColor: "#FF5252",
      onConfirm: () => callDeleteAPI(postId),
    });
  };

  const openFile = async (url) => {
    const supported = await Linking.canOpenURL(url);
    if (supported) Linking.openURL(url);
  };

  const getFileIconComponent = (fileName = "") => {
    const ext = fileName.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "pdf": case "doc": case "docx":
        return <FileText size={20} color="#e53935" />;
      case "xls": case "xlsx":
        return <FileSpreadsheet size={20} color="#2e7d32" />;
      case "jpg": case "jpeg": case "png":
        return <FileImage size={20} color="#1976d2" />;
      default:
        return <FileText size={20} color="#555" />;
    }
  };

  const renderItem = ({ item, index }) => {
    const prevItem = data[index - 1];
    const showDateHeader = index === 0 || prevItem?.CreatedDate !== item.CreatedDate;

    return (
      <>
        {showDateHeader && (
          <View style={styles.dateHeaderWrapper}>
            <Text style={styles.dateHeaderText}>{item.CreatedDate}</Text>
          </View>
        )}
        <View style={styles.item}>
          <View style={styles.icon}>
            <Text style={styles.iconText}>{item.PostMode}</Text>
          </View>
          <View style={{ flex: 1 }}>
            {item.PostData ? (
              <RenderHTML
                contentWidth={width}
                source={{ html: item.PostData }}
                ignoredDomTags={['br']}
                tagsStyles={{
                  p: { margin: 0, padding: 0 },
                  div: { margin: 0, padding: 0 },
                  a: { margin: 0, padding: 0 },
                }}
                renderers={{
                  img: ({ tnode }) => {
                    const src = tnode.attributes.src;
                    return (
                      <View style={styles.imageBox}>
                        <Image source={{ uri: src }} style={styles.image} />
                      </View>
                    );
                  },
                  a: ({ tnode }) => {
                    const href = tnode.attributes.href;
                    const fileName = href?.split("/").pop() || "";
                    return (
                      <TouchableOpacity style={styles.fileCard} onPress={() => openFile(href)}>
                        {getFileIconComponent(fileName)}
                        <Text style={styles.fileText} numberOfLines={1}>{fileName || "Open File"}</Text>
                      </TouchableOpacity>
                    );
                  },
                }}
              />
            ) : (
              <Text style={styles.noFile}>No content available</Text>
            )}
          </View>
          <TouchableOpacity onPress={() => handleDelete(item.PostID)}>
            <Trash2 size={20} color="#ff4d4f" />
          </TouchableOpacity>
        </View>
      </>
    );
  };

  return (
    <View style={styles.container}>
      {/* 1. Setup StatusBar */}
      <StatusBar barStyle="dark-content" backgroundColor="#f5f7fb" translucent={false} />
      
      {/* 2. Header */}
      <CustomHeader title="View Posts" subtitle="Manage student posts" />

      {/* 3. Tabs */}
      <View style={styles.tabContainer}>
        {TABS.map(tab => {
          const isActive = activeTab === tab.value;
          return (
            <TouchableOpacity
              key={tab.value}
              style={[styles.tabItem, isActive && styles.activeTabItem]}
              onPress={() => setActiveTab(tab.value)}
            >
              <Text style={[styles.tabText, isActive && styles.activeTabText]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.PostID.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#f5f7fb",
    // 4. Added padding for Android status bar
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
  },
  tabContainer: { flexDirection: "row", backgroundColor: "#fff", elevation: 2 },
  tabItem: { flex: 1, alignItems: "center", paddingVertical: 12 },
  activeTabItem: { borderBottomWidth: 3, borderColor: "#4FC3F7" },
  tabText: { fontSize: 15, color: "#555" },
  activeTabText: { color: "#4FC3F7", fontWeight: "600" },
  item: { flexDirection: "row", padding: 14, backgroundColor: "#fff", marginHorizontal: 10, marginTop: 10, borderRadius: 12, elevation: 2 },
  icon: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#e3f2fd", justifyContent: "center", alignItems: "center", marginRight: 10 },
  iconText: { fontWeight: "700", color: "#1976d2" },
  imageBox: { width: 140, height: 140, borderRadius: 12, overflow: "hidden", marginVertical: 4, backgroundColor: "#eee" },
  image: { width: "100%", height: "100%" },
  fileCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#eef3f8", padding: 10, borderRadius: 10, marginVertical: 3, gap: 10 },
  fileText: { flex: 1, color: "#1a73e8", fontWeight: "500" },
  noFile: { color: "#999" },
  dateHeaderWrapper: { alignItems: "center", marginTop: 10 },
  dateHeaderText: { backgroundColor: "#e0e0e0", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, fontSize: 12 },
});