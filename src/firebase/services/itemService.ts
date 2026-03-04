// Item Service - Firebase CRUD Operations for Lucky Draw Schemes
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
  serverTimestamp,
  runTransaction
} from 'firebase/firestore';
import { db } from '../config';
import { COLLECTIONS, SINGLE_DOCS } from '../collections';
import { LuckyDrawItem } from '../../types';

const itemsRef = collection(db, COLLECTIONS.ITEMS);

// Generate unique scheme ID (LB-0001, LB-0002, etc.)
const generateSchemeId = async (): Promise<string> => {
  const counterRef = doc(db, COLLECTIONS.SCHEME_COUNTER, SINGLE_DOCS.COUNTER);
  
  const newNumber = await runTransaction(db, async (transaction) => {
    const counterDoc = await transaction.get(counterRef);
    
    let lastNumber = 0;
    if (counterDoc.exists()) {
      lastNumber = counterDoc.data().lastNumber || 0;
    }
    
    const newNum = lastNumber + 1;
    transaction.set(counterRef, { lastNumber: newNum });
    
    return newNum;
  });
  
  return `LB-${String(newNumber).padStart(4, '0')}`;
};

// Create new item
export const createItem = async (itemData: Omit<LuckyDrawItem, 'id' | 'schemeId'>): Promise<LuckyDrawItem> => {
  const schemeId = await generateSchemeId();
  
  const docRef = await addDoc(itemsRef, {
    ...itemData,
    schemeId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  
  return {
    id: docRef.id,
    schemeId,
    ...itemData
  };
};

// Get item by ID
export const getItemById = async (itemId: string): Promise<LuckyDrawItem | null> => {
  const docRef = doc(db, COLLECTIONS.ITEMS, itemId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as LuckyDrawItem;
  }
  return null;
};

// Get item by scheme ID
export const getItemBySchemeId = async (schemeId: string): Promise<LuckyDrawItem | null> => {
  const q = query(itemsRef, where('schemeId', '==', schemeId));
  const querySnapshot = await getDocs(q);
  
  if (!querySnapshot.empty) {
    const docData = querySnapshot.docs[0];
    return { id: docData.id, ...docData.data() } as LuckyDrawItem;
  }
  return null;
};

// Get all items
export const getAllItems = async (): Promise<LuckyDrawItem[]> => {
  const q = query(itemsRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(docData => ({ id: docData.id, ...docData.data() } as LuckyDrawItem));
};

// Get active items only
export const getActiveItems = async (): Promise<LuckyDrawItem[]> => {
  const q = query(
    itemsRef, 
    where('isActive', '==', true),
    orderBy('createdAt', 'desc')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(docData => ({ id: docData.id, ...docData.data() } as LuckyDrawItem));
};

// Update item
export const updateItem = async (itemId: string, updates: Partial<LuckyDrawItem>): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.ITEMS, itemId);
  await updateDoc(docRef, {
    ...updates,
    updatedAt: serverTimestamp()
  });
};

// Delete item
export const deleteItemById = async (itemId: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.ITEMS, itemId);
  await deleteDoc(docRef);
};

// Toggle item active status
export const toggleItemStatus = async (itemId: string, isActive: boolean): Promise<void> => {
  await updateItem(itemId, { isActive });
};

// Update fake participant count
export const updateFakeParticipantCount = async (itemId: string, count: number): Promise<void> => {
  await updateItem(itemId, { fakeParticipantCount: count });
};

// Get participant count for an item (real + fake)
export const getParticipantCount = async (itemId: string): Promise<number> => {
  const item = await getItemById(itemId);
  if (!item) return 0;
  
  // Get real participations count
  const participationsRef = collection(db, COLLECTIONS.PARTICIPATIONS);
  const q = query(
    participationsRef, 
    where('itemId', '==', itemId),
    where('status', '==', 'approved')
  );
  const querySnapshot = await getDocs(q);
  const realCount = querySnapshot.size;
  
  // Add fake count
  return realCount + (item.fakeParticipantCount || 0);
};
