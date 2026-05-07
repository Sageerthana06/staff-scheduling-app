import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const StaffContext = createContext();

export const StaffProvider = ({ children }) => {
  const [staffList, setStaffList] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null); // { id, role, name, email }
  const [isLoaded, setIsLoaded] = useState(false);

  const [attendanceRecords, setAttendanceRecords] = useState([]); // { id, staffId, date, punchInTime, punchOutTime }
  const [leaveRequests, setLeaveRequests] = useState([]); // Added this so it doesn't crash when using leaves!

  // Load data on startup
  useEffect(() => {
    const loadData = async () => {
      try {
        const storedStaff = await AsyncStorage.getItem('@staffList');
        const storedShifts = await AsyncStorage.getItem('@shifts');
        const storedUser = await AsyncStorage.getItem('@currentUser');
        const storedLeaves = await AsyncStorage.getItem('@leaveRequests');
        const storedAttendance = await AsyncStorage.getItem('@attendanceRecords');
        
        if (storedStaff) {
          const parsed = JSON.parse(storedStaff).filter(s => !['s1', 's2', 's3'].includes(s.id));
          setStaffList(parsed);
        }
        if (storedShifts) {
          const parsed = JSON.parse(storedShifts).filter(s => !['sh1', 'sh2', 'sh3'].includes(s.id));
          setShifts(parsed);
        }
        if (storedUser) setCurrentUser(JSON.parse(storedUser));
        if (storedLeaves) {
          const parsed = JSON.parse(storedLeaves).filter(l => !['l1', 'l2'].includes(l.id));
          setLeaveRequests(parsed);
        }
        if (storedAttendance) {
          const parsed = JSON.parse(storedAttendance).filter(a => !['a1', 'a2', 'a3'].includes(a.id));
          setAttendanceRecords(parsed);
        }
      } catch (e) {
        console.error('Failed to load data', e);
      } finally {
        setIsLoaded(true);
      }
    };
    loadData();
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    if (isLoaded) AsyncStorage.setItem('@staffList', JSON.stringify(staffList)).catch(console.error);
  }, [staffList, isLoaded]);

  useEffect(() => {
    if (isLoaded) AsyncStorage.setItem('@shifts', JSON.stringify(shifts)).catch(console.error);
  }, [shifts, isLoaded]);

  useEffect(() => {
    if (isLoaded) AsyncStorage.setItem('@leaveRequests', JSON.stringify(leaveRequests)).catch(console.error);
  }, [leaveRequests, isLoaded]);

  useEffect(() => {
    if (isLoaded) AsyncStorage.setItem('@attendanceRecords', JSON.stringify(attendanceRecords)).catch(console.error);
  }, [attendanceRecords, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      if (currentUser) {
        AsyncStorage.setItem('@currentUser', JSON.stringify(currentUser)).catch(console.error);
      } else {
        AsyncStorage.removeItem('@currentUser').catch(console.error);
      }
    }
  }, [currentUser, isLoaded]);

  const login = (user) => setCurrentUser(user);
  const logout = () => setCurrentUser(null);

  const addStaff = (staff) => {
    const newStaff = {
      ...staff,
      id: Math.random().toString(36).substr(2, 9),
      avatar: `https://i.pravatar.cc/150?u=${staff.email}`,
      status: 'Active'
    };
    setStaffList(prev => [...prev, newStaff]);
  };

  const deleteStaff = (id) => setStaffList(prev => prev.filter(s => s.id !== id));

  const editStaff = (id, updatedData) => {
    setStaffList(prev => prev.map(s => s.id === id ? { ...s, ...updatedData } : s));
  };

  const assignShift = (shift) => {
    // Conflict Detection (avoid double booking)
    const hasConflict = shifts.some(s => s.staffId === shift.staffId && s.date === shift.date);
    if (hasConflict) {
      throw new Error('This staff member already has a shift assigned on this date.');
    }

    const newShift = {
      ...shift,
      id: Math.random().toString(36).substr(2, 9),
    };
    setShifts(prev => [...prev, newShift]);
  };

  const applyLeave = (leave) => {
    const newLeave = {
      ...leave,
      id: Math.random().toString(36).substr(2, 9),
      status: 'Pending',
      appliedOn: new Date().toISOString().split('T')[0]
    };
    setLeaveRequests(prev => [...prev, newLeave]);
  };

  const updateLeaveStatus = (leaveId, newStatus) => {
    setLeaveRequests(prev => 
      prev.map(leave => leave.id === leaveId ? { ...leave, status: newStatus } : leave)
    );
  };

  const punchAttendance = async (staffId) => {
    let nowStr = '';
    let todayStr = '';
    
    try {
      // Connect to WorldTimeAPI for exact Sri Lanka time
      const res = await fetch('http://worldtimeapi.org/api/timezone/Asia/Colombo');
      const data = await res.json();
      const dateObj = new Date(data.datetime);
      todayStr = dateObj.toLocaleDateString('en-CA'); // 'YYYY-MM-DD' format
      nowStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    } catch (e) {
      console.warn('API failed, falling back to local calculated time');
      const local = new Date();
      todayStr = local.toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });
      nowStr = local.toLocaleTimeString('en-US', { timeZone: 'Asia/Colombo', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    }

    setAttendanceRecords(prev => {
      const todayRecord = prev.find(r => r.staffId === staffId && r.date === todayStr);
      
      if (todayRecord) {
        // If already punched in, punch out
        if (!todayRecord.punchOutTime) {
          return prev.map(r => r.id === todayRecord.id ? { ...r, punchOutTime: nowStr } : r);
        }
        return prev; // Already punched out
      } else {
        // Punch in
        const newRecord = {
          id: Math.random().toString(36).substr(2, 9),
          staffId,
          date: todayStr,
          punchInTime: nowStr,
          punchOutTime: null
        };
        return [...prev, newRecord];
      }
    });
  };

  return (
    <StaffContext.Provider value={{ 
      staffList, addStaff, editStaff, deleteStaff, 
      shifts, assignShift, 
      currentUser, login, logout, 
      leaveRequests, applyLeave, updateLeaveStatus,
      attendanceRecords, punchAttendance
    }}>
      {children}
    </StaffContext.Provider>
  );
};

export const useStaff = () => useContext(StaffContext);
