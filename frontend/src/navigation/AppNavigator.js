import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Admin Screens
import DashboardScreen from '../screens/DashboardScreen';
import StaffListScreen from '../screens/StaffListScreen';
import ScheduleScreen from '../screens/ScheduleScreen';
import AdminLeavesScreen from '../screens/AdminLeavesScreen';
import AdminAttendanceScreen from '../screens/AdminAttendanceScreen';
import AddStaffScreen from '../screens/AddStaffScreen';
import ShiftAssignmentScreen from '../screens/ShiftAssignmentScreen';

// Staff Screens
import StaffDashboardScreen from '../screens/StaffDashboardScreen';
import StaffLeaveScreen from '../screens/StaffLeaveScreen';

// Common Screens
import LoginScreen from '../screens/LoginScreen';

import { useStaff } from '../context/StaffContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function AdminTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: '#4f46e5' }}>
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Staff" component={StaffListScreen} />
      <Tab.Screen name="Schedule" component={ScheduleScreen} />
      <Tab.Screen name="Leaves" component={AdminLeavesScreen} />
      <Tab.Screen name="Attendance" component={AdminAttendanceScreen} />
    </Tab.Navigator>
  );
}

function StaffTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: '#10b981' }}>
      <Tab.Screen name="My Dashboard" component={StaffDashboardScreen} />
      <Tab.Screen name="Leave" component={StaffLeaveScreen} />
    </Tab.Navigator>
  );
}

function MainNavigator() {
  const { currentUser } = useStaff();

  // If user is Admin or Senior, show Admin Tabs, else show Staff Tabs
  if (currentUser?.role === 'Admin' || currentUser?.role === 'Senior') {
    return <AdminTabs />;
  }
  return <StaffTabs />;
}

export default function AppNavigator() {
  return (
    <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Main" component={MainNavigator} />
      
      {/* Admin Modals */}
      <Stack.Group screenOptions={{ presentation: 'modal' }}>
        <Stack.Screen name="AddStaff" component={AddStaffScreen} />
        <Stack.Screen name="AssignShift" component={ShiftAssignmentScreen} />
      </Stack.Group>
    </Stack.Navigator>
  );
}
