// Firebase Services - Complete CRUD Operations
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
  orderBy,
  setDoc,
  increment,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, auth, storage } from '../config';
import { LuckyDrawItem, User, Participation, PaymentMethod, FakeUser, FakeReview, FakeWinner, LiveDrawConfig } from '../../types';

// Type helper for user creation

// ============== ITEMS SERVICE ==============
export const itemsService = {
  // Get all items
  async getAll(): Promise<LuckyDrawItem[]> {
    const snapshot = await getDocs(collection(db, 'items'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as LuckyDrawItem[];
  },

  // Get active items only
  async getActive(): Promise<LuckyDrawItem[]> {
    const q = query(collection(db, 'items'), where('isActive', '==', true));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as LuckyDrawItem[];
  },

  // Get single item
  async getById(id: string): Promise<LuckyDrawItem | null> {
    const docRef = doc(db, 'items', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as LuckyDrawItem;
    }
    return null;
  },

  // Create item
  async create(item: Omit<LuckyDrawItem, 'id'>): Promise<string> {
    // Generate unique scheme ID
    const snapshot = await getDocs(collection(db, 'items'));
    const schemeNumber = snapshot.size + 1;
    const schemeId = `LB-${schemeNumber.toString().padStart(4, '0')}`;
    
    const docRef = await addDoc(collection(db, 'items'), {
      ...item,
      schemeId,
      participants: 0,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  },

  // Update item
  async update(id: string, data: Partial<LuckyDrawItem>): Promise<void> {
    const docRef = doc(db, 'items', id);
    await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
  },

  // Delete item
  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'items', id));
  },

  // Increment participant count
  async incrementParticipants(id: string): Promise<void> {
    const docRef = doc(db, 'items', id);
    await updateDoc(docRef, { participants: increment(1) });
  }
};

// ============== USERS SERVICE ==============
export const usersService = {
  // Get all users
  async getAll(): Promise<User[]> {
    const snapshot = await getDocs(collection(db, 'users'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as User[];
  },

  // Get user by ID
  async getById(id: string): Promise<User | null> {
    const docRef = doc(db, 'users', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as User;
    }
    return null;
  },

  // Get user by email
  async getByEmail(email: string): Promise<User | null> {
    const q = query(collection(db, 'users'), where('email', '==', email));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      return { id: doc.id, ...doc.data() } as User;
    }
    return null;
  },

  // Create user profile (after Firebase Auth signup)
  async create(user: Omit<User, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'users'), {
      ...user,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  },

  // Create user with specific ID (matching auth UID)
  async createWithId(id: string, user: Omit<User, 'id'>): Promise<void> {
    await setDoc(doc(db, 'users', id), {
      ...user,
      createdAt: serverTimestamp()
    });
  },

  // Update user
  async update(id: string, data: Partial<User>): Promise<void> {
    const docRef = doc(db, 'users', id);
    await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
  },

  // Delete user
  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'users', id));
  }
};

// ============== AUTH SERVICE ==============
export const authService = {
  // Register new user
  async register(email: string, password: string, userData: { name: string; phone: string; city: string }): Promise<User> {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;
    
    const user: Omit<User, 'id'> = {
      name: userData.name,
      email: email,
      phone: userData.phone,
      city: userData.city,
      isAdmin: false
    };
    
    await usersService.createWithId(firebaseUser.uid, user);
    
    return { id: firebaseUser.uid, ...user };
  },

  // Login
  async login(email: string, password: string): Promise<User | null> {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;
    
    // Get user profile from Firestore
    const userProfile = await usersService.getById(firebaseUser.uid);
    
    if (!userProfile) {
      // Check if admin login
      if (email === 'admin@luckbazar.pk') {
        const adminUser: Omit<User, 'id'> = {
          name: 'Admin',
          email: email,
          phone: '0300-0000000',
          city: 'Lahore',
          isAdmin: true
        };
        await usersService.createWithId(firebaseUser.uid, adminUser);
        return { id: firebaseUser.uid, ...adminUser };
      }
      return null;
    }
    
    return userProfile;
  },

  // Logout
  async logout(): Promise<void> {
    await signOut(auth);
  },

  // Get current user
  getCurrentUser(): FirebaseUser | null {
    return auth.currentUser;
  },

  // Listen to auth state changes
  onAuthStateChange(callback: (user: FirebaseUser | null) => void) {
    return onAuthStateChanged(auth, callback);
  }
};

