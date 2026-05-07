import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useStaff } from '../context/StaffContext';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../theme/theme';

export default function AdminAttendanceScreen() {
  const { staffList, attendanceRecords, punchAttendance } = useStaff();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Filter attendance records for the selected date
  const recordsForDate = attendanceRecords.filter(r => r.date === selectedDate);

  // Map to include staff details
  const displayRecords = staffList.map(staff => {
    const record = recordsForDate.find(r => r.staffId === staff.id);
    return {
      staff,
      record
    };
  });

  const presentCount = recordsForDate.length;
  const absentCount = staffList.length - presentCount;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Daily Attendance</Text>
        <Text style={styles.subtitle}>Track your staff's punch ins/outs</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        
        {/* Date Selector (Simplified for now) */}
        <View style={styles.dateSelector}>
          <Text style={styles.dateText}>Showing Date: {selectedDate}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: '#10b981' }]}>
            <Text style={styles.statValue}>{presentCount}</Text>
            <Text style={styles.statLabel}>Present Today</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#ef4444' }]}>
            <Text style={styles.statValue}>{absentCount}</Text>
            <Text style={styles.statLabel}>Absent Today</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Attendance List</Text>

        {displayRecords.map(({ staff, record }) => (
          <View key={staff.id} style={styles.card}>
            <View style={styles.staffInfo}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{staff.name.charAt(0)}</Text>
              </View>
              <View>
                <Text style={styles.name}>{staff.name}</Text>
                <Text style={styles.role}>{staff.role}</Text>
              </View>
            </View>

            <View style={styles.statusBox}>
              {record ? (
                <>
                  <Text style={styles.timeText}>🟢 In: {record.punchInTime}</Text>
                  {!record.punchOutTime ? (
                    <TouchableOpacity 
                      style={[styles.badge, { backgroundColor: '#f59e0b', marginLeft: 10 }]}
                      onPress={() => punchAttendance(staff.id)}
                    >
                      <Text style={[styles.badgeText, { color: '#fff' }]}>Punch Out</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={styles.timeText}>🔴 Out: {record.punchOutTime}</Text>
                  )}
                </>
              ) : (
                <TouchableOpacity 
                  style={[styles.badge, { backgroundColor: '#fee2e2' }]}
                  onPress={() => punchAttendance(staff.id)}
                >
                  <Text style={[styles.badgeText, { color: '#ef4444' }]}>Mark Present</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { padding: 20, backgroundColor: '#fff', ...SHADOWS.sm, zIndex: 10 },
  title: { fontSize: 26, fontWeight: '900', color: '#1e293b' },
  subtitle: { fontSize: 14, color: '#64748b', marginTop: 4 },
  scroll: { padding: 20 },
  
  dateSelector: { backgroundColor: '#e0e7ff', padding: 12, borderRadius: 12, alignItems: 'center', marginBottom: 20 },
  dateText: { fontSize: 16, fontWeight: 'bold', color: '#4f46e5' },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  statCard: { width: '48%', borderRadius: 16, padding: 20, alignItems: 'center' },
  statValue: { fontSize: 32, fontWeight: '900', color: '#fff' },
  statLabel: { fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: '600', marginTop: 4 },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1e293b', marginBottom: 16 },

  card: { backgroundColor: '#fff', padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0', flexDirection: 'column' },
  staffInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#e0e7ff', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { fontSize: 16, fontWeight: '800', color: '#4f46e5' },
  name: { fontSize: 16, fontWeight: 'bold', color: '#1e293b' },
  role: { fontSize: 13, color: '#64748b' },

  statusBox: { backgroundColor: '#f1f5f9', padding: 12, borderRadius: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timeText: { fontSize: 14, fontWeight: '600', color: '#475569' },
  
  badge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  badgeText: { fontSize: 12, fontWeight: 'bold' }
});
