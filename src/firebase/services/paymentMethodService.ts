// Payment Method Service - Firebase CRUD Operations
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
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../config';
import { COLLECTIONS } from '../collections';
import { PaymentMethod } from '../../types/index';

const paymentMethodsRef = collection(db, COLLECTIONS.PAYMENT_METHODS);

// Create new payment method
export const createPaymentMethod = async (
  methodData: Omit<PaymentMethod, 'id'>
): Promise<PaymentMethod> => {
  const docRef = await addDoc(paymentMethodsRef, {
    ...methodData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  
  return {
    id: docRef.id,
    ...methodData
  };
};

// Get payment method by ID
export const getPaymentMethodById = async (methodId: string): Promise<PaymentMethod | null> => {
  const docRef = doc(db, COLLECTIONS.PAYMENT_METHODS, methodId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as PaymentMethod;
  }
  return null;
};

// Get all payment methods
export const getAllPaymentMethods = async (): Promise<PaymentMethod[]> => {
  const q = query(paymentMethodsRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(docData => ({ id: docData.id, ...docData.data() } as PaymentMethod));
};

// Get active payment methods only
export const getActivePaymentMethods = async (): Promise<PaymentMethod[]> => {
  const q = query(
    paymentMethodsRef, 
    where('isActive', '==', true)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(docData => ({ id: docData.id, ...docData.data() } as PaymentMethod));
};

// Update payment method
export const updatePaymentMethod = async (
  methodId: string, 
  updates: Partial<PaymentMethod>
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.PAYMENT_METHODS, methodId);
  await updateDoc(docRef, {
    ...updates,
    updatedAt: serverTimestamp()
  });
};

// Delete payment method
export const deletePaymentMethod = async (methodId: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.PAYMENT_METHODS, methodId);
  await deleteDoc(docRef);
};

// Toggle payment method active status
export const togglePaymentMethodStatus = async (
  methodId: string, 
  isActive: boolean
): Promise<void> => {
  await updatePaymentMethod(methodId, { isActive });
};