// ============== PARTICIPATIONS SERVICE ==============
export const participationsService = {
  // Get all participations
  async getAll(): Promise<Participation[]> {
    const q = query(collection(db, 'participations'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Participation[];
  },

  // Get participations by user
  async getByUser(userId: string): Promise<Participation[]> {
    const q = query(
      collection(db, 'participations'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Participation[];
  },

  // Get participations by item
  async getByItem(itemId: string): Promise<Participation[]> {
    const q = query(
      collection(db, 'participations'),
      where('itemId', '==', itemId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Participation[];
  },

  // Get approved participations by item (for live draw)
  async getApprovedByItem(itemId: string): Promise<Participation[]> {
    const q = query(
      collection(db, 'participations'),
      where('itemId', '==', itemId),
      where('status', '==', 'approved')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Participation[];
  },

  // Create participation
  async create(participation: Omit<Participation, 'id' | 'createdAt'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'participations'), {
      ...participation,
      createdAt: Timestamp.now()
    });
    return docRef.id;
  },

  // Update participation status and generate token
  async approve(id: string): Promise<string> {
    const token = Math.floor(100000 + Math.random() * 900000).toString();
    const docRef = doc(db, 'participations', id);
    await updateDoc(docRef, {
      status: 'approved',
      token: token,
      approvedAt: serverTimestamp()
    });
    return token;
  },

  // Reject participation
  async reject(id: string): Promise<void> {
    const docRef = doc(db, 'participations', id);
    await updateDoc(docRef, {
      status: 'rejected',
      rejectedAt: serverTimestamp()
    });
  },

  // Delete participation
  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'participations', id));
  }
};

// ============== PAYMENT METHODS SERVICE ==============
export const paymentMethodsService = {
  // Get all payment methods
  async getAll(): Promise<PaymentMethod[]> {
    const snapshot = await getDocs(collection(db, 'paymentMethods'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PaymentMethod[];
  },

  // Get active payment methods
  async getActive(): Promise<PaymentMethod[]> {
    const q = query(collection(db, 'paymentMethods'), where('isActive', '==', true));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PaymentMethod[];
  },

  // Create payment method
  async create(method: Omit<PaymentMethod, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'paymentMethods'), {
      ...method,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  },

  // Update payment method
  async update(id: string, data: Partial<PaymentMethod>): Promise<void> {
    const docRef = doc(db, 'paymentMethods', id);
    await updateDoc(docRef, data);
  },

  // Delete payment method
  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'paymentMethods', id));
  }
};

// ============== FAKE USERS SERVICE ==============
export const fakeUsersService = {
  async getAll(): Promise<FakeUser[]> {
    const snapshot = await getDocs(collection(db, 'fakeUsers'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as FakeUser[];
  },

  async create(user: Omit<FakeUser, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'fakeUsers'), user);
    return docRef.id;
  },

  async update(id: string, data: Partial<FakeUser>): Promise<void> {
    await updateDoc(doc(db, 'fakeUsers', id), data);
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'fakeUsers', id));
  }
};

// ============== FAKE REVIEWS SERVICE ==============
export const fakeReviewsService = {
  async getAll(): Promise<FakeReview[]> {
    const snapshot = await getDocs(collection(db, 'fakeReviews'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as FakeReview[];
  },

  async create(review: Omit<FakeReview, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'fakeReviews'), review);
    return docRef.id;
  },

  async update(id: string, data: Partial<FakeReview>): Promise<void> {
    await updateDoc(doc(db, 'fakeReviews', id), data);
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'fakeReviews', id));
  }
};

