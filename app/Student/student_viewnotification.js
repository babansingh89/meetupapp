import { ArrowLeft, BellRing, X } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Modal,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { WebView } from "react-native-webview";
import config from "../Utils/config";
import { useLoader } from "../Utils/LoaderContext";
import { getSession } from "../Utils/session";

const ICON_COLORS = [
    { bg: "#E8EAF6", stroke: "#1A237E" },
    { bg: "#E1F5FE", stroke: "#0277BD" },
    { bg: "#E8F5E9", stroke: "#2E7D32" },
    { bg: "#FFF3E0", stroke: "#EF6C00" },
    { bg: "#F3E5F5", stroke: "#7B1FA2" },
    { bg: "#FCE4EC", stroke: "#C2185B" },
];

const ViewNotification = ({ navigation }) => {
    const [webViewHeight, setWebViewHeight] = useState(0);
    const [retData, setRetData] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedNotice, setSelectedNotice] = useState(null);
    const { showLoader, hideLoader } = useLoader();

    // 1. Define the fetch logic separately so it can be reused
    const fetchData = async () => {
        try {
            const session = await getSession();
            if (session?.UserType) {
                const apiUrl = `${config.API_BASE_URL}/app/ViewNotification`;
                const response = await fetch(apiUrl, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        UserType: session.UserType,
                        ClassID: 0,
                        AppID: session.AppID || "0",
                    }),
                });
                const result = await response.json();
                setRetData(result.Output === "success" && Array.isArray(result.Data) ? result.Data : []);
            }
        } catch (error) {
            console.error("Fetch Error:", error);
        }
    };

    // 2. Main effect that runs on Mount
    useEffect(() => {
        const init = async () => {
            showLoader();
            await fetchData();
            hideLoader();
        };
        init();
    }, []);

    // 3. Pull to Refresh logic
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchData();
        setRefreshing(false);
    }, []);

    const handleMessage = useCallback((event) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'HEIGHT') {
                setWebViewHeight(data.value);
            } else if (data.type === 'CLICK') {
                setSelectedNotice(data.value);
            }
        } catch (e) {
            const contentHeight = parseInt(event.nativeEvent.data, 10);
            if (contentHeight) setWebViewHeight(contentHeight);
        }
    }, []);

    const webViewSource = useMemo(() => {
        if (!retData || retData.length === 0) {
            return { html: '<html><body style="background-color: #f8fafc;"></body></html>' };
        }

        const cardsHTML = retData.map((card, index) => {
            const colorScheme = ICON_COLORS[index % ICON_COLORS.length];
            return `
                <div class="notification-container" onclick="sendData(${index})">
                  <div class="card">
                    <div class="card-body">
                      <div class="card-header">
                        <div class="icon-circle" style="background-color: ${colorScheme.bg}">
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${colorScheme.stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path>
                            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path>
                          </svg>
                        </div>
                        <span class="badge">Official</span>
                      </div>
                      <div class="title">${card.NTitle || "No Title"}</div>
                      <div class="description">${card.NDescription || ""}</div>
                    </div>
                    <div class="card-footer">
                       <span>Tap to read more</span>
                       <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4FC3F7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                    </div>
                  </div>
                </div>
            `;
        }).join("");

        return {
            html: `
                <html>
                  <head>
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <style>
                      body { margin: 0; padding: 10px 16px; background-color: #f8fafc; font-family: -apple-system, sans-serif; -webkit-tap-highlight-color: transparent; }
                      .notification-container { margin-bottom: 20px; cursor: pointer; transition: transform 0.1s; }
                      .notification-container:active { transform: scale(0.98); }
                      .card { background: #ffffff; border-radius: 20px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); overflow: hidden; }
                      .card-body { padding: 20px; }
                      .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
                      .icon-circle { padding: 10px; border-radius: 14px; display: inline-flex; }
                      .badge { font-size: 11px; font-weight: 700; color: #64748b; background: #f1f5f9; padding: 4px 10px; border-radius: 8px; text-transform: uppercase; }
                      .title { font-size: 19px; font-weight: 800; color: #1e293b; margin: 4px 0 8px 0; }
                      .description { font-size: 15px; color: #475569; line-height: 1.6; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
                      .card-footer { padding: 12px 20px; background: #f8fafc; border-top: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #94a3b8; font-weight: 600; }
                    </style>
                  </head>
                  <body>
                    ${cardsHTML}
                    <script>
                      const notices = ${JSON.stringify(retData)};
                      function sendData(index) {
                        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'CLICK', value: notices[index] }));
                      }
                      window.onload = function() {
                        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'HEIGHT', value: document.body.scrollHeight }));
                      }
                    </script>
                  </body>
                </html>
            `,
        };
    }, [retData]);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity 
                    style={styles.backButtonBox} 
                    onPress={() => navigation.goBack()}
                >
                    <ArrowLeft size={22} color="#1a237e" />
                </TouchableOpacity>
                
                <View style={styles.headerTextContainer}>
                    <Text style={styles.headerTitle}>Notice Board</Text>
                    <Text style={styles.headerSub}>{retData?.length || 0} New Updates</Text>
                </View>

                <View style={styles.bellIconSmall}>
                   <BellRing size={18} color="#1a237e" />
                </View>
            </View>

            <ScrollView 
                showsVerticalScrollIndicator={false} 
                contentContainerStyle={{ paddingBottom: 20 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {retData.length > 0 ? (
                    <WebView
                        source={webViewSource}
                        onMessage={handleMessage}
                        scrollEnabled={false}
                        style={{ height: webViewHeight || 600, backgroundColor: "transparent" }}
                    />
                ) : (
                    <View style={styles.noDataContainer}>
                        <Text style={styles.noDataText}>No notifications found.</Text>
                    </View>
                )}
            </ScrollView>

            <Modal visible={!!selectedNotice} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalBadge}>Detailed View</Text>
                            <TouchableOpacity onPress={() => setSelectedNotice(null)} style={styles.closeBtn}>
                                <X size={24} color="#1e293b" />
                            </TouchableOpacity>
                        </View>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            <Text style={styles.modalTitle}>{selectedNotice?.NTitle}</Text>
                            <View style={styles.divider} />
                            <Text style={styles.modalDesc}>{selectedNotice?.NDescription}</Text>
                            <View style={{ height: 40 }} />
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f8fafc" },
    header: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        paddingHorizontal: 20, 
        paddingVertical: 30,
        backgroundColor: '#f8fafc' 
    },
    backButtonBox: { 
        backgroundColor: '#fff', 
        padding: 10, 
        borderRadius: 12, 
        marginRight: 15, 
        elevation: 3, 
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: 2 }, 
        shadowOpacity: 0.1, 
        shadowRadius: 4 
    },
    headerTextContainer: { flex: 1, justifyContent: 'center' },
    headerTitle: { fontSize: 20, fontWeight: '800', color: '#1e293b' },
    headerSub: { fontSize: 12, color: '#64748b', fontWeight: '600' },
    bellIconSmall: {
        backgroundColor: '#fff',
        padding: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#e2e8f0'
    },
    noDataContainer: { paddingVertical: 100, alignItems: 'center' },
    noDataText: { color: '#64748b', fontSize: 15, fontWeight: '600' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.7)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, height: '85%', padding: 25 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalBadge: { 
        fontSize: 10, 
        fontWeight: '800', 
        color: '#0288D1', 
        backgroundColor: '#E1F5FE', 
        paddingHorizontal: 10, 
        paddingVertical: 4, 
        borderRadius: 8, 
        textTransform: 'uppercase' 
    },
    closeBtn: { padding: 5 },
    modalTitle: { fontSize: 22, fontWeight: '800', color: '#1e293b', lineHeight: 28 },
    divider: { height: 4, width: 35, backgroundColor: '#4FC3F7', borderRadius: 2, marginVertical: 15 },
    modalDesc: { fontSize: 16, color: '#475569', lineHeight: 26, textAlign: 'justify' }
});

export default ViewNotification;