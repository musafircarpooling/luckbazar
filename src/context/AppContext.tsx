import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, LuckyDrawItem, PaymentMethod, Participation, DrawResult, FakeUser, FakeReview, FakeWinner, LiveDrawConfig, FakeParticipant, LiveJoinEntry, AppSettings } from '../types';
import {
  // Items
  subscribeToItems,
  addItemToDb,
  updateItemInDb,
  deleteItemFromDb,
  // Payment Methods
  subscribeToPaymentMethods,
  addPaymentMethodToDb,
  updatePaymentMethodInDb,
  deletePaymentMethodFromDb,
  // Participations
  subscribeToParticipations,
  addParticipationToDb,
  approveParticipationInDb,
  rejectParticipationInDb,
  // Fake Users
  subscribeToFakeUsers,
  addFakeUserToDb,
  updateFakeUserInDb,
  deleteFakeUserFromDb,
  // Fake Reviews
  subscribeToFakeReviews,
  addFakeReviewToDb,
  updateFakeReviewInDb,
  deleteFakeReviewFromDb,
  // Fake Winners
  subscribeToFakeWinners,
  addFakeWinnerToDb,
  updateFakeWinnerInDb,
  deleteFakeWinnerFromDb,
  // Draw Results
  subscribeToDrawResults,
  addDrawResultToDb,
  // Live Draw
  subscribeToLiveDrawConfig,
  setLiveDrawConfigInDb,
  updateLiveDrawConfigInDb,
  // Settings
  getSchemeCounter,
  incrementSchemeCounter,
  // Users
  getUserByEmail,
  createUserInDb,
  generateId,
  generateToken
} from '../firebase/services';
import { subscribeToAppSettings, updateAppSettings as updateAppSettingsInDb, defaultAppSettings } from '../firebase/services/settingsService';

