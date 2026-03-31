import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { AppState } from '../context/AppContext';

export interface WorkoutPlan {
  studentId: string;
  adminId: string;
  title: string;
  exercises: { id: string; name: string; reps: string; desc: string }[];
  createdAt: string;
}

export async function getStudents() {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('role', '==', 'student'));
    const querySnapshot = await getDocs(q);
    const students: (AppState & { id: string })[] = [];
    querySnapshot.forEach((doc) => {
      students.push({ id: doc.id, ...doc.data() } as AppState & { id: string });
    });
    return students;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
    return [];
  }
}

export async function createWorkoutPlan(plan: WorkoutPlan) {
  try {
    const plansRef = collection(db, 'workout_plans');
    await addDoc(plansRef, plan);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'workout_plans');
  }
}
