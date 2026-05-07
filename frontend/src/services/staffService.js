import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy 
} from "firebase/firestore";
import { db } from "./firebase";

const STAFF_COLLECTION = "staff";

export const staffService = {
  // Add Staff
  addStaff: async (staffData) => {
    try {
      const docRef = await addDoc(collection(db, STAFF_COLLECTION), {
        ...staffData,
        createdAt: new Date().toISOString()
      });
      return docRef.id;
    } catch (error) {
      console.error("Error adding staff: ", error);
      throw error;
    }
  },

  // Update Staff
  updateStaff: async (id, staffData) => {
    try {
      const staffRef = doc(db, STAFF_COLLECTION, id);
      await updateDoc(staffRef, staffData);
    } catch (error) {
      console.error("Error updating staff: ", error);
      throw error;
    }
  },

  // Delete Staff
  deleteStaff: async (id) => {
    try {
      await deleteDoc(doc(db, STAFF_COLLECTION, id));
    } catch (error) {
      console.error("Error deleting staff: ", error);
      throw error;
    }
  },

  // Listen to Staff Changes (Real-time)
  subscribeToStaff: (callback) => {
    const q = query(collection(db, STAFF_COLLECTION), orderBy("name"));
    return onSnapshot(q, (snapshot) => {
      const staffList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(staffList);
    });
  }
};
