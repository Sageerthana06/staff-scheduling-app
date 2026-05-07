import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { Calendar, Clock, User } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../theme/theme';
import { SHIFT_TYPES } from '../services/mockData';
import { Card, Badge } from '../components/UI';
import { useStaff } from '../context/StaffContext';

export default function ScheduleScreen() {
  const { staffList, shifts } = useStaff();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Generate week dates (Current day + 3 days before and after)
  const weekDates = [];
  for (let i = -3; i <= 3; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    weekDates.push({
      full: d.toISOString().split('T')[0],
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.getDate()
    });
  }

  const selectedShifts = shifts.filter(s => s.date === selectedDate);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Weekly Schedule</Text>
      </View>

      {/* Week Selector */}
      <View style={styles.weekContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.weekScroll}>
          {weekDates.map((day, index) => {
            const isSelected = day.full === selectedDate;
            return (
              <TouchableOpacity
                key={index}
                onPress={() => setSelectedDate(day.full)}
                style={[
                  styles.dayCard,
                  isSelected && styles.selectedDayCard
                ]}
              >
                <Text style={[styles.dayName, isSelected && styles.selectedText]}>
                  {day.dayName}
                </Text>
                <Text style={[styles.dayNumber, isSelected && styles.selectedText]}>
                  {day.dayNum}
                </Text>
                {isSelected && <View style={styles.activeDot} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.dateLabel}>{selectedDate}</Text>
        
        {/* Shift List */}
        <View style={styles.shiftList}>
          {selectedShifts.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Clock size={48} color={COLORS.textExtraLight} />
              <Text style={styles.emptyText}>No shifts scheduled for this day</Text>
            </View>
          ) : (
            selectedShifts.map(shift => {
              const staff = staffList.find(s => s.id === shift.staffId);
              const type = SHIFT_TYPES.find(t => t.id === shift.type);
              if (!staff || !type) return null;
              return (
                <Card key={shift.id} style={styles.shiftCard}>
                  <View style={styles.shiftInfo}>
                    <View style={styles.avatarPlaceholder}>
                      <User size={20} color={COLORS.primary} />
                    </View>
                    <View>
                      <Text style={styles.staffName}>{staff.name}</Text>
                      <Text style={styles.staffRole}>{staff.role}</Text>
                    </View>
                  </View>
                  <View style={styles.shiftType}>
                    <Badge label={type.label} color={type.color} />
                    <Text style={styles.shiftTime}>{type.time}</Text>
                  </View>
                </Card>
              );
            })
          )}
        </View>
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
    padding: SPACING.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
  },
  weekContainer: {
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.md,
    ...SHADOWS.sm,
  },
  weekScroll: {
    paddingHorizontal: SPACING.lg,
  },
  dayCard: {
    width: 60,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
    marginRight: SPACING.md,
    backgroundColor: COLORS.background,
  },
  selectedDayCard: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.md,
  },
  dayName: {
    fontSize: 12,
    color: COLORS.textLight,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  selectedText: {
    color: COLORS.surface,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.surface,
    marginTop: 4,
  },
  content: {
    padding: SPACING.lg,
  },
  dateLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  shiftCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  shiftInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  staffName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  staffRole: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  shiftType: {
    alignItems: 'flex-end',
  },
  shiftTime: {
    fontSize: 12,
    color: COLORS.textExtraLight,
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
  },
  emptyText: {
    color: COLORS.textExtraLight,
    fontSize: 16,
    marginTop: SPACING.md,
  },
});
