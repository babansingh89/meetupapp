import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar // Added StatusBar
  ,


  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import DateTimePickerModal from "react-native-modal-datetime-picker";
import CustomHeader from '../Common/customheader';
import config from "../Utils/config";
import { useLoader } from '../Utils/LoaderContext';
import { getSession } from '../Utils/session';

const StudentMarksEntry = () => {
  const { showLoader, hideLoader } = useLoader();

  const [userData, setUserData] = useState(null);
  const [classList, setClassList] = useState([]);
  const [sectionList, setSectionList] = useState([]);
  const [studentList, setStudentList] = useState([]);

  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);

  const [modalClass, setModalClass] = useState(false);
  const [modalSection, setModalSection] = useState(false);

  const [search, setSearch] = useState('');

  const [isTimePickerVisible, setTimePickerVisibility] = useState(false);
  const [activeStudentId, setActiveStudentId] = useState(null);
  const [activeType, setActiveType] = useState(null);

  useEffect(() => {
    const loadSession = async () => {
      const session = await getSession();
      setUserData(session);
      getclass(session);
    };
    loadSession();
  }, []);

  // ---------------- API CALLS ----------------
  const getclass = async (session) => {
    try {
      showLoader();
      const res = await fetch(`${config.API_BASE_URL}/app/Get_TeacherWiseClass`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AppID: session?.AppID, EmpID: session?.SR_ID })
      });
      const json = await res.json();
      if (json.Output === "success") setClassList(json.Data);
    } catch (e) { console.log(e); } finally { hideLoader(); }
  };

  const getsection = async (classid) => {
    try {
      showLoader();
      const res = await fetch(`${config.API_BASE_URL}/app/Get_TeacherClassWiseSection`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ClassID: classid,
          AppID: userData?.AppID,
          EmpID: userData?.SR_ID
        })
      });
      const json = await res.json();
      if (json.Output === "success") setSectionList(json.Data);
    } catch (e) { console.log(e); } finally { hideLoader(); }
  };

  const getstudent = async (classid, sectionid) => {
    try {
      showLoader();
      const res = await fetch(`${config.API_BASE_URL}/app/viewStudentForAttendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ClassID: classid,
          SectionID: sectionid,
          AppID: userData?.AppID
        })
      });

      const json = await res.json();
      if (json.Output === "success" && json.Data) {
        const formatted = json.Data.map(item => ({
          ...item,
          status: item.IsPresent == "True" ? 'P' : 'A',
          InTime: item.InTime || '09:00',
          OutTime: item.OutTime || '03:00'
        }));
        setStudentList(formatted);
      } else {
        setStudentList([]);
        Alert.alert("Notice", json.Message || "No students found");
      }
    } catch (err) { console.log(err); } finally { hideLoader(); }
  };

  const updateSingleStudentAttendance = async (student) => {
    try {
      if (!selectedClass?.ClassID || !selectedSection?.SectionID) return;
      const StdData = [{
        'StudentID': student.SR_ID.toString(),
        'IsPresent': (student.status === "P" ? "1" : "0"),
        'InTime': student.InTime,
        'OutTime': student.OutTime
      }];
      const res = await fetch(`${config.API_BASE_URL}/app/saveStudentAttendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AppID: userData?.AppID,
          ClassID: selectedClass.ClassID,
          SectionID: selectedSection.SectionID,
          strStudent: StdData 
        })
      });
    } catch (e) { console.log("Update failed:", e); }
  };

  // ---------------- LOGIC HANDLERS ----------------
  const showTimePicker = (id, type) => {
    setActiveStudentId(id);
    setActiveType(type);
    setTimePickerVisibility(true);
  };

  const handleConfirm = (date) => {
    const time = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    setStudentList(prev => {
      const updatedList = prev.map(s =>
        s.SR_ID === activeStudentId ? { ...s, [activeType]: time } : s
      );
      const studentToUpdate = updatedList.find(s => s.SR_ID === activeStudentId);
      updateSingleStudentAttendance(studentToUpdate);
      return updatedList;
    });
    setTimePickerVisibility(false);
  };

  const updateStatus = (id, status) => {
    setStudentList(prev => {
      const updatedList = prev.map(s =>
        s.SR_ID === id
          ? { ...s, status, ...(status === 'A' && { InTime: '00:00', OutTime: '00:00' }) }
          : s
      );
      const studentToUpdate = updatedList.find(s => s.SR_ID === id);
      updateSingleStudentAttendance(studentToUpdate);
      return updatedList;
    });
  };

  const filteredData = studentList.filter(item =>
    item.SR_StudentName?.toLowerCase().includes(search.toLowerCase()) ||
    item.SR_RegNo?.toLowerCase().includes(search.toLowerCase())
  );

  const renderHeader = () => (
    <View style={styles.topHeaderContainer}>
      <TouchableOpacity style={styles.headerButton} onPress={() => setModalClass(true)}>
        <Text style={styles.headerLabel}>Class</Text>
        <Text style={styles.headerValue}>{selectedClass?.ClassName || "Select Class"}</Text>
      </TouchableOpacity>
      <View style={styles.verticalDivider} />
      <TouchableOpacity style={styles.headerButton} onPress={() => {
          if (!selectedClass) return Alert.alert("Wait", "Please select class first");
          setModalSection(true);
        }}>
        <Text style={styles.headerLabel}>Section</Text>
        <Text style={styles.headerValue}>{selectedSection?.SectionName || "Select Section"}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStudentItem = ({ item }) => {
    const isAbsent = item.status === 'A';
    return (
      <View style={styles.studentCard}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Image
            source={item.SR_Pic ? { uri: `${config.API_BASE_URL}/UploadedImage/${item.SR_Pic}` } : require("../../assets/images/default.png")}
            style={styles.profileImage}
          />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.studentName}>{item.SR_StudentName}</Text>
            <Text style={styles.studentId}>Reg: {item.SR_RegNo}</Text>
          </View>
        </View>

        <View style={styles.statusRow}>
          <TouchableOpacity style={[styles.statusBtn, item.status === 'P' && styles.present]} onPress={() => updateStatus(item.SR_ID, 'P')}>
            <Text style={{ fontWeight: '600', color: item.status === 'P' ? '#1B5E20' : '#444' }}>Present</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.statusBtn, item.status === 'A' && styles.absent]} onPress={() => updateStatus(item.SR_ID, 'A')}>
            <Text style={{ fontWeight: '600', color: item.status === 'A' ? '#B71C1C' : '#444' }}>Absent</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.timeRow}>
          <TouchableOpacity disabled={isAbsent} style={[styles.timeBtn, { backgroundColor: isAbsent ? '#f5f5f5' : '#E3F2FD' }]} onPress={() => showTimePicker(item.SR_ID, 'InTime')}>
            <Text style={styles.timeBtnLabel}>IN</Text>
            <Text style={{ color: isAbsent ? '#bbb' : '#000' }}>{item.InTime}</Text>
          </TouchableOpacity>
          <TouchableOpacity disabled={isAbsent} style={[styles.timeBtn, { backgroundColor: isAbsent ? '#f5f5f5' : '#FFF3E0' }]} onPress={() => showTimePicker(item.SR_ID, 'OutTime')}>
            <Text style={styles.timeBtnLabel}>OUT</Text>
            <Text style={{ color: isAbsent ? '#bbb' : '#000' }}>{item.OutTime}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Ensure the StatusBar is visible and not hidden */}
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFF" translucent={false} />

      <CustomHeader 
        title="Attendance" 
        subtitle="Mark attendance manually" 
        style={styles.headerPosition} 
      />

      {renderHeader()}

      <View style={styles.searchContainer}>
        <TextInput
          placeholder="Search student by name or Reg..."
          placeholderTextColor="#999"
          value={search}
          onChangeText={setSearch}
          style={styles.searchInput}
        />
      </View>

      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.SR_ID.toString()}
        renderItem={renderStudentItem}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={() => (
          <View style={{ marginTop: 50, alignItems: 'center' }}>
            <Text style={{ color: '#999' }}>No students to display</Text>
          </View>
        )}
      />

      <View style={styles.bottomFooter}>
        <Text style={styles.bottomFooterText}>Copyright © 2024. All rights reserved.</Text>
        <Text style={styles.bottomFooterSubText}>
          Developed by <Text style={styles.brandName}>R.V TECHNOLOGY PH-8777735516</Text>
        </Text>
      </View>

      <DateTimePickerModal
        isVisible={isTimePickerVisible}
        mode="time"
        is24Hour
        onConfirm={handleConfirm}
        onCancel={() => setTimePickerVisibility(false)}
      />

      {/* MODALS REMAIN THE SAME */}
      <Modal visible={modalClass} transparent animationType="fade">
        <View style={styles.modalOverlay}><View style={styles.modalContent}><Text style={styles.modalTitle}>Select Class</Text><ScrollView>{classList.map((item, index) => (<TouchableOpacity key={index} style={[styles.optionButton, selectedClass?.ClassID === item.ClassID && styles.optionSelected]} onPress={() => { setSelectedClass(item); setSelectedSection(null); setStudentList([]); getsection(item.ClassID); setModalClass(false); }}><Text style={styles.optionText}>{item.ClassName}</Text></TouchableOpacity>))}</ScrollView><TouchableOpacity onPress={() => setModalClass(false)} style={styles.cancelButtonFull}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity></View></View>
      </Modal>

      <Modal visible={modalSection} transparent animationType="fade">
        <View style={styles.modalOverlay}><View style={styles.modalContent}><Text style={styles.modalTitle}>Select Section</Text><ScrollView>{sectionList.map((item, index) => (<TouchableOpacity key={index} style={[styles.optionButton, selectedSection?.SectionID === item.SectionID && styles.optionSelected]} onPress={() => { setSelectedSection(item); setModalSection(false); getstudent(selectedClass.ClassID, item.SectionID); }}><Text style={styles.optionText}>{item.SectionName}</Text></TouchableOpacity>))}</ScrollView><TouchableOpacity onPress={() => setModalSection(false)} style={styles.cancelButtonFull}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity></View></View>
      </Modal>
    </SafeAreaView>
  );
};

