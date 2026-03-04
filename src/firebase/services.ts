import { 
  collection, 
  doc, 
  getDocs, 
  getDoc,
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  onSnapshot,
  setDoc
} from 'firebase/firestore';
import { db } from './config';
import { 
  LuckyDrawItem, 
  PaymentMethod, 
  Participation, 
  FakeUser, 
  FakeReview, 
  FakeWinner,
  LiveDrawConfig
} from '../types';

// Collection names
const COLLECTIONS = {
  USERS: 'users',
  ITEMS: 'items',
  PAYMENT_METHODS: 'paymentMethods',
  PARTICIPATIONS: 'participations',
  FAKE_USERS: 'fakeUsers',
  FAKE_REVIEWS: 'fakeReviews',
  FAKE_WINNERS: 'fakeWinners',
  DRAW_RESULTS: 'drawResults',
  SETTINGS: 'settings',
  LIVE_DRAW: 'liveDraw'
};

// Generate unique ID
export const generateId = (): string => {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
};

// Generate 6-digit token
export const generateToken = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// ============ ITEMS ============
export const itemsCollection = collection(db, COLLECTIONS.ITEMS);

export const subscribeToItems = (callback: (items: LuckyDrawItem[]) => void) => {
  return onSnapshot(itemsCollection, (snapshot) => {
    const items = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as LuckyDrawItem[];
    callback(items);
  });
};

export const addItemToDb = async (item: Omit<LuckyDrawItem, 'id'>): Promise<string> => {
  const docRef = await addDoc(itemsCollection, {
    ...item,
    createdAt: new Date().toISOString()
  });
  return docRef.id;
};

export const updateItemInDb = async (id: string, updates: Partial<LuckyDrawItem>): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.ITEMS, id);
  await updateDoc(docRef, updates);
};

export const deleteItemFromDb = async (id: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.ITEMS, id);
  await deleteDoc(docRef);
};

// ============ PAYMENT METHODS ============
export const paymentMethodsCollection = collection(db, COLLECTIONS.PAYMENT_METHODS);

export const subscribeToPaymentMethods = (callback: (methods: PaymentMethod[]) => void) => {
  return onSnapshot(paymentMethodsCollection, (snapshot) => {
    const methods = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as PaymentMethod[];
    callback(methods);
  });
};

export const addPaymentMethodToDb = async (method: Omit<PaymentMethod, 'id'>): Promise<string> => {
  const docRef = await addDoc(paymentMethodsCollection, method);
  return docRef.id;
};

export const updatePaymentMethodInDb = async (id: string, updates: Partial<PaymentMethod>): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.PAYMENT_METHODS, id);
  await updateDoc(docRef, updates);
};

export const deletePaymentMethodFromDb = async (id: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.PAYMENT_METHODS, id);
  await deleteDoc(docRef);
};

// ============ PARTICIPATIONS ============
export const participationsCollection = collection(db, COLLECTIONS.PARTICIPATIONS);

export const subscribeToParticipations = (callback: (participations: Participation[]) => void) => {
  return onSnapshot(participationsCollection, (snapshot) => {
    const participations = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Participation[];
    callback(participations);
  });
};

export const addParticipationToDb = async (participation: Omit<Participation, 'id' | 'createdAt' | 'status'>): Promise<string> => {
  const docRef = await addDoc(participationsCollection, {
    ...participation,
    status: 'pending',
    createdAt: new Date().toISOString()
  });
  return docRef.id;
};

export const approveParticipationInDb = async (id: string): Promise<string> => {
  const token = generateToken();
  const docRef = doc(db, COLLECTIONS.PARTICIPATIONS, id);
  await updateDoc(docRef, {
    status: 'approved',
    token,
    reviewedAt: new Date().toISOString()
  });
  return token;
};

export const rejectParticipationInDb = async (id: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.PARTICIPATIONS, id);
  await updateDoc(docRef, {
    status: 'rejected',
    reviewedAt: new Date().toISOString()
  });
};

// ============ FAKE USERS ============
export const fakeUsersCollection = collection(db, COLLECTIONS.FAKE_USERS);

export const subscribeToFakeUsers = (callback: (users: FakeUser[]) => void) => {
  return onSnapshot(fakeUsersCollection, (snapshot) => {
    const users = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as FakeUser[];
    callback(users);
  });
};

export const addFakeUserToDb = async (user: Omit<FakeUser, 'id' | 'createdAt'>): Promise<string> => {
  const docRef = await addDoc(fakeUsersCollection, {
    ...user,
    createdAt: new Date().toISOString()
  });
  return docRef.id;
};