// ============== FAKE WINNERS SERVICE ==============
export const fakeWinnersService = {
  async getAll(): Promise<FakeWinner[]> {
    const q = query(collection(db, 'fakeWinners'), orderBy('date', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as FakeWinner[];
  },

  async create(winner: Omit<FakeWinner, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'fakeWinners'), winner);
    return docRef.id;
  },

  async update(id: string, data: Partial<FakeWinner>): Promise<void> {
    await updateDoc(doc(db, 'fakeWinners', id), data);
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'fakeWinners', id));
  }
};

// ============== LIVE DRAW SERVICE ==============
export const liveDrawService = {
  // Get current live draw config
  async getConfig(): Promise<LiveDrawConfig | null> {
    const snapshot = await getDocs(collection(db, 'liveDrawConfig'));
    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      return { id: doc.id, ...doc.data() } as unknown as LiveDrawConfig;
    }
    return null;
  },

  // Set/Update live draw config
  async setConfig(config: LiveDrawConfig): Promise<void> {
    const snapshot = await getDocs(collection(db, 'liveDrawConfig'));
    
    if (snapshot.empty) {
      // Create new config
      await addDoc(collection(db, 'liveDrawConfig'), {
        ...config,
        updatedAt: serverTimestamp()
      });
    } else {
      // Update existing config
      const docRef = doc(db, 'liveDrawConfig', snapshot.docs[0].id);
      await updateDoc(docRef, {
        ...config,
        updatedAt: serverTimestamp()
      });
    }
  },

  // Clear live draw config
  async clearConfig(): Promise<void> {
    const snapshot = await getDocs(collection(db, 'liveDrawConfig'));
    for (const docSnap of snapshot.docs) {
      await deleteDoc(doc(db, 'liveDrawConfig', docSnap.id));
    }
  },

  // Update viewer count
  async updateViewerCount(change: number): Promise<number> {
    const snapshot = await getDocs(collection(db, 'liveDrawConfig'));
    if (!snapshot.empty) {
      const docRef = doc(db, 'liveDrawConfig', snapshot.docs[0].id);
      await updateDoc(docRef, { viewerCount: increment(change) });
      const newDoc = await getDoc(docRef);
      return (newDoc.data()?.viewerCount || 0) as number;
    }
    return 0;
  }
};

// ============== STORAGE SERVICE ==============
export const storageService = {
  // Upload payment screenshot
  async uploadPaymentScreenshot(file: File, participationId: string): Promise<string> {
    const storageRef = ref(storage, `payment-screenshots/${participationId}_${Date.now()}`);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  },

  // Upload item image
  async uploadItemImage(file: File, itemId: string): Promise<string> {
    const storageRef = ref(storage, `item-images/${itemId}_${Date.now()}`);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  },

  // Upload QR code image
  async uploadQRCode(file: File, methodId: string): Promise<string> {
    const storageRef = ref(storage, `qr-codes/${methodId}_${Date.now()}`);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  },

  // Upload winner image
  async uploadWinnerImage(file: File, winnerId: string): Promise<string> {
    const storageRef = ref(storage, `winner-images/${winnerId}_${Date.now()}`);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  }
};

