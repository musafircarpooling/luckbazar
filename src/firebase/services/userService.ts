// User Service - Firebase CRUD Operations
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config';
import { COLLECTIONS } from '../collections';
import { User } from '../../types/index';

const usersRef = collection(db, COLLECTIONS.USERS);

// Create new user
export const createUser = async (userData: Omit<User, 'id'>): Promise<User> => {
  const docRef = await addDoc(usersRef, {
    ...userData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  
  return {
    id: docRef.id,
    ...userData
  };
};

// Get user by ID
export const getUserById = async (userId: string): Promise<User | null> => {
  const docRef = doc(db, COLLECTIONS.USERS, userId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as User;
  }
  return null;
};

// Get user by email
export const getUserByEmail = async (email: string): Promise<User | null> => {
  const q = query(usersRef, where('email', '==', email));
  const querySnapshot = await getDocs(q);
  
  if (!querySnapshot.empty) {
    const doc = querySnapshot.docs[0];
    return { id: doc.id, ...doc.data() } as User;
  }
  return null;
};

// Get user by phone
export const getUserByPhone = async (phone: string): Promise<User | null> => {
  const q = query(usersRef, where('phone', '==', phone));
  const querySnapshot = await getDocs(q);
  
  if (!querySnapshot.empty) {
    const doc = querySnapshot.docs[0];
    return { id: doc.id, ...doc.data() } as User;
  }
  return null;
};

// Get all users
export const getAllUsers = async (): Promise<User[]> => {
  const querySnapshot = await getDocs(usersRef);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
};

// Update user
export const updateUser = async (userId: string, updates: Partial<User>): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.USERS, userId);
  await updateDoc(docRef, {
    ...updates,
    updatedAt: serverTimestamp()
  });
};

// Delete user
export const deleteUser = async (userId: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.USERS, userId);
  await deleteDoc(docRef);
};

// Login user (email/phone + password)
export const loginUser = async (emailOrPhone: string, password: string): Promise<User | null> => {
  // Try email first
  let user = await getUserByEmail(emailOrPhone);
  
  // Try phone if email not found
  if (!user) {
    user = await getUserByPhone(emailOrPhone);
  }
  
  if (user && user.password === password) {
    return user;
  }
  
  return null;
};

// Check if email exists
export const emailExists = async (email: string): Promise<boolean> => {
  const user = await getUserByEmail(email);
  return user !== null;
};

// Check if phone exists
export const phoneExists = async (phone: string): Promise<boolean> => {
  const user = await getUserByPhone(phone);
  return user !== null;
};
