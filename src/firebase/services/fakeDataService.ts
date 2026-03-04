// Fake Data Service - Firebase CRUD Operations for Fake Users, Reviews, Winners
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy,
  serverTimestamp,
  limit
} from 'firebase/firestore';
import { db } from '../config';
import { COLLECTIONS } from '../collections';
import { FakeUser, FakeReview, FakeWinner } from '../../types/index';

// ============ FAKE USERS ============
const fakeUsersRef = collection(db, COLLECTIONS.FAKE_USERS);

// Create fake user
export const createFakeUser = async (userData: Omit<FakeUser, 'id' | 'createdAt'>): Promise<FakeUser> => {
  const createdAt = new Date().toISOString();
  const docRef = await addDoc(fakeUsersRef, {
    ...userData,
    createdAt: serverTimestamp()
  });
  
  return {
    id: docRef.id,
    ...userData,
    createdAt
  };
};

// Get all fake users
export const getAllFakeUsers = async (): Promise<FakeUser[]> => {
  const q = query(fakeUsersRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(docData => ({ id: docData.id, ...docData.data() } as FakeUser));
};

// Get fake user by ID
export const getFakeUserById = async (userId: string): Promise<FakeUser | null> => {
  const docRef = doc(db, COLLECTIONS.FAKE_USERS, userId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as FakeUser;
  }
  return null;
};

// Update fake user
export const updateFakeUser = async (userId: string, updates: Partial<FakeUser>): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FAKE_USERS, userId);
  await updateDoc(docRef, updates);
};

// Delete fake user
export const deleteFakeUser = async (userId: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FAKE_USERS, userId);
  await deleteDoc(docRef);
};

// Get random fake users for live draw
export const getRandomFakeUsers = async (count: number): Promise<FakeUser[]> => {
  const q = query(fakeUsersRef, limit(count * 2)); // Get more to randomize
  const querySnapshot = await getDocs(q);
  const users = querySnapshot.docs.map(docData => ({ id: docData.id, ...docData.data() } as FakeUser));
  
  // Shuffle and return requested count
  const shuffled = users.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};

// ============ FAKE REVIEWS ============
const fakeReviewsRef = collection(db, COLLECTIONS.FAKE_REVIEWS);

// Create fake review
export const createFakeReview = async (reviewData: Omit<FakeReview, 'id' | 'createdAt'>): Promise<FakeReview> => {
  const createdAt = new Date().toISOString();
  const docRef = await addDoc(fakeReviewsRef, {
    ...reviewData,
    createdAt: serverTimestamp()
  });
  
  return {
    id: docRef.id,
    ...reviewData,
    createdAt
  };
};

// Get all fake reviews
export const getAllFakeReviews = async (): Promise<FakeReview[]> => {
  const q = query(fakeReviewsRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(docData => ({ id: docData.id, ...docData.data() } as FakeReview));
};

// Get fake review by ID
export const getFakeReviewById = async (reviewId: string): Promise<FakeReview | null> => {
  const docRef = doc(db, COLLECTIONS.FAKE_REVIEWS, reviewId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as FakeReview;
  }
  return null;
};

// Update fake review
export const updateFakeReview = async (reviewId: string, updates: Partial<FakeReview>): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FAKE_REVIEWS, reviewId);
  await updateDoc(docRef, updates);
};

// Delete fake review
export const deleteFakeReview = async (reviewId: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FAKE_REVIEWS, reviewId);
  await deleteDoc(docRef);
};

// ============ FAKE WINNERS ============
const fakeWinnersRef = collection(db, COLLECTIONS.FAKE_WINNERS);

// Create fake winner
export const createFakeWinner = async (winnerData: Omit<FakeWinner, 'id'>): Promise<FakeWinner> => {
  const docRef = await addDoc(fakeWinnersRef, {
    ...winnerData,
    createdAt: serverTimestamp()
  });
  
  return {
    id: docRef.id,
    ...winnerData
  };
};

// Get all fake winners
export const getAllFakeWinners = async (): Promise<FakeWinner[]> => {
  const q = query(fakeWinnersRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(docData => ({ id: docData.id, ...docData.data() } as FakeWinner));
};

// Get fake winner by ID
export const getFakeWinnerById = async (winnerId: string): Promise<FakeWinner | null> => {
  const docRef = doc(db, COLLECTIONS.FAKE_WINNERS, winnerId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as FakeWinner;
  }
  return null;
};

// Update fake winner
export const updateFakeWinner = async (winnerId: string, updates: Partial<FakeWinner>): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FAKE_WINNERS, winnerId);
  await updateDoc(docRef, updates);
};

// Delete fake winner
export const deleteFakeWinner = async (winnerId: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FAKE_WINNERS, winnerId);
  await deleteDoc(docRef);
};

// Get recent fake winners
export const getRecentFakeWinners = async (count: number = 10): Promise<FakeWinner[]> => {
  const q = query(fakeWinnersRef, orderBy('createdAt', 'desc'), limit(count));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(docData => ({ id: docData.id, ...docData.data() } as FakeWinner));
};
