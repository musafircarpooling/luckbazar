// Participation Service - Firebase CRUD Operations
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
import { Participation } from '../../types/index';

const participationsRef = collection(db, COLLECTIONS.PARTICIPATIONS);

// Generate unique 6-digit token
const generateToken = (): string => {
  return String(Math.floor(100000 + Math.random() * 900000));
};

// Check if token exists for an item
const tokenExistsForItem = async (itemId: string, token: string): Promise<boolean> => {
  const q = query(
    participationsRef,
    where('itemId', '==', itemId),
    where('token', '==', token)
  );
  const querySnapshot = await getDocs(q);
  return !querySnapshot.empty;
};

// Generate unique token for an item
export const generateUniqueToken = async (itemId: string): Promise<string> => {
  let token = generateToken();
  let attempts = 0;
  
  while (await tokenExistsForItem(itemId, token) && attempts < 100) {
    token = generateToken();
    attempts++;
  }
  
  return token;
};

// Create new participation
export const createParticipation = async (
  participationData: Omit<Participation, 'id' | 'status' | 'token' | 'createdAt'>
): Promise<Participation> => {
  const newParticipation = {
    ...participationData,
    status: 'pending' as const,
    token: undefined,
    createdAt: new Date().toISOString(),
    reviewedAt: undefined
  };
  
  const docRef = await addDoc(participationsRef, {
    ...newParticipation,
    createdAt: serverTimestamp()
  });
  
  return {
    id: docRef.id,
    ...newParticipation
  };
};

// Get participation by ID
export const getParticipationById = async (participationId: string): Promise<Participation | null> => {
  const docRef = doc(db, COLLECTIONS.PARTICIPATIONS, participationId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Participation;
  }
  return null;
};

// Get all participations
export const getAllParticipations = async (): Promise<Participation[]> => {
  const q = query(participationsRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(docData => ({ id: docData.id, ...docData.data() } as Participation));
};

// Get participations by user ID
export const getParticipationsByUserId = async (userId: string): Promise<Participation[]> => {
  const q = query(
    participationsRef,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(docData => ({ id: docData.id, ...docData.data() } as Participation));
};

// Get participations by item ID
export const getParticipationsByItemId = async (itemId: string): Promise<Participation[]> => {
  const q = query(
    participationsRef,
    where('itemId', '==', itemId),
    orderBy('createdAt', 'desc')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(docData => ({ id: docData.id, ...docData.data() } as Participation));
};

// Get participations by status
export const getParticipationsByStatus = async (status: 'pending' | 'approved' | 'rejected'): Promise<Participation[]> => {
  const q = query(
    participationsRef,
    where('status', '==', status),
    orderBy('createdAt', 'desc')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(docData => ({ id: docData.id, ...docData.data() } as Participation));
};

// Get approved participations for an item (for live draw)
export const getApprovedParticipationsForItem = async (itemId: string): Promise<Participation[]> => {
  const q = query(
    participationsRef,
    where('itemId', '==', itemId),
    where('status', '==', 'approved')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(docData => ({ id: docData.id, ...docData.data() } as Participation));
};

// Approve participation and generate token
export const approveParticipation = async (participationId: string): Promise<string> => {
  const participation = await getParticipationById(participationId);
  if (!participation) throw new Error('Participation not found');
  
  const token = await generateUniqueToken(participation.itemId);
  
  const docRef = doc(db, COLLECTIONS.PARTICIPATIONS, participationId);
  await updateDoc(docRef, {
    status: 'approved',
    token,
    reviewedAt: new Date().toISOString(),
    updatedAt: serverTimestamp()
  });
  
  return token;
};

// Reject participation
export const rejectParticipation = async (participationId: string, reason?: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.PARTICIPATIONS, participationId);
  await updateDoc(docRef, {
    status: 'rejected',
    rejectionReason: reason || null,
    reviewedAt: new Date().toISOString(),
    updatedAt: serverTimestamp()
  });
};

// Delete participation
export const deleteParticipation = async (participationId: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.PARTICIPATIONS, participationId);
  await deleteDoc(docRef);
};

// Get user tokens for an item
export const getUserTokensForItem = async (userId: string, itemId: string): Promise<string[]> => {
  const q = query(
    participationsRef,
    where('userId', '==', userId),
    where('itemId', '==', itemId),
    where('status', '==', 'approved')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs
    .map(docData => docData.data().token)
    .filter((token): token is string => token !== null);
};

// Count participations for an item by status
export const countParticipationsByStatus = async (
  itemId: string, 
  status: 'pending' | 'approved' | 'rejected'
): Promise<number> => {
  const q = query(
    participationsRef,
    where('itemId', '==', itemId),
    where('status', '==', status)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.size;
};
