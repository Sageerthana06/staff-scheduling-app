import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, TextInput, Alert, Platform } from 'react-native';
import { useStaff } from '../context/StaffContext';

export default function StaffLeaveScreen() {
  const { currentUser, leaveRequests, applyLeave } = useStaff();
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');

  // Get only this user's leave requests
  const myLeaves = leaveRequests.filter(l => l.staffId === currentUser.id).reverse();

  const safeAlert = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleApply = () => {
    if (!date || !reason) {
      safeAlert('Error', 'Please enter both date and reason for leave.');
      return;
    }

    // Past date check
    const today = new Date().toISOString().split('T')[0];
    if (date < today) {
      safeAlert('Error', 'You cannot apply for leave on a past date.');
      return;
    }

    applyLeave({
      staffId: currentUser.id,
      date: date,
      reason: reason,
    });

    safeAlert('Success', 'Leave request submitted successfully!');
    setDate('');
    setReason('');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved': return '#10b981'; // Green
      case 'Rejected': return '#ef4444'; // Red
      default: return '#f59e0b'; // Orange (Pending)
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Apply Leave</Text>
        </View>

        {/* Leave Form */}
        <View style={styles.card}>
          <Text style={styles.label}>Leave Date (YYYY-MM-DD)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 2026-05-10"
            value={date}
            onChangeText={setDate}
          />

          <Text style={styles.label}>Reason</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Why do you need leave?"
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={3}
          />

          <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
            <Text style={styles.applyBtnText}>Submit Request</Text>
          </TouchableOpacity>
        </View>

        {/* Leave History */}
        <Text style={styles.sectionTitle}>My Leave History</Text>
        
        {myLeaves.length > 0 ? (
          myLeaves.map(leave => (
            <View key={leave.id} style={styles.historyCard}>
              <View style={styles.historyRow}>
                <Text style={styles.historyDate}>{leave.date}</Text>
                <View style={[styles.badge, { backgroundColor: getStatusColor(leave.status) + '20' }]}>
                  <Text style={[styles.badgeText, { color: getStatusColor(leave.status) }]}>{leave.status}</Text>
                </View>
              </View>
              <Text style={styles.historyReason}>{leave.reason}</Text>
              <Text style={styles.appliedOn}>Applied on: {leave.appliedOn}</Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🗓️</Text>
            <Text style={styles.emptyText}>No leave requests yet</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scroll: { padding: 20 },
  header: { marginBottom: 20 },
  title: { fontSize: 26, fontWeight: '900', color: '#1e293b' },
  
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 16, marginBottom: 30, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#475569', marginBottom: 8 },
  input: {
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1e293b',
    marginBottom: 16,
    ...(typeof window !== 'undefined' ? { outlineStyle: 'none' } : {}),
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  applyBtn: { backgroundColor: '#4f46e5', padding: 16, borderRadius: 12, alignItems: 'center' },
  applyBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#1e293b', marginBottom: 16 },
  
  historyCard: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  historyDate: { fontSize: 16, fontWeight: 'bold', color: '#1e293b' },
  historyReason: { fontSize: 14, color: '#475569', marginBottom: 8 },
  appliedOn: { fontSize: 12, color: '#94a3b8' },
  
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 12, fontWeight: 'bold' },

  emptyState: { alignItems: 'center', marginTop: 20 },
  emptyIcon: { fontSize: 40, marginBottom: 10 },
  emptyText: { fontSize: 15, color: '#94a3b8' },
});
