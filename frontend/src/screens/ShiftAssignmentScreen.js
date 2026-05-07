import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  ScrollView,
  Alert,
  Platform
} from 'react-native';
import { Calendar, Clock, User, CheckCircle2, UserPlus } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../theme/theme';
import { SHIFT_TYPES } from '../services/mockData';
import { Card, Button } from '../components/UI';
import { useStaff } from '../context/StaffContext';

export default function ShiftAssignmentScreen({ navigation }) {
  const { staffList, assignShift } = useStaff();
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [selectedShift, setSelectedShift] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const handleAssign = () => {
    if (!selectedStaff || !selectedShift) {
      const msg = 'Please select both a staff member and a shift type.';
      Platform.OS === 'web' ? alert(msg) : Alert.alert('Selection Required', msg);
      return;
    }
    
    const confirmMsg = `Assign ${selectedShift.label} to ${selectedStaff.name} on ${selectedDate}?`;
    
    const performAssign = () => {
      try {
        assignShift({
          staffId: selectedStaff.id,
          type: selectedShift.id,
          date: selectedDate
        });
        const successMsg = 'Shift assigned successfully!';
        Platform.OS === 'web' ? alert(successMsg) : Alert.alert('Success', successMsg);
        navigation.goBack();
      } catch (error) {
        Platform.OS === 'web' ? alert(error.message) : Alert.alert('Conflict Error', error.message);
      }
    };

    if (Platform.OS === 'web') {
      if (confirm(confirmMsg)) performAssign();
    } else {
      Alert.alert('Assign Shift', confirmMsg, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: performAssign }
      ]);
    }
  };

  if (staffList.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Assign Shift</Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.emptyContainer}>
          <UserPlus size={64} color={COLORS.primary} />
          <Text style={styles.emptyText}>No staff members found.</Text>
          <Text style={styles.emptySub}>Add staff members first to assign shifts.</Text>
          <Button 
            label="Go to Staff List" 
            onPress={() => {
              navigation.goBack();
              navigation.navigate('Staff');
            }} 
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Assign Shift</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Step 1: Select Staff */}
        <Text style={styles.sectionTitle}>1. Select Staff Member</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.staffList}>
          {staffList.map(staff => (
            <TouchableOpacity 
              key={staff.id} 
              onPress={() => setSelectedStaff(staff)}
              style={[
                styles.staffItem,
                selectedStaff?.id === staff.id && styles.selectedStaffItem
              ]}
            >
              <View style={styles.avatarPlaceholder}>
                <User size={24} color={selectedStaff?.id === staff.id ? COLORS.surface : COLORS.textLight} />
              </View>
              <Text style={[
                styles.staffItemName,
                selectedStaff?.id === staff.id && { color: COLORS.surface }
              ]}>{staff.name.split(' ')[0]}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Step 2: Select Shift Type */}
        <Text style={styles.sectionTitle}>2. Select Shift Type</Text>
        <View style={styles.shiftGrid}>
          {SHIFT_TYPES.map(type => (
            <TouchableOpacity 
              key={type.id}
              onPress={() => setSelectedShift(type)}
              style={[
                styles.shiftItem,
                { borderLeftColor: type.color },
                selectedShift?.id === type.id && { backgroundColor: type.color + '15', borderColor: type.color }
              ]}
            >
              <View style={styles.shiftItemHeader}>
                <Text style={[styles.shiftLabel, { color: type.color }]}>{type.label}</Text>
                {selectedShift?.id === type.id && <CheckCircle2 size={18} color={type.color} />}
              </View>
              <Text style={styles.shiftTime}>{type.time}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Step 3: Select Date */}
        <Text style={styles.sectionTitle}>3. Date</Text>
        <Card style={styles.dateCard}>
          <Calendar size={20} color={COLORS.primary} />
          <Text style={styles.dateText}>{selectedDate} (Today)</Text>
        </Card>

        <Button 
          label="Assign Shift Now" 
          onPress={handleAssign}
          style={styles.submitBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    ...SHADOWS.sm,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  cancelText: {
    color: COLORS.danger,
    fontWeight: '600',
  },
  scrollContent: {
    padding: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
    marginTop: SPACING.md,
  },
  staffList: {
    marginBottom: SPACING.lg,
  },
  staffItem: {
    alignItems: 'center',
    marginRight: SPACING.md,
    backgroundColor: COLORS.surface,
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.lg,
    width: 80,
    ...SHADOWS.sm,
  },
  selectedStaffItem: {
    backgroundColor: COLORS.primary,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  staffItemName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },
  shiftGrid: {
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  shiftItem: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderLeftWidth: 5,
    borderWidth: 1,
    borderColor: 'transparent',
    ...SHADOWS.sm,
  },
  shiftItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  shiftLabel: {
    fontSize: 16,
    fontWeight: '800',
  },
  shiftTime: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  dateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  submitBtn: {
    marginTop: SPACING.md,
  },
});