interface AppContextType {
  // Auth
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, phone: string, password: string) => Promise<boolean>;
  logout: () => void;
  
  // Loading state
  loading: boolean;
  
  // Items
  items: LuckyDrawItem[];
  addItem: (item: Omit<LuckyDrawItem, 'id' | 'createdAt' | 'schemeId'>) => Promise<void>;
  updateItem: (id: string, item: Partial<LuckyDrawItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  getItem: (id: string) => LuckyDrawItem | undefined;
  getNextSchemeId: () => Promise<string>;
  
  // Payment Methods
  paymentMethods: PaymentMethod[];
  addPaymentMethod: (method: Omit<PaymentMethod, 'id'>) => Promise<void>;
  updatePaymentMethod: (id: string, method: Partial<PaymentMethod>) => Promise<void>;
  deletePaymentMethod: (id: string) => Promise<void>;
  
  // Participations
  participations: Participation[];
  addParticipation: (participation: Omit<Participation, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  addFakeParticipation: (participation: { userId: string; userName: string; userPhone: string; itemId: string; itemName: string; token: string; }) => Promise<void>;
  approveParticipation: (id: string) => Promise<string>;
  rejectParticipation: (id: string) => Promise<void>;
  getUserParticipations: (userId: string) => Participation[];
  getItemParticipations: (itemId: string) => Participation[];
  getApprovedParticipations: (itemId: string) => Participation[];
  getParticipantCount: (itemId: string) => number;
  getTotalParticipantCount: (itemId: string) => number;
  
  // Draw Results
  drawResults: DrawResult[];
  conductDraw: (itemId: string, preSelectedToken?: string) => Promise<DrawResult | null>;
  addFakeDrawResult: (result: Omit<DrawResult, 'id'>) => Promise<void>;
  
  // Fake Users
  fakeUsers: FakeUser[];
  addFakeUser: (user: Omit<FakeUser, 'id' | 'createdAt'>) => Promise<void>;
  updateFakeUser: (id: string, user: Partial<FakeUser>) => Promise<void>;
  deleteFakeUser: (id: string) => Promise<void>;
  
  // Fake Reviews
  fakeReviews: FakeReview[];
  addFakeReview: (review: Omit<FakeReview, 'id' | 'createdAt'>) => Promise<void>;
  updateFakeReview: (id: string, review: Partial<FakeReview>) => Promise<void>;
  deleteFakeReview: (id: string) => Promise<void>;
  
  // Fake Winners
  fakeWinners: FakeWinner[];
  addFakeWinner: (winner: Omit<FakeWinner, 'id'>) => Promise<void>;
  updateFakeWinner: (id: string, winner: Partial<FakeWinner>) => Promise<void>;
  deleteFakeWinner: (id: string) => Promise<void>;
  
  // Live Draw Config
  liveDrawConfig: LiveDrawConfig | null;
  setLiveDrawConfig: (config: LiveDrawConfig | null | ((prev: LiveDrawConfig | null) => LiveDrawConfig | null)) => void;
  updateViewerCount: (delta: number) => void;
  generateFakeParticipants: (count: number) => FakeParticipant[];
  
  // Live Join Entries (for fake schemes live feed)
  liveJoinEntries: LiveJoinEntry[];
  addLiveJoinEntry: (entry: LiveJoinEntry) => void;
  generateAutoFakeUsers: (itemId: string, count: number) => Promise<void>;
  
  // App Settings
  appSettings: AppSettings;
  updateAppSettings: (settings: Partial<AppSettings>) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Random names for fake participants
const randomNames = [
  'Muhammad Ali', 'Ahmed Khan', 'Fatima Bibi', 'Ayesha Malik', 'Usman Sheikh',
  'Zainab Ahmed', 'Hassan Raza', 'Sana Tariq', 'Bilal Hussain', 'Maryam Nawaz',
  'Imran Akhtar', 'Nadia Jameel', 'Kamran Akmal', 'Saima Noor', 'Faisal Mahmood',
  'Rabia Butt', 'Asad Umar', 'Hina Dilpazeer', 'Shoaib Malik', 'Saba Qamar'
];

const pakistaniCities = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad',
  'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala'
];

const getRandomName = () => randomNames[Math.floor(Math.random() * randomNames.length)];
const getRandomCity = () => pakistaniCities[Math.floor(Math.random() * pakistaniCities.length)];

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<LuckyDrawItem[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [participations, setParticipations] = useState<Participation[]>([]);
  const [drawResults, setDrawResults] = useState<DrawResult[]>([]);
  const [fakeUsers, setFakeUsers] = useState<FakeUser[]>([]);
  const [fakeReviews, setFakeReviews] = useState<FakeReview[]>([]);
  const [fakeWinners, setFakeWinners] = useState<FakeWinner[]>([]);
  const [liveDrawConfig, setLiveDrawConfigState] = useState<LiveDrawConfig | null>(null);
  const [liveJoinEntries, setLiveJoinEntries] = useState<LiveJoinEntry[]>([]);
  const [appSettings, setAppSettings] = useState<AppSettings>(defaultAppSettings);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('luckbazar_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Subscribe to Firebase collections
  useEffect(() => {
    const unsubscribers: (() => void)[] = [];

    // Subscribe to items
    unsubscribers.push(subscribeToItems((data) => {
      setItems(data);
    }));

    // Subscribe to payment methods
    unsubscribers.push(subscribeToPaymentMethods((data) => {
      setPaymentMethods(data);
    }));

    // Subscribe to participations
    unsubscribers.push(subscribeToParticipations((data) => {
      setParticipations(data);
    }));

    // Subscribe to draw results
    unsubscribers.push(subscribeToDrawResults((data) => {
      setDrawResults(data as DrawResult[]);
    }));

    // Subscribe to fake users
    unsubscribers.push(subscribeToFakeUsers((data) => {
      setFakeUsers(data);
    }));

    // Subscribe to fake reviews
    unsubscribers.push(subscribeToFakeReviews((data) => {
      setFakeReviews(data);
    }));

    // Subscribe to fake winners
    unsubscribers.push(subscribeToFakeWinners((data) => {
      setFakeWinners(data);
    }));

    // Subscribe to live draw config
    unsubscribers.push(subscribeToLiveDrawConfig((data) => {
      // Always update from Firebase to sync between admin and users
      // Preserve local animation state while updating other fields
      setLiveDrawConfigState(prev => {
        // If we're not in a live draw, just use Firebase data
        if (!data || !data.isLive) {
          return data;
        }
        
        // If this is the first load or we don't have previous state, use Firebase data
        if (!prev) {
          return data;
        }
        
        // Merge Firebase data with preserved local state
        // This prevents viewer count updates from disrupting animation
        return {
          ...data,
          // Keep all Firebase data, it will sync properly
        };
      });
    }));

    // Subscribe to app settings
    unsubscribers.push(subscribeToAppSettings((data) => {
      setAppSettings(data);
    }));

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, []);

  // Auth functions
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Check for admin login first
      if (email === 'pp@gmail.com' && password === 'ppllmm') {
        const adminUser: User = {
          id: 'admin-1',
          name: 'Admin',
          email: 'pp@gmail.com',
          phone: '0300-0000000',
          isAdmin: true,
          createdAt: new Date().toISOString()
        };
        setUser(adminUser);
        localStorage.setItem('luckbazar_user', JSON.stringify(adminUser));
        return true;
      }
      
      const foundUser = await getUserByEmail(email);
      if (foundUser && foundUser.password === password) {
        const userData: User = {
          id: foundUser.id,
          name: foundUser.name,
          email: foundUser.email,
          phone: foundUser.phone,
          isAdmin: foundUser.isAdmin || false,
          createdAt: foundUser.createdAt
        };
        setUser(userData);
        localStorage.setItem('luckbazar_user', JSON.stringify(userData));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const register = async (name: string, email: string, phone: string, password: string): Promise<boolean> => {
    try {
      const existingUser = await getUserByEmail(email);
      if (existingUser) return false;

      const userId = await createUserInDb({
        name,
        email,
        phone,
        password,
        isAdmin: false
      });

      const newUser: User = {
        id: userId,
        name,
        email,
        phone,
        isAdmin: false,
        createdAt: new Date().toISOString()
      };

      setUser(newUser);
      localStorage.setItem('luckbazar_user', JSON.stringify(newUser));
      return true;
    } catch (error) {
      console.error('Register error:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('luckbazar_user');
  };

  // Get next scheme ID
  const getNextSchemeId = async (): Promise<string> => {
    const counter = await getSchemeCounter();
    return `LB-${String(counter).padStart(4, '0')}`;
  };

  // Item functions
  const addItem = async (item: Omit<LuckyDrawItem, 'id' | 'createdAt' | 'schemeId'>) => {
    const counter = await getSchemeCounter();
    const schemeId = `LB-${String(counter).padStart(4, '0')}`;
    await addItemToDb({ ...item, schemeId, createdAt: new Date().toISOString() });
    await incrementSchemeCounter();
  };

  const updateItem = async (id: string, updates: Partial<LuckyDrawItem>) => {
    await updateItemInDb(id, updates);
  };

  const deleteItem = async (id: string) => {
    await deleteItemFromDb(id);
  };

  const getItem = (id: string) => items.find(item => item.id === id);

  // Payment Method functions
  const addPaymentMethod = async (method: Omit<PaymentMethod, 'id'>) => {
    await addPaymentMethodToDb(method);
  };

  const updatePaymentMethod = async (id: string, updates: Partial<PaymentMethod>) => {
    await updatePaymentMethodInDb(id, updates);
  };

  const deletePaymentMethod = async (id: string) => {
    await deletePaymentMethodFromDb(id);
  };

  // Participation functions
  const addParticipation = async (participation: Omit<Participation, 'id' | 'createdAt' | 'status'>) => {
    await addParticipationToDb(participation);
  };

  // Add fake participation with pre-approved status and token
  const addFakeParticipation = async (participation: {
    userId: string;
    userName: string;
    userPhone: string;
    itemId: string;
    itemName: string;
    token: string;
  }) => {
    const fakeParticipation: Participation = {
      id: generateId(),
      ...participation,
      paymentMethodId: 'fake-payment',
      paymentScreenshot: '',
      status: 'approved',
      createdAt: new Date().toISOString(),
      isFakeParticipant: true
    };
    // Directly add to Firebase with full data
    const { collection, addDoc } = await import('firebase/firestore');
    const { db } = await import('../firebase/config');
    await addDoc(collection(db, 'participations'), fakeParticipation);
  };

  const approveParticipation = async (id: string): Promise<string> => {
    return await approveParticipationInDb(id);
  };

  const rejectParticipation = async (id: string) => {
    await rejectParticipationInDb(id);
  };

  const getUserParticipations = (userId: string) => 
    participations.filter(p => p.userId === userId);

  const getItemParticipations = (itemId: string) => 
    participations.filter(p => p.itemId === itemId);

  const getApprovedParticipations = (itemId: string) => 
    participations.filter(p => p.itemId === itemId && p.status === 'approved');

  const getParticipantCount = (itemId: string) => 
    participations.filter(p => p.itemId === itemId && p.status === 'approved').length;

  const getTotalParticipantCount = (itemId: string) => {
    const realCount = participations.filter(p => p.itemId === itemId && p.status === 'approved').length;
    const item = getItem(itemId);
    const fakeCount = item?.fakeParticipantCount || 0;
    return realCount + fakeCount;
  };

  // Draw functions
  const conductDraw = async (itemId: string, preSelectedToken?: string): Promise<DrawResult | null> => {
    const approved = getApprovedParticipations(itemId);
    const item = getItem(itemId);
    
    if (approved.length === 0 && !preSelectedToken) return null;
    
    let winner: Participation | undefined;
    
    if (preSelectedToken) {
      winner = approved.find(p => p.token === preSelectedToken);
      if (!winner) {
        const fakeWinner = liveDrawConfig?.fakeParticipants?.find(fp => fp.token === preSelectedToken);
        if (fakeWinner) {
          const result: DrawResult = {
            id: generateId(),
            itemId,
            itemName: item?.name || '',
            winnerToken: fakeWinner.token,
            winnerName: fakeWinner.name,
            winnerCity: fakeWinner.city,
            isFake: true,
            drawnAt: new Date().toISOString()
          };
          await addDrawResultToDb(result);
          return result;
        }
        return null;
      }
    } else {
      winner = approved[Math.floor(Math.random() * approved.length)];
    }
    
    if (!winner) return null;
    
    const result: DrawResult = {
      id: generateId(),
      itemId,
      itemName: item?.name || '',
      winnerToken: winner.token || '',
      winnerName: winner.userName,
      drawnAt: new Date().toISOString()
    };
    
    await addDrawResultToDb(result);
    return result;
  };

  const addFakeDrawResult = async (result: Omit<DrawResult, 'id'>) => {
    await addDrawResultToDb({
      ...result,
      id: generateId(),
      isFake: true
    });
  };

  // Fake User functions
  const addFakeUser = async (fakeUser: Omit<FakeUser, 'id' | 'createdAt'>) => {
    await addFakeUserToDb(fakeUser);
  };

  const updateFakeUser = async (id: string, updates: Partial<FakeUser>) => {
    await updateFakeUserInDb(id, updates);
  };

  const deleteFakeUser = async (id: string) => {
    await deleteFakeUserFromDb(id);
  };

  // Fake Review functions
  const addFakeReview = async (review: Omit<FakeReview, 'id' | 'createdAt'>) => {
    await addFakeReviewToDb(review);
  };

  const updateFakeReview = async (id: string, updates: Partial<FakeReview>) => {
    await updateFakeReviewInDb(id, updates);
  };

  const deleteFakeReview = async (id: string) => {
    await deleteFakeReviewFromDb(id);
  };

  // Fake Winner functions
  const addFakeWinner = async (winner: Omit<FakeWinner, 'id'>) => {
    await addFakeWinnerToDb(winner);
  };

  const updateFakeWinner = async (id: string, updates: Partial<FakeWinner>) => {
    await updateFakeWinnerInDb(id, updates);
  };

  const deleteFakeWinner = async (id: string) => {
    await deleteFakeWinnerFromDb(id);
  };

  // Generate fake participants for live draw
  const generateFakeParticipants = (count: number): FakeParticipant[] => {
    const fakeParticipants: FakeParticipant[] = [];
    for (let i = 0; i < count; i++) {
      fakeParticipants.push({
        id: generateId(),
        name: getRandomName(),
        token: generateToken(),
        city: getRandomCity()
      });
    }
    return fakeParticipants;
  };

  // Update viewer count - uses partial update to avoid overwriting other fields
  const updateViewerCount = async (delta: number) => {
    if (liveDrawConfig && liveDrawConfig.isLive) {
      const newCount = Math.max(0, (liveDrawConfig.viewerCount || 0) + delta);
      // Only update viewerCount field, don't touch other fields
      try {
        await updateLiveDrawConfigInDb({ viewerCount: newCount });
      } catch (error) {
        console.error('Error updating viewer count:', error);
      }
    }
  };

  // Enhanced setLiveDrawConfig to support function updates
  // Updates local state immediately AND syncs to Firebase
  const setLiveDrawConfig = (config: LiveDrawConfig | null | ((prev: LiveDrawConfig | null) => LiveDrawConfig | null)) => {
    if (typeof config === 'function') {
      setLiveDrawConfigState(prev => {
        const newConfig = config(prev);
        // Also save to Firebase (but local state is updated first)
        setLiveDrawConfigInDb(newConfig);
        return newConfig;
      });
    } else {
      setLiveDrawConfigState(config);
      setLiveDrawConfigInDb(config);
    }
  };

  // Add a live join entry for display
  const addLiveJoinEntry = (entry: LiveJoinEntry) => {
    setLiveJoinEntries(prev => {
      const updated = [entry, ...prev].slice(0, 50); // Keep last 50 entries
      localStorage.setItem('luckbazar_livejoin', JSON.stringify(updated));
      return updated;
    });
  };

  // Load live join entries from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('luckbazar_livejoin');
    if (stored) {
      try {
        setLiveJoinEntries(JSON.parse(stored));
      } catch (e) {
        console.error('Error loading live join entries:', e);
      }
    }
  }, []);

  // Update app settings
  const updateAppSettingsFunc = async (settings: Partial<AppSettings>) => {
    await updateAppSettingsInDb(settings);
  };

  // Generate auto fake users for fake schemes
  const generateAutoFakeUsers = async (itemId: string, count: number) => {
    const item = getItem(itemId);
    if (!item) return;

    // Pakistani names database
    const firstNames = [
      'Muhammad', 'Ahmed', 'Ali', 'Hassan', 'Bilal', 'Hamza', 'Zain', 'Usama', 'Faisal', 'Kamran',
      'Asad', 'Waqar', 'Shahid', 'Imran', 'Kashif', 'Tariq', 'Naveed', 'Saad', 'Junaid', 'Rizwan',
      'Fatima', 'Ayesha', 'Zainab', 'Maryam', 'Sana', 'Hira', 'Amna', 'Rabia', 'Nadia', 'Saima',
      'Asma', 'Kiran', 'Farah', 'Bushra', 'Sadia', 'Uzma', 'Iqra', 'Sidra', 'Arooj', 'Mahnoor'
    ];
    
    const lastNames = [
      'Khan', 'Ahmed', 'Ali', 'Malik', 'Sheikh', 'Qureshi', 'Chaudhry', 'Butt', 'Rana', 'Siddiqui',
      'Hashmi', 'Akhtar', 'Hussain', 'Raza', 'Abbasi', 'Javed', 'Aslam', 'Iqbal', 'Mirza', 'Shah'
    ];
    
    const cities = [
      'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta',
      'Sialkot', 'Gujranwala', 'Hyderabad', 'Bahawalpur', 'Sargodha', 'Sukkur', 'Larkana', 'Mardan'
    ];

    // Get existing tokens to ensure uniqueness
    const existingTokens = new Set(participations.map(p => p.token));
    
    const generateUniqueToken = (): string => {
      let token: string;
      do {
        token = Math.floor(100000 + Math.random() * 900000).toString();
      } while (existingTokens.has(token));
      existingTokens.add(token);
      return token;
    };

    for (let i = 0; i < count; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const name = `${firstName} ${lastName}`;
      const city = cities[Math.floor(Math.random() * cities.length)];
      const token = generateUniqueToken();
      const phone = `03${Math.floor(Math.random() * 50)}${Math.floor(1000000 + Math.random() * 9000000)}`;
      
      // Create fake user
      const userId = generateId();
      await addFakeUserToDb({
        name,
        phone,
        city
      });
      
      // Create fake participation
      await addFakeParticipation({
        userId,
        userName: name,
        userPhone: phone,
        itemId: item.id,
        itemName: item.name,
        token
      });
      
      // Add to live join feed
      const entry: LiveJoinEntry = {
        id: generateId(),
        userName: name,
        userCity: city,
        token,
        itemId: item.id,
        itemName: item.name,
        itemImage: item.images[0] || '',
        joinedAt: new Date().toISOString()
      };
      
      addLiveJoinEntry(entry);
      
      // Add a small delay for visual effect
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-yellow-400 text-lg">Loading Luck Bazar...</p>
        </div>
      </div>
    );
  }

  return (
    <AppContext.Provider value={{
      user,
      login,
      register,
      logout,
      loading,
      items,
      addItem,
      updateItem,
      deleteItem,
      getItem,
      getNextSchemeId,
      paymentMethods,
      addPaymentMethod,
      updatePaymentMethod,
      deletePaymentMethod,
      participations,
      addParticipation,
      addFakeParticipation,
      approveParticipation,
      rejectParticipation,
      getUserParticipations,
      getItemParticipations,
      getApprovedParticipations,
      getParticipantCount,
      getTotalParticipantCount,
      drawResults,
      conductDraw,
      addFakeDrawResult,
      fakeUsers,
      addFakeUser,
      updateFakeUser,
      deleteFakeUser,
      fakeReviews,
      addFakeReview,
      updateFakeReview,
      deleteFakeReview,
      fakeWinners,
      addFakeWinner,
      updateFakeWinner,
      deleteFakeWinner,
      liveDrawConfig,
      setLiveDrawConfig,
      updateViewerCount,
      generateFakeParticipants,
      liveJoinEntries,
      addLiveJoinEntry,
      generateAutoFakeUsers,
      appSettings,
      updateAppSettings: updateAppSettingsFunc
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
