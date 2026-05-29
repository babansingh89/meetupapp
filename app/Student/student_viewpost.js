import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Linking,
  Platform, // 1. Added Platform
  StatusBar // 2. Added StatusBar
  ,



  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions
} from "react-native";

import {
  FileImage,
  FileSpreadsheet,
  FileText
} from "lucide-react-native";

import RenderHTML from "react-native-render-html";
import CustomHeader from '../Common/customheader';
import { useLoader } from "../Utils/LoaderContext";
import config from "../Utils/config";
import { getSession } from "../Utils/session";

/* 🔹 1. CONSTANT CONFIGURATIONS */
const TAG_STYLES = {
  p: { margin: 0, padding: 0, color: '#333' },
  div: { margin: 0, padding: 0 },
  a: { textDecorationLine: 'none' },
};

const TABS = [
  { label: "Class Work", value: "CW" },
  { label: "Home Work", value: "HW" },
  { label: "Assignment", value: "AS" },
];

/* 🔹 2. HELPER: FILE ICON LOGIC */
const getFileIconComponent = (fileName = "") => {
  const ext = fileName.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "pdf":
    case "doc":
    case "docx":
      return <FileText size={20} color="#e53935" />;
    case "xls":
    case "xlsx":
      return <FileSpreadsheet size={20} color="#2e7d32" />;
    case "jpg":
    case "jpeg":
    case "png":
      return <FileImage size={20} color="#1976d2" />;
    default:
      return <FileText size={20} color="#555" />;
  }
};

/* 🔹 3. MEMOIZED HTML COMPONENT */
const HtmlContent = React.memo(({ html, openFile }) => {
  const { width } = useWindowDimensions();
  const source = useMemo(() => ({ html }), [html]);

  const renderers = useMemo(() => ({
    img: ({ tnode }) => (
      <View style={styles.imageBox}>
        <Image source={{ uri: tnode.attributes.src }} style={styles.image} />
      </View>
    ),
    a: ({ tnode }) => {
      const href = tnode.attributes.href;
      const fileName = href?.split("/").pop() || "Open File";
      return (
        <TouchableOpacity style={styles.fileCard} onPress={() => openFile(href)}>
          {getFileIconComponent(fileName)}
          <Text style={styles.fileText} numberOfLines={1}>{fileName}</Text>
        </TouchableOpacity>
      );
    },
  }), [openFile]);

  return (
    <RenderHTML
      contentWidth={width}
      source={source}
      tagsStyles={TAG_STYLES}
      renderers={renderers}
      ignoredDomTags={["br"]}
    />
  );
});

/* 🔹 4. MAIN COMPONENT */
export default function TeacherViewPost() {
  const [activeTab, setActiveTab] = useState("CW");
  const [userData, setUserData] = useState(null);
  const [data, setData] = useState([]);
  const { showLoader, hideLoader } = useLoader();

  useEffect(() => {
    (async () => {
      const session = await getSession();
      setUserData(session);
    })();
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
          Type: "ViewPostStudent",
          UserType: sessionData.UserType,
          SR_ID: sessionData.SR_ID,
          UserID: sessionData.UserID,
          PostMode: screenType,
          AppID: sessionData?.AppID || "0",
        }),
      });
      const result = await response.json();
      setData(result?.Output === "success" && Array.isArray(result.Data) ? result.Data : []);
    } catch (e) {
      console.error("API Error:", e);
      setData([]);
    } finally {
      hideLoader();
    }
  };

  const handleOpenFile = useCallback(async (url) => {
    const supported = await Linking.canOpenURL(url);
    if (supported) Linking.openURL(url);
  }, []);

  const renderItem = useCallback(({ item, index }) => {
    const prevItem = data[index - 1];
    const showDateHeader = index === 0 || prevItem?.CreatedDate !== item.CreatedDate;

    return (
      <View key={item.PostID}>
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
              <HtmlContent html={item.PostData} openFile={handleOpenFile} />
            ) : (
              <Text style={styles.noFile}>No content available</Text>
            )}
          </View>
        </View>
      </View>
    );
  }, [data, handleOpenFile]);

  return (
    <View style={styles.container}>
      {/* 3. Setup StatusBar to prevent content leaking behind it */}
      <StatusBar barStyle="dark-content" backgroundColor="#f5f7fb" translucent={false} />
      
      <CustomHeader title="View Post" subtitle="Complete your posts" />
      
      <View style={styles.tabContainer}>
        {TABS.map(tab => {
          const isActive = activeTab === tab.value;
          return (
            <TouchableOpacity
              key={tab.value}
              style={[styles.tabItem, isActive && styles.activeTabItem]}
              onPress={() => setActiveTab(tab.value)}
            >
              <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.PostID.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
      />
    </View>
  );
}

/* 🔹 5. STYLES */
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#f5f7fb",
    // 4. Added padding for Android status bar to prevent overlap
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
  },
  tabContainer: { flexDirection: "row", backgroundColor: "#fff", elevation: 2 },
  tabItem: { flex: 1, alignItems: "center", paddingVertical: 12 },
  activeTabItem: { borderBottomWidth: 3, borderColor: "#4FC3F7" },
  tabText: { fontSize: 15, color: "#555" },
  activeTabText: { color: "#4FC3F7", fontWeight: "600" },
  item: {
    flexDirection: "row",
    padding: 14,
    backgroundColor: "#fff",
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 12,
    elevation: 2,
  },
  icon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "#e3f2fd", justifyContent: "center", alignItems: "center", marginRight: 10,
  },
  iconText: { fontWeight: "700", color: "#1976d2" },
  imageBox: {
    width: 140, height: 140, borderRadius: 12, overflow: "hidden",
    marginVertical: 4, backgroundColor: "#eee",
  },
  image: { width: "100%", height: "100%" },
  fileCard: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#eef3f8",
    padding: 10, borderRadius: 10, marginVertical: 3, gap: 10,
  },
  fileText: { flex: 1, color: "#1a73e8", fontWeight: "500" },
  noFile: { color: "#999" },
  dateHeaderWrapper: { alignItems: "center", marginTop: 10 },
  dateHeaderText: {
    backgroundColor: "#e0e0e0", paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 10, fontSize: 12,
  },
});