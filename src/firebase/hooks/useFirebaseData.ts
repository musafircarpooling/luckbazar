// Custom hooks for Firebase real-time data
import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { db } from '../config';
import { LuckyDrawItem, User, Participation, PaymentMethod, FakeUser, FakeReview, FakeWinner, LiveDrawConfig } from '../../types';

// Generic hook for real-time collection listening
function useCollection<T>(
  collectionName: string,
  queryConstraints?: any[]
): { data: T[]; loading: boolean; error: string | null } {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const collRef = collection(db, collectionName);
    const q = queryConstraints 
      ? query(collRef, ...queryConstraints)
      : collRef;

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as T[];
        setData(items);
        setLoading(false);
      },
      (err) => {
        console.error(`Error fetching ${collectionName}:`, err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [collectionName, JSON.stringify(queryConstraints)]);

  return { data, loading, error };
}

// Hook for items
export function useItems() {
  return useCollection<LuckyDrawItem>('items');
}

// Hook for active items only
export function useActiveItems() {
  return useCollection<LuckyDrawItem>('items', [where('isActive', '==', true)]);
}

// Hook for users
export function useUsers() {
  return useCollection<User>('users');
}

// Hook for participations
export function useParticipations() {
  return useCollection<Participation>('participations', [orderBy('createdAt', 'desc')]);
}

// Hook for user's participations
export function useUserParticipations(userId: string) {
  return useCollection<Participation>('participations', [
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  ]);
}

// Hook for item's participations
export function useItemParticipations(itemId: string) {
  return useCollection<Participation>('participations', [
    where('itemId', '==', itemId),
    where('status', '==', 'approved')
  ]);
}

// Hook for payment methods
export function usePaymentMethods() {
  return useCollection<PaymentMethod>('paymentMethods');
}

// Hook for active payment methods only
export function useActivePaymentMethods() {
  return useCollection<PaymentMethod>('paymentMethods', [where('isActive', '==', true)]);
}

// Hook for fake users
export function useFakeUsers() {
  return useCollection<FakeUser>('fakeUsers');
}

// Hook for fake reviews
export function useFakeReviews() {
  return useCollection<FakeReview>('fakeReviews');
}

// Hook for fake winners
export function useFakeWinners() {
  return useCollection<FakeWinner>('fakeWinners', [orderBy('date', 'desc')]);
}

// Hook for live draw config (single document)
export function useLiveDrawConfig() {
  const [config, setConfig] = useState<LiveDrawConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'liveDrawConfig'),
      (snapshot) => {
        if (!snapshot.empty) {
          const doc = snapshot.docs[0];
          setConfig({ id: doc.id, ...doc.data() } as unknown as LiveDrawConfig);
        } else {
          setConfig(null);
        }
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching live draw config:', err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return { config, loading };
}