// ============== SEED DATABASE ==============
export const seedDatabase = async () => {
  // Check if already seeded
  const itemsSnapshot = await getDocs(collection(db, 'items'));
  if (!itemsSnapshot.empty) {
    console.log('Database already seeded');
    return;
  }

  console.log('Seeding database...');

  // Seed payment methods
  const paymentMethods = [
    {
      name: 'JazzCash',
      accountNumber: '0300-1234567',
      accountTitle: 'Luck Bazar Pakistan',
      instructions: 'Send payment to the above JazzCash number and upload screenshot',
      isActive: true,
      tillId: '12345678',
      qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=jazzcash:03001234567'
    },
    {
      name: 'EasyPaisa',
      accountNumber: '0300-7654321',
      accountTitle: 'Luck Bazar Pakistan',
      instructions: 'Send payment to the above EasyPaisa number and upload screenshot',
      isActive: true,
      tillId: '87654321',
      qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=easypaisa:03007654321'
    },
    {
      name: 'Bank Transfer',
      accountNumber: 'PK36MEZN0099340102345678',
      accountTitle: 'Luck Bazar Pakistan',
      instructions: 'Transfer to Meezan Bank account and upload receipt screenshot',
      isActive: true
    }
  ];

  for (const method of paymentMethods) {
    await addDoc(collection(db, 'paymentMethods'), method);
  }

  // Seed sample items
  const items = [
    {
      schemeId: 'LB-0001',
      name: 'iPhone 15 Pro Max',
      description: 'Brand new Apple iPhone 15 Pro Max 256GB with warranty. Features include Dynamic Island, A17 Pro chip, and 48MP camera system.',
      images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400'],
      price: 450000,
      fee: 500,
      participants: 245,
      fakeParticipants: 200,
      drawDate: '2024-02-15',
      isActive: true
    },
    {
      schemeId: 'LB-0002',
      name: 'Honda CD 70',
      description: 'Brand new Honda CD 70 motorcycle with registration. Most fuel-efficient and reliable bike in Pakistan.',
      images: ['https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=400'],
      price: 150000,
      fee: 200,
      participants: 523,
      fakeParticipants: 400,
      drawDate: '2024-02-20',
      isActive: true
    },
    {
      schemeId: 'LB-0003',
      name: 'Samsung 55" Smart TV',
      description: 'Samsung 55 inch 4K UHD Smart TV with Crystal Display and built-in streaming apps.',
      images: ['https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400'],
      price: 120000,
      fee: 150,
      participants: 412,
      fakeParticipants: 350,
      drawDate: '2024-02-25',
      isActive: true
    }
  ];

  for (const item of items) {
    await addDoc(collection(db, 'items'), item);
  }

  // Seed fake users
  const fakeUsers = [
    { name: 'Ahmed Khan', phone: '0301-1111111', city: 'Lahore' },
    { name: 'Fatima Ali', phone: '0302-2222222', city: 'Karachi' },
    { name: 'Muhammad Usman', phone: '0303-3333333', city: 'Islamabad' },
    { name: 'Ayesha Malik', phone: '0304-4444444', city: 'Faisalabad' },
    { name: 'Hassan Raza', phone: '0305-5555555', city: 'Multan' }
  ];

  for (const user of fakeUsers) {
    await addDoc(collection(db, 'fakeUsers'), user);
  }

  // Seed fake reviews
  const fakeReviews = [
    {
      userName: 'Muhammad Ali',
      city: 'Lahore',
      rating: 5,
      comment: 'Won an iPhone! Best platform in Pakistan. Very trustworthy! 🎉',
      prizeWon: 'iPhone 14 Pro'
    },
    {
      userName: 'Sara Ahmed',
      city: 'Karachi',
      rating: 5,
      comment: 'Received my bike within 3 days of winning. Amazing service!',
      prizeWon: 'Honda 125'
    },
    {
      userName: 'Imran Shah',
      city: 'Islamabad',
      rating: 5,
      comment: 'Transparent draws and quick prize delivery. Highly recommended!',
      prizeWon: 'Samsung TV'
    }
  ];

  for (const review of fakeReviews) {
    await addDoc(collection(db, 'fakeReviews'), review);
  }

  // Seed fake winners
  const fakeWinners = [
    {
      name: 'Abdul Rehman',
      city: 'Rawalpindi',
      prize: 'Toyota Corolla 2024',
      token: '584721',
      date: '2024-01-15',
      image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=400'
    },
    {
      name: 'Zainab Fatima',
      city: 'Lahore',
      prize: 'iPhone 15 Pro Max',
      token: '392847',
      date: '2024-01-10',
      image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400'
    }
  ];

  for (const winner of fakeWinners) {
    await addDoc(collection(db, 'fakeWinners'), winner);
  }

  // Create admin user in Firestore (you still need to create in Firebase Auth)
  await setDoc(doc(db, 'users', 'admin'), {
    name: 'Admin',
    email: 'admin@luckbazar.pk',
    phone: '0300-0000000',
    city: 'Lahore',
    isAdmin: true,
    createdAt: serverTimestamp()
  });

  console.log('Database seeded successfully!');
};
