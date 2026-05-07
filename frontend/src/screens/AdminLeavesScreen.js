import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { useStaff } from '../context/StaffContext';

export default function AdminLeavesScreen() {
  const { leaveRequests, staffList, updateLeaveStatus } = useStaff();
  // Reverse to show newest first
  const allLeaves = [...leaveRequests].reverse();

  const handleStatusChange = (leaveId, staffName, newStatus) => {
    if (typeof window !== 'undefined' && window.confirm) {
      if (window.confirm(`Are you sure you want to ${newStatus.toLowerCase()} the leave request for ${staffName}?`)) {
        updateLeaveStatus(leaveId, newStatus);
      }
    } else {
      Alert.alert(
        `${newStatus} Leave`,
        `Are you sure you want to ${newStatus.toLowerCase()} the leave request for ${staffName}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Confirm', 
            style: newStatus === 'Rejected' ? 'destructive' : 'default',
            onPress: () => updateLeaveStatus(leaveId, newStatus) 
          }
        ]
      );
    }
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
          <View>
            <Text style={styles.title}>Leave Requests</Text>
            <Text style={styles.subtitle}>Manage staff time off</Text>
          </View>
        </View>

        {/* Leave Requests List */}
        {allLeaves.length > 0 ? (
          allLeaves.map(leave => {
            const staff = staffList.find(s => s.id === leave.staffId);
            const staffName = staff ? staff.name : 'Unknown Staff';

            return (
              <View key={leave.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.staffName}>{staffName}</Text>
                    <Text style={styles.appliedOn}>Applied on: {leave.appliedOn}</Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: getStatusColor(leave.status) + '20' }]}>
                    <Text style={[styles.badgeText, { color: getStatusColor(leave.status) }]}>{leave.status}</Text>
                  </View>
                </View>

                <View style={styles.detailsBox}>
                  <Text style={styles.detailLabel}>Leave Date:</Text>
                  <Text style={styles.detailValue}>{leave.date}</Text>
                  
                  <Text style={[styles.detailLabel, { marginTop: 8 }]}>Reason:</Text>
                  <Text style={styles.detailValue}>{leave.reason}</Text>
                </View>

                {leave.status === 'Pending' && (
                  <View style={styles.actionRow}>
                    <TouchableOpacity 
                      style={[styles.actionBtn, styles.rejectBtn]} 
                      onPress={() => handleStatusChange(leave.id, staffName, 'Rejected')}
                    >
                      <Text style={styles.rejectBtnText}>Reject</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={[styles.actionBtn, styles.approveBtn]} 
                      onPress={() => handleStatusChange(leave.id, staffName, 'Approved')}
                    >
                      <Text style={styles.approveBtnText}>Approve</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🏖️</Text>
            <Text style={styles.emptyTitle}>No Leave Requests</Text>
            <Text style={styles.emptySubtitle}>There are currently no pending leave requests from your staff.</Text>
          </View>
        )}

      </ScrollView>


    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scroll: { padding: 20 },
  header: { marginBottom: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: '900', color: '#1e293b' },
  subtitle: { fontSize: 14, color: '#64748b', marginTop: 4 },
  headerBtn: { backgroundColor: '#4f46e5', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  headerBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  
  card: { backgroundColor: '#fff', padding: 16, borderRadius: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  staffName: { fontSize: 18, fontWeight: 'bold', color: '#1e293b' },
  appliedOn: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  badgeText: { fontSize: 12, fontWeight: 'bold' },

  detailsBox: { backgroundColor: '#f1f5f9', padding: 12, borderRadius: 8, marginBottom: 16 },
  detailLabel: { fontSize: 12, fontWeight: 'bold', color: '#64748b' },
  detailValue: { fontSize: 15, color: '#1e293b', marginTop: 2 },

  actionRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  actionBtn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8, alignItems: 'center', minWidth: 100 },
  rejectBtn: { backgroundColor: '#fee2e2' },
  rejectBtnText: { color: '#ef4444', fontWeight: 'bold', fontSize: 14 },
  approveBtn: { backgroundColor: '#10b981' },
  approveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },

  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#1e293b', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: '#94a3b8', textAlign: 'center' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 16 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#475569', marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: '#f1f5f9', borderRadius: 10, padding: 12, fontSize: 15, color: '#1e293b', ...(typeof window !== 'undefined' ? { outlineStyle: 'none' } : {}) },
  staffSelectScroll: { marginBottom: 10, paddingBottom: 10 },
  staffPill: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#f1f5f9', borderRadius: 20, marginRight: 8 },
  staffPillActive: { backgroundColor: '#4f46e5' },
  staffPillText: { color: '#475569', fontWeight: 'bold' },
  staffPillTextActive: { color: '#fff' },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 24 },
});
