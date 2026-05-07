import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, SafeAreaView, Dimensions
} from 'react-native';
import { useStaff } from '../context/StaffContext';

const { width } = Dimensions.get('window');

export default function DashboardScreen({ navigation }) {
  const { staffList, shifts, attendanceRecords, leaveRequests, logout } = useStaff();
  const [slTime, setSlTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const time = new Date().toLocaleTimeString('en-US', { 
        timeZone: 'Asia/Colombo',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
      setSlTime(time);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });
  const todayShifts = shifts.filter(s => s.date === today);
  const activeStaff = staffList.filter(s => s.status === 'Active').length;
  const todayAttendance = attendanceRecords.filter(a => a.date === today);
  const presentCount = todayAttendance.length;
  const onLeaveCount = leaveRequests.filter(l => l.status === 'Approved' && l.startDate <= today && l.endDate >= today).length;
  const absentCount = staffList.length - presentCount - onLeaveCount;

  const handleLogout = () => {
    logout();
    navigation.replace('Login');
  };

  // Determine staff attendance status for today
  const getStaffStatus = (staffId) => {
    const att = todayAttendance.find(a => a.staffId === staffId);
    if (att) return 'Present';
    const leave = leaveRequests.find(l => l.staffId === staffId && l.status === 'Approved' && l.startDate <= today && l.endDate >= today);
    if (leave) return 'Leave';
    return 'Absent';
  };

  // Get shift info for a staff member today
  const getStaffShift = (staffId) => {
    const shift = todayShifts.find(s => s.staffId === staffId);
    if (shift) return shift.shiftLabel || 'Assigned';
    return 'No Shift';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Staff Dashboard</Text>
            <Text style={styles.headerSubtitle}>🇱🇰 {slTime}</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Cards Row */}
        <View style={styles.cardRow}>
          <View style={[styles.statCard, { backgroundColor: '#6a1bb1' }]}>  
            <Text style={styles.cardLabel}>Total Staff</Text>
            <Text style={styles.cardNumber}>{staffList.length}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#e85d04' }]}>  
            <Text style={styles.cardLabel}>Today's Shifts</Text>
            <Text style={styles.cardNumber}>{todayShifts.length}</Text>
          </View>
        </View>

        <View style={styles.cardRow}>
          <View style={[styles.statCard, { backgroundColor: '#0096c7' }]}>  
            <Text style={styles.cardLabel}>Active Now</Text>
            <Text style={styles.cardNumber}>{presentCount}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#e63946' }]}>  
            <Text style={styles.cardLabel}>On Leave</Text>
            <Text style={styles.cardNumber}>{onLeaveCount}</Text>
          </View>
        </View>

        {/* Today's Schedule */}
        <View style={styles.scheduleBox}>
          <Text style={styles.sectionTitle}>📅 Today's Schedule</Text>
          {staffList.length > 0 ? staffList.map(s => {
            const status = getStaffStatus(s.id);
            const shift = getStaffShift(s.id);
            return (
              <View key={s.id} style={styles.employeeCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.employeeName}>{s.name}</Text>
                  <Text style={styles.employeeShift}>{shift}</Text>
                </View>
                <Text style={status === 'Present' ? styles.present : status === 'Leave' ? styles.leave : styles.absent}>
                  {status}
                </Text>
              </View>
            );
          }) : (
            <Text style={{ color: '#999', textAlign: 'center', paddingVertical: 20 }}>
              No staff members yet. Add some!
            </Text>
          )}
        </View>

        {/* Attendance Summary */}
        <View style={styles.attendanceBox}>
          <Text style={styles.sectionTitle}>📊 Attendance Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={{ fontSize: 15, color: '#333' }}>Present</Text>
            <Text style={{ fontSize: 15, fontWeight: 'bold', color: 'green' }}>{presentCount}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={{ fontSize: 15, color: '#333' }}>On Leave</Text>
            <Text style={{ fontSize: 15, fontWeight: 'bold', color: 'red' }}>{onLeaveCount}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={{ fontSize: 15, color: '#333' }}>Absent</Text>
            <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#f59e0b' }}>{absentCount < 0 ? 0 : absentCount}</Text>
          </View>
          <View style={[styles.summaryRow, { borderTopWidth: 1, borderColor: '#eee', paddingTop: 10 }]}>
            <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#333' }}>Total</Text>
            <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#333' }}>{staffList.length}</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('AddStaff')}
        >
          <Text style={styles.buttonText}>+ Add New Staff</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#0096c7', marginTop: 10 }]}
          onPress={() => navigation.navigate('AssignShift')}
        >
          <Text style={styles.buttonText}>📅 Assign Shift</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f0ff',
  },

  scroll: {
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#6a1bb1',
  },

  headerSubtitle: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
    fontWeight: '600',
  },

  logoutBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#fee2e2',
    borderRadius: 12,
  },

  logoutText: {
    color: '#dc2626',
    fontWeight: 'bold',
    fontSize: 13,
  },

  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  statCard: {
    width: '48%',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },

  cardLabel: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    fontWeight: '600',
  },

  cardNumber: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 10,
  },

  scheduleBox: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },

  employeeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },

  employeeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },

  employeeShift: {
    color: '#777',
    marginTop: 4,
    fontSize: 13,
  },

  present: {
    color: 'green',
    fontWeight: 'bold',
    fontSize: 14,
  },

  leave: {
    color: 'red',
    fontWeight: 'bold',
    fontSize: 14,
  },

  absent: {
    color: '#f59e0b',
    fontWeight: 'bold',
    fontSize: 14,
  },

  attendanceBox: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10,
  },

  button: {
    backgroundColor: '#6a1bb1',
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 25,
    shadowColor: '#6a1bb1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
