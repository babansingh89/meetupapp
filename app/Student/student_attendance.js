import { ChevronLeft } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Calendar } from "react-native-calendars";
import { SafeAreaView } from 'react-native-safe-area-context';
import config from "../Utils/config";
import { useLoader } from '../Utils/LoaderContext';
import { getSession } from '../Utils/session';

export default function StudentAttendance({ navigation }) {
  const currentYear = new Date().getFullYear();

  const [userData, setUserData] = useState(null);
  const { showLoader, hideLoader } = useLoader();

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [markedDates, setMarkedDates] = useState({});

  const [showMonthModal, setShowMonthModal] = useState(false);
  const [showYearModal, setShowYearModal] = useState(false);

  useEffect(() => {
    const loadSession = async () => {
      const session = await getSession();
      setUserData(session);
    };
    loadSession();
  }, []);

  const formatMonthYear = (month, year) => {
    const months = [
      "January","February","March","April","May","June",
      "July","August","September","October","November","December"
    ];
    return `${months[month - 1]}-${year}`;
  };

  const fetchAttendance = async () => {
    if (!userData) return;

    try {
      showLoader();

      const payload = {
        MonthID: formatMonthYear(selectedMonth, selectedYear),
        ClassID: 0,
        SectionID: 0,
        StudentID: userData.SR_ID,
        AppID: userData.AppID
      };

      const response = await fetch(`${config.API_BASE_URL}/app/ViewMonthAttendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const json = await response.json();

      if (json.Output === "success" && json.Data) {
        setMarkedDates(generateMarkedDates(json.Data));
      } else {
        setMarkedDates({});
        Alert.alert("No data found");
      }

    } catch (err) {
      console.log(err);
      Alert.alert("API Error");
    } finally {
      hideLoader();
    }
  };

const generateMarkedDates = (data) => {
  const marks = {};
  const monthStr = selectedMonth < 10 ? `0${selectedMonth}` : selectedMonth;

  for (let i = 1; i <= 31; i++) {
    const value = data[0]?.[`_${i}`];
    if (!value) continue;

    const dayStr = i < 10 ? `0${i}` : i;

    const parts = value.split('-');

    marks[`${selectedYear}-${monthStr}-${dayStr}`] = {
      status: parts[0],          // P / A / etc
      inTime: parts[1] || "",    // 19:00:30
      outTime: parts[2] || ""    // 19:00:32
    };
  }

  return marks;
};

  const getStatusColor = (status) => {
    switch (status) {
      case 'P': return 'limegreen';
      case 'A': return '#FF0000';
      case 'S':
      case 'H': return 'fuchsia';
      default: return '#bbb9b9';
    }
  };

  const yearChange = useCallback((year) => {
    setSelectedYear(year);
  }, []);

  useEffect(() => {
    setMarkedDates({});
  }, [selectedMonth, selectedYear]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color="#1A237E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Monthly Attendance</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* FILTER */}
      <View style={styles.filterContainer}>

        <View style={{ flexDirection: 'row' }}>

          {/* MONTH */}
          <TouchableOpacity
            style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}
            onPress={() => setShowMonthModal(true)}
          >
            <Text style={styles.label}>Select Month</Text>
            <Text style={styles.valueText}>
              {[
                "January","February","March","April","May","June",
                "July","August","September","October","November","December"
              ][selectedMonth - 1]}
            </Text>
          </TouchableOpacity>

          {/* YEAR */}
          <TouchableOpacity
            style={[styles.inputContainer, { flex: 1 }]}
            onPress={() => setShowYearModal(true)}
          >
            <Text style={styles.label}>Select Year</Text>
            <Text style={styles.valueText}>{selectedYear}</Text>
          </TouchableOpacity>

        </View>

        <TouchableOpacity style={styles.loginBtn} onPress={fetchAttendance}>
          <Text style={styles.loginText}>View Attendance</Text>
        </TouchableOpacity>
      </View>

      {/* CALENDAR */}
<Calendar
  key={`${selectedYear}-${selectedMonth}`}
  current={`${selectedYear}-${selectedMonth < 10 ? `0${selectedMonth}` : selectedMonth}-01`}
  disableArrowLeft={true}
  disableArrowRight={true}
  hideArrows={false}
  disableMonthChange={true}
  hideExtraDays={true}
  dayComponent={({ date }) => {
  const key = date.dateString;
  const item = markedDates[key];

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>

      {/* DATE BOX */}
      <View
        style={{
          backgroundColor: item ? getStatusColor(item.status) : 'transparent',
          borderRadius: 6,
          paddingHorizontal: 6,
          paddingVertical: 2
        }}
      >
        <Text style={{
          color: item ? '#fff' : '#000',
          fontWeight: 'bold'
        }}>
          {date.day}
        </Text>
      </View>

      {/* STATUS */}
      {item?.status && (
        <Text style={{
          fontSize: 10,
          marginTop: 2,
          color: getStatusColor(item.status),
          fontWeight: '800'
        }}>
          {item.status}
        </Text>
      )}

      {/* IN TIME */}
      {item?.inTime && (
        <Text style={{
          fontSize: 7,
          color: '#000000', fontWeight: '800'
        }}>
        {"IN  - " + item.inTime}
        </Text>
      )}

      {/* OUT TIME */}
      {item?.outTime && (
        <Text style={{
          fontSize: 7,
          color: '#000000', fontWeight: '800'
        }}>
          {"Out - " + item.outTime}
        </Text>
      )}

    </View>
  );
}}
/>

      <View style={styles.legendContainer}>

        <View style={styles.legendColumn}>
          <View style={styles.legendItem}>
            <View style={[styles.legendColorBox, { backgroundColor: "#bbb9b9" }]} />
            <Text style={styles.legendLabel}>Not Marked (N)</Text>
          </View>

          <View style={styles.legendItem}>
            <View style={[styles.legendColorBox, { backgroundColor: "#FF0000" }]} />
            <Text style={styles.legendLabel}>Absent (A)</Text>
          </View>
        </View>

        <View style={styles.legendColumn}>
          <View style={styles.legendItem}>
            <View style={[styles.legendColorBox, { backgroundColor: "limegreen" }]} />
            <Text style={styles.legendLabel}>Present (P)</Text>
          </View>

          <View style={styles.legendItem}>
            <View style={[styles.legendColorBox, { backgroundColor: "fuchsia" }]} />
            <Text style={styles.legendLabel}>Special (S/H)</Text>
          </View>
        </View>

      </View>

      {/* MONTH MODAL */}
<Modal visible={showMonthModal} transparent animationType="fade">
  <View style={styles.modalOverlay}>
    <View style={styles.modalContainer}>

      {/* HEADER */}
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Select Month</Text>
        <TouchableOpacity onPress={() => setShowMonthModal(false)}>
          <Text style={styles.closeBtn}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* OPTIONS */}
      <View>
        {[
          "January","February","March","April","May","June",
          "July","August","September","October","November","December"
        ].map((m, i) => (
          <TouchableOpacity
            key={i}
            style={styles.optionItem}
            onPress={() => {
              setSelectedMonth(i + 1);
              setShowMonthModal(false);
            }}
          >
            <Text style={styles.optionText}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>

    </View>
  </View>
</Modal>

      {/* YEAR MODAL */}
<Modal visible={showYearModal} transparent animationType="fade">
  <View style={styles.modalOverlay}>
    <View style={styles.modalContainer}>

      {/* HEADER */}
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Select Year</Text>
        <TouchableOpacity onPress={() => setShowYearModal(false)}>
          <Text style={styles.closeBtn}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* OPTIONS */}
      <View>
        {[...Array(10).keys()].map(i => {
          const year = currentYear - 5 + i;
          return (
            <TouchableOpacity
              key={i}
              style={styles.optionItem}
              onPress={() => {
                yearChange(year);
                setShowYearModal(false);
              }}
            >
              <Text style={styles.optionText}>{year}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

    </View>
  </View>
</Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFF' },

  header: {
    height: 56,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#fff'
  },

  headerTitle: {
    fontWeight: '700',
    color: '#1A237E'
  },

  filterContainer: { padding: 16 },

  inputContainer: {
    borderWidth: 1,
    borderColor: '#4FC3F7',
    borderRadius: 16,
    padding: 10,
    backgroundColor: '#fff'
  },

  label: { fontWeight: '700', color: '#1A237E' },
  valueText: { marginTop: 5 },

  loginBtn: {
    backgroundColor: '#4FC3F7',
    marginTop: 20,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center'
  },

  loginText: { color: '#fff', fontWeight: '800' },

  /* 🔥 LEGEND FIX */
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 30
  },

  legendColumn: { flex: 1 },

  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8
  },

  legendColorBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    marginRight: 8
  },

  legendLabel: { fontSize: 14, color: "#333" },

modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.4)',
  justifyContent: 'center',
  alignItems: 'center'
},

modalContainer: {
  width: '85%',
  backgroundColor: '#fff',
  borderRadius: 20,
  padding: 20,

  // Shadow (iOS)
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 5 },
  shadowOpacity: 0.2,
  shadowRadius: 10,

  // Elevation (Android)
  elevation: 10
},

modalHeader: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 10,
  paddingVertical: 10,
  paddingHorizontal: 15,
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  backgroundColor: '#4FC3F7',
},

modalTitle: {
  fontSize: 18,
  fontWeight: '800',
  color: '#fff', 
},

closeBtn: {
  fontSize: 18,
  fontWeight: '800',
  color: '#fff', 
},

optionItem: {
  paddingVertical: 12,
  borderBottomWidth: 0.5,
  borderBottomColor: '#ddd'
},

optionText: {
  fontSize: 16,
  color: '#333',
  fontWeight: '500'
},
});