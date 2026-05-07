import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { useStaff } from '../context/StaffContext';

export default function StaffDashboardScreen({ navigation }) {
  const { currentUser, shifts, logout, attendanceRecords, punchAttendance } = useStaff();
  
  // Find today's shift for this user
  const today = new Date().toISOString().split('T')[0];
  const myTodayShift = shifts.find(s => s.staffId === currentUser.id && s.date === today);

  // Find today's attendance record
  const myTodayAttendance = attendanceRecords.find(r => r.staffId === currentUser.id && r.date === today);
  const myAttendanceHistory = attendanceRecords.filter(r => r.staffId === currentUser.id).reverse();

  const handlePunch = () => {
    if (myTodayAttendance && myTodayAttendance.punchOutTime) {
      Alert.alert("Already Completed", "You have already punched out for today.");
      return;
    }
    
    punchAttendance(currentUser.id);
    
    if (!myTodayAttendance) {
      Alert.alert("Success", "You have punched in!");
    } else {
      Alert.alert("Success", "You have punched out!");
    }
  };

  const handleLogout = () => {
    logout();
    navigation.replace('Login');
  };

  // Determine button state
  let punchBtnStyle = styles.punchBtn;
  let punchBtnText = 'Punch In';
  if (myTodayAttendance) {
    if (!myTodayAttendance.punchOutTime) {
      punchBtnStyle = [styles.punchBtn, { backgroundColor: '#f59e0b' }]; // Orange for Punch Out
      punchBtnText = 'Punch Out';
    } else {
      punchBtnStyle = [styles.punchBtn, { backgroundColor: '#94a3b8' }]; // Gray when done
      punchBtnText = 'Completed for Today';
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello,</Text>
            <Text style={styles.name}>{currentUser?.name || 'Staff'}</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Today's Shift</Text>
          {myTodayShift ? (
            <View style={styles.shiftDetails}>
              <Text style={styles.shiftTime}>Shift ID: {myTodayShift.type}</Text>
              <Text style={styles.shiftDate}>{myTodayShift.date}</Text>
            </View>
          ) : (
            <Text style={styles.noShift}>No shift assigned for today.</Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>Attendance</Text>
        <TouchableOpacity 
          style={punchBtnStyle} 
          onPress={handlePunch}
          disabled={myTodayAttendance?.punchOutTime != null}
        >
          <Text style={styles.punchText}>{punchBtnText}</Text>
        </TouchableOpacity>

        <Text style={[styles.sectionTitle, { marginTop: 30 }]}>Attendance History</Text>
        {myAttendanceHistory.length > 0 ? (
          myAttendanceHistory.map(record => (
            <View key={record.id} style={styles.historyCard}>
              <Text style={styles.historyDate}>{record.date}</Text>
              <View style={styles.historyTimes}>
                <Text style={styles.timeText}>🟢 In: {record.punchInTime}</Text>
                <Text style={styles.timeText}>🔴 Out: {record.punchOutTime || '--:--'}</Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.noShift}>No attendance records yet.</Text>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scroll: { padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  greeting: { fontSize: 16, color: '#64748b' },
  name: { fontSize: 24, fontWeight: '800', color: '#1e293b' },
  logoutBtn: { padding: 8, backgroundColor: '#fee2e2', borderRadius: 8 },
  logoutText: { color: '#ef4444', fontWeight: 'bold' },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 16, marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#1e293b', marginBottom: 12 },
  shiftDetails: { backgroundColor: '#e0e7ff', padding: 16, borderRadius: 12 },
  shiftTime: { fontSize: 16, fontWeight: 'bold', color: '#4f46e5' },
  shiftDate: { fontSize: 14, color: '#4f46e5', marginTop: 4 },
  noShift: { fontSize: 15, color: '#64748b' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1e293b', marginBottom: 12 },
  punchBtn: { backgroundColor: '#10b981', padding: 16, borderRadius: 16, alignItems: 'center' },
  punchText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  historyCard: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  historyDate: { fontSize: 14, fontWeight: 'bold', color: '#1e293b', marginBottom: 8 },
  historyTimes: { flexDirection: 'row', justifyContent: 'space-between' },
  timeText: { fontSize: 14, color: '#475569' }
});
