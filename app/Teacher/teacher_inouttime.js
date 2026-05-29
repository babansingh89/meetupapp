import { Calendar, CheckCircle, ChevronLeft } from 'lucide-react-native';
import moment from 'moment';
import { useEffect, useState } from 'react';
import {
    FlatList,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import config from "../Utils/config";
import { useLoader } from '../Utils/LoaderContext';
import { getSession } from '../Utils/session';

/* -------------------- SCREEN -------------------- */
export default function AttendanceScreen({ navigation }) {
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [attendanceData, setAttendanceData] = useState([]);
  const [error, setError] = useState(null);

  const [isFromPickerVisible, setFromPickerVisible] = useState(false);
  const [isToPickerVisible, setToPickerVisible] = useState(false);
  const [userData, setUserData] = useState(null);

  const { showLoader, hideLoader } = useLoader();

  /* -------------------- LOAD SESSION -------------------- */
  useEffect(() => {
    const loadSession = async () => {
      try {
        const session = await getSession();
        setUserData(session);
      } catch (err) {
        console.error("Error loading session:", err);
      }
    };
    loadSession();
  }, []);

  /* -------------------- DATE PICKERS -------------------- */
  const handleConfirmFrom = (date) => {
    setFromDate(date);
    setFromPickerVisible(false);
  };

  const handleConfirmTo = (date) => {
    setToDate(date);
    setToPickerVisible(false);
  };

  /* -------------------- FETCH ATTENDANCE -------------------- */
  const fetchAttendance = async () => {
    try {
      showLoader();
      setError(null);

      const payload = {
        UserId: userData?.SR_ID,
        AppId: userData?.AppID,
        From: moment(fromDate).format('DD-MMM-YYYY'),
        To: moment(toDate).format('DD-MMM-YYYY'),
        UserType: userData?.UserType
      };

      const response = await fetch(
        `${config.API_BASE_URL}/app/Get_AttendanceNotification`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      const json = await response.json();

      if (json.Output === 'success') {
        const mappedData = json.Data.map((item, index) => ({
          id: index.toString(),
          date: item.PunchDate,
          workingHours: item.WorkingHours,
          inTime: item.InTime,
          outTime: item.OutTime,
          color: item.WorkingHours === '00:00:00' ? '#FFA726' : '#66BB6A',
          icon: CheckCircle,
        }));

        setAttendanceData(mappedData);
      } else {
        setAttendanceData([]);
        setError('No data found');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch attendance');
    } finally {
      hideLoader();
    }
  };

  /* -------------------- TRIGGER API -------------------- */
  useEffect(() => {
    if (userData) {
      fetchAttendance();
    }
  }, [fromDate, toDate, userData]);

  /* -------------------- RENDER ITEM -------------------- */
  const renderItem = ({ item }) => {
    const Icon = item.icon;
    return (
      <TouchableOpacity style={styles.card} activeOpacity={0.9}>
        <View style={[styles.iconContainer, { backgroundColor: `${item.color}20` }]}>
          <Icon size={20} color={item.color} strokeWidth={2.5} />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.dateLine}>Dated : {item.date}</Text>
          <Text style={styles.dateLine}>
            Working Hours : {item.workingHours}
          </Text>
          {/* In & Out on SAME LINE */}
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>In : {item.inTime}</Text>
            <Text style={styles.timeText}>Out : {item.outTime}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFF" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIcon} onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color="#1A237E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Daily Attendance</Text>
        <View style={styles.headerIcon} />
      </View>

      {/* DATE FILTER */}
      <View style={styles.filterContainer}>
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setFromPickerVisible(true)}
          >
            <Text style={styles.filterLabel}>From Date</Text>
            <View style={styles.dateRow}>
              <Text style={styles.filterText}>
                {moment(fromDate).format('DD MMM YYYY')}
              </Text>
              <Calendar size={18} color="#1A237E" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setToPickerVisible(true)}
          >
            <Text style={styles.filterLabel}>To Date</Text>
            <View style={styles.dateRow}>
              <Text style={styles.filterText}>
                {moment(toDate).format('DD MMM YYYY')}
              </Text>
              <Calendar size={18} color="#1A237E" />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* DATE PICKERS */}
      <DateTimePickerModal
        isVisible={isFromPickerVisible}
        mode="date"
        onConfirm={handleConfirmFrom}
        onCancel={() => setFromPickerVisible(false)}
      />
      <DateTimePickerModal
        isVisible={isToPickerVisible}
        mode="date"
        onConfirm={handleConfirmTo}
        onCancel={() => setToPickerVisible(false)}
      />

      {/* LIST */}
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <FlatList
          data={attendanceData}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

/* -------------------- STYLES -------------------- */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFF' },

  header: {
    height: 56,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F6',
  },
  headerIcon: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#1A237E' },

  filterContainer: { paddingHorizontal: 16, marginVertical: 12 },
  filterRow: { flexDirection: 'row' },
  filterButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#E0E7FF',
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  filterLabel: { fontSize: 10, fontWeight: '600', color: '#4A5568' },
  dateRow: { flexDirection: 'row', alignItems: 'center' },
  filterText: { fontSize: 12, fontWeight: '600', color: '#1A237E', marginRight: 6 },

  card: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 20,
    marginBottom: 16,
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: { flex: 1 },

  dateLine: {
    fontSize: 12,
    color: '#2D3748',
    marginBottom: 4,
  },

  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  timeText: {
    fontSize: 12,
    color: '#2D3748',
  },

  errorText: {
    textAlign: 'center',
    marginTop: 50,
    color: 'red',
    fontSize: 12,
  },
});