export const updateFakeUserInDb = async (id: string, updates: Partial<FakeUser>): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FAKE_USERS, id);
  await updateDoc(docRef, updates);
};

export const deleteFakeUserFromDb = async (id: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FAKE_USERS, id);
  await deleteDoc(docRef);
};

// ============ FAKE REVIEWS ============
export const fakeReviewsCollection = collection(db, COLLECTIONS.FAKE_REVIEWS);

export const subscribeToFakeReviews = (callback: (reviews: FakeReview[]) => void) => {
  return onSnapshot(fakeReviewsCollection, (snapshot) => {
    const reviews = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as FakeReview[];
    callback(reviews);
  });
};

export const addFakeReviewToDb = async (review: Omit<FakeReview, 'id' | 'createdAt'>): Promise<string> => {
  const docRef = await addDoc(fakeReviewsCollection, {
    ...review,
    createdAt: new Date().toISOString()
  });
  return docRef.id;
};

export const updateFakeReviewInDb = async (id: string, updates: Partial<FakeReview>): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FAKE_REVIEWS, id);
  await updateDoc(docRef, updates);
};

export const deleteFakeReviewFromDb = async (id: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FAKE_REVIEWS, id);
  await deleteDoc(docRef);
};

// ============ FAKE WINNERS ============
export const fakeWinnersCollection = collection(db, COLLECTIONS.FAKE_WINNERS);

export const subscribeToFakeWinners = (callback: (winners: FakeWinner[]) => void) => {
  return onSnapshot(fakeWinnersCollection, (snapshot) => {
    const winners = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as FakeWinner[];
    callback(winners);
  });
};

export const addFakeWinnerToDb = async (winner: Omit<FakeWinner, 'id'>): Promise<string> => {
  const docRef = await addDoc(fakeWinnersCollection, winner);
  return docRef.id;
};

export const updateFakeWinnerInDb = async (id: string, updates: Partial<FakeWinner>): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FAKE_WINNERS, id);
  await updateDoc(docRef, updates);
};

export const deleteFakeWinnerFromDb = async (id: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.FAKE_WINNERS, id);
  await deleteDoc(docRef);
};

// ============ DRAW RESULTS ============
export const drawResultsCollection = collection(db, COLLECTIONS.DRAW_RESULTS);

export const subscribeToDrawResults = (callback: (results: any[]) => void) => {
  return onSnapshot(drawResultsCollection, (snapshot) => {
    const results = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(results);
  });
};

export const addDrawResultToDb = async (result: any): Promise<string> => {
  const docRef = await addDoc(drawResultsCollection, {
    ...result,
    drawnAt: new Date().toISOString()
  });
  return docRef.id;
};

// ============ LIVE DRAW CONFIG ============
const liveDrawDocRef = doc(db, COLLECTIONS.SETTINGS, 'liveDraw');

export const subscribeToLiveDrawConfig = (callback: (config: LiveDrawConfig | null) => void) => {
  return onSnapshot(liveDrawDocRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.data() as LiveDrawConfig);
    } else {
      callback(null);
    }
  });
};

export const setLiveDrawConfigInDb = async (config: LiveDrawConfig | null): Promise<void> => {
  if (config === null) {
    await setDoc(liveDrawDocRef, { isLive: false });
  } else {
    await setDoc(liveDrawDocRef, config);
  }
};

export const updateLiveDrawConfigInDb = async (updates: Partial<LiveDrawConfig>): Promise<void> => {
  await updateDoc(liveDrawDocRef, updates);
};

// ============ SETTINGS (Scheme Counter) ============
const settingsDocRef = doc(db, COLLECTIONS.SETTINGS, 'appSettings');

export const getSchemeCounter = async (): Promise<number> => {
  const docSnap = await getDoc(settingsDocRef);
  if (docSnap.exists()) {
    return docSnap.data().schemeCounter || 1;
  }
  return 1;
};

export const incrementSchemeCounter = async (): Promise<number> => {
  const current = await getSchemeCounter();
  const next = current + 1;
  await setDoc(settingsDocRef, { schemeCounter: next }, { merge: true });
  return next;
};

// ============ USERS ============
export const usersCollection = collection(db, COLLECTIONS.USERS);

export const getUserByEmail = async (email: string): Promise<any | null> => {
  const q = query(usersCollection, where('email', '==', email));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
};

export const createUserInDb = async (userData: any): Promise<string> => {
  const docRef = await addDoc(usersCollection, {
    ...userData,
    createdAt: new Date().toISOString()
  });
  return docRef.id;
};

export const subscribeToUsers = (callback: (users: any[]) => void) => {
  return onSnapshot(usersCollection, (snapshot) => {
    const users = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(users);
  });
};