export default StudentMarksEntry;

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F8FAFF',
    // 3. This pushes the whole content down on Android specifically
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
  },
  headerPosition: {
    marginTop: 0, 
    zIndex: 10,
  },
  topHeaderContainer: { flexDirection: 'row', height: 65, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  headerButton: { flex: 1, justifyContent: 'center', paddingHorizontal: 15 },
  headerLabel: { fontSize: 11, color: '#666', textTransform: 'uppercase', fontWeight: '600' },
  headerValue: { fontSize: 14, fontWeight: 'bold', color: '#102A72', marginTop: 2 },
  verticalDivider: { width: 1, backgroundColor: '#E2E8F0', marginVertical: 15 },
  searchContainer: { padding: 10 },
  searchInput: { backgroundColor: '#fff', padding: 12, borderRadius: 12, elevation: 2, fontSize: 15, borderWidth: 1, borderColor: '#E2E8F0' },
  studentCard: { backgroundColor: '#fff', marginHorizontal: 10, marginBottom: 12, padding: 15, borderRadius: 15, elevation: 3 },
  profileImage: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#eee' },
  studentName: { fontWeight: 'bold', fontSize: 16, color: '#102A72' },
  studentId: { fontSize: 12, color: '#888' },
  statusRow: { flexDirection: 'row', marginTop: 15 },
  statusBtn: { flex: 1, padding: 10, marginRight: 8, borderRadius: 8, alignItems: 'center', backgroundColor: '#f8f9fa', borderWidth: 1, borderColor: '#eee' },
  present: { backgroundColor: '#C8E6C9', borderColor: '#A5D6A7' },
  absent: { backgroundColor: '#FFCDD2', borderColor: '#EF9A9A' },
  timeRow: { flexDirection: 'row', marginTop: 12 },
  timeBtn: { flex: 1, padding: 10, marginRight: 8, borderRadius: 8, alignItems: 'center', elevation: 1 },
  timeBtnLabel: { fontSize: 10, fontWeight: 'bold', color: '#555', marginBottom: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', maxHeight: '75%', backgroundColor: '#fff', borderRadius: 15, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  optionButton: { width: "100%", paddingVertical: 15, borderRadius: 10, backgroundColor: "#f8f9fa", marginBottom: 10 },
  optionText: { fontSize: 16, fontWeight: "600", color: "#444", textAlign: "center" },
  optionSelected: { backgroundColor: "#e3f2fd", borderWidth: 1, borderColor: "#2196F3" },
  cancelButtonFull: { width: "100%", paddingVertical: 15, borderRadius: 10, backgroundColor: "#fff5f5", marginTop: 10 },
  cancelText: { color: "#e53935", fontWeight: "bold", textAlign: "center", fontSize: 16 },
  bottomFooter: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    paddingVertical: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    backgroundColor: '#F8FAFF',
  },
  bottomFooterText: { fontSize: 11, color: '#64748B' },
  bottomFooterSubText: { fontSize: 12, color: '#102A72', fontWeight: '700', marginTop: 2 },
  brandName: { fontWeight: '900' },
});