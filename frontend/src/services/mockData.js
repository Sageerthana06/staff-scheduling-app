const today = new Date().toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

export const SHIFT_TYPES = [
  { id: 'morning', label: 'Morning', time: '08:00 - 16:00', color: '#6366f1' },
  { id: 'evening', label: 'Evening', time: '16:00 - 00:00', color: '#8b5cf6' },
  { id: 'night', label: 'Night', time: '00:00 - 08:00', color: '#1e293b' },
];

export const MOCK_STAFF = [
  { id: 's1', name: 'John Doe', role: 'Nurse', dept: 'ICU', phone: '9876543210', email: 'john@staff.com', status: 'Active', avatar: 'https://i.pravatar.cc/150?u=john' },
  { id: 's2', name: 'Jane Smith', role: 'Doctor', dept: 'ER', phone: '9876543211', email: 'jane@staff.com', status: 'Active', avatar: 'https://i.pravatar.cc/150?u=jane' },
  { id: 's3', name: 'Mike Ross', role: 'Technician', dept: 'Lab', phone: '9876543212', email: 'mike@staff.com', status: 'Active', avatar: 'https://i.pravatar.cc/150?u=mike' },
];

export const MOCK_SHIFTS = [
  { id: 'sh1', staffId: 's1', staffName: 'John Doe', date: today, shiftId: 'morning', shiftLabel: 'Morning' },
  { id: 'sh2', staffId: 's2', staffName: 'Jane Smith', date: today, shiftId: 'evening', shiftLabel: 'Evening' },
  { id: 'sh3', staffId: 's3', staffName: 'Mike Ross', date: tomorrow, shiftId: 'night', shiftLabel: 'Night' },
];

export const MOCK_LEAVES = [
  { id: 'l1', staffId: 's1', staffName: 'John Doe', type: 'Sick Leave', reason: 'Fever', startDate: yesterday, endDate: today, status: 'Pending', appliedOn: yesterday },
  { id: 'l2', staffId: 's2', staffName: 'Jane Smith', type: 'Casual Leave', reason: 'Family Function', startDate: tomorrow, endDate: tomorrow, status: 'Approved', appliedOn: yesterday },
];

export const MOCK_ATTENDANCE = [
  { id: 'a1', staffId: 's1', date: today, punchInTime: '08:05:00 AM', punchOutTime: null },
  { id: 'a2', staffId: 's2', date: yesterday, punchInTime: '15:55:00 PM', punchOutTime: '00:05:00 AM' },
  { id: 'a3', staffId: 's3', date: yesterday, punchInTime: '00:05:00 AM', punchOutTime: '08:00:00 AM' },
];
