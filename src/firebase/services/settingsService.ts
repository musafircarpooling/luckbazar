import { 
  doc, 
  getDoc, 
  setDoc, 
  onSnapshot,
  Unsubscribe 
} from 'firebase/firestore';
import { db } from '../config';
import { AppSettings } from '../../types';

const SETTINGS_DOC_ID = 'app_settings';

// 10 Default promotional slider images
export const defaultSliderImages = [
  {
    id: 'default_1',
    imageUrl: '',
    title: '🎉 Win Amazing Prizes!',
    subtitle: 'Join lucky draws & win iPhones, Bikes, Gold & more!',
    bgGradient: 'from-yellow-500 via-amber-500 to-orange-500',
    icon: '🎁',
    order: 1,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'default_2',
    imageUrl: '',
    title: '📱 Latest Smartphones',
    subtitle: 'Win Samsung, iPhone, Vivo & Oppo phones daily!',
    bgGradient: 'from-blue-500 via-purple-500 to-pink-500',
    icon: '📱',
    order: 2,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'default_3',
    imageUrl: '',
    title: '💰 Low Entry Fees',
    subtitle: 'Start from just Rs. 100 - Everyone can participate!',
    bgGradient: 'from-green-500 via-emerald-500 to-teal-500',
    icon: '💰',
    order: 3,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'default_4',
    imageUrl: '',
    title: '🔴 Live Draws Daily',
    subtitle: 'Watch transparent live draws & see winners instantly!',
    bgGradient: 'from-red-500 via-rose-500 to-orange-500',
    icon: '🔴',
    order: 4,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'default_5',
    imageUrl: '',
    title: '🏆 Real Winners',
    subtitle: 'Join 10,000+ winners - You could be next!',
    bgGradient: 'from-purple-500 via-violet-500 to-pink-500',
    icon: '🏆',
    order: 5,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'default_6',
    imageUrl: '',
    title: '🎁 Special Bonuses',
    subtitle: 'Get extra entries & bonus rewards on every purchase!',
    bgGradient: 'from-cyan-500 via-blue-500 to-indigo-500',
    icon: '🎁',
    order: 6,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'default_7',
    imageUrl: '',
    title: '💎 Premium Items',
    subtitle: 'MacBooks, Gold Coins, Smart TVs & luxury items!',
    bgGradient: 'from-amber-400 via-yellow-500 to-orange-400',
    icon: '💎',
    order: 7,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'default_8',
    imageUrl: '',
    title: '⚡ Instant Results',
    subtitle: 'No waiting - Winners announced live on your screen!',
    bgGradient: 'from-rose-500 via-pink-500 to-fuchsia-500',
    icon: '⚡',
    order: 8,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'default_9',
    imageUrl: '',
    title: '🎯 100% Transparent',
    subtitle: 'Fair draws with live streaming - Trust guaranteed!',
    bgGradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    icon: '🎯',
    order: 9,
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'default_10',
    imageUrl: '',
    title: '🚀 Join Now & Win!',
    subtitle: 'Your lucky moment is just one click away!',
    bgGradient: 'from-violet-500 via-purple-500 to-indigo-500',
    icon: '🚀',
    order: 10,
    isActive: true,
    createdAt: new Date().toISOString()
  }
];

export const defaultAppSettings: AppSettings = {
  id: SETTINGS_DOC_ID,
  appName: 'Luck Bazar Pakistan',
  appLogo: '',
  splashLogo: '',
  sliderImages: defaultSliderImages,
  primaryColor: '#059669',
  secondaryColor: '#eab308',
  updatedAt: new Date().toISOString()
};

// Get app settings
export const getAppSettings = async (): Promise<AppSettings> => {
  try {
    const docRef = doc(db, 'settings', SETTINGS_DOC_ID);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data() as AppSettings;
    }
    
    // Create default settings if not exists
    await setDoc(docRef, defaultAppSettings);
    return defaultAppSettings;
  } catch (error) {
    console.error('Error getting app settings:', error);
    return defaultAppSettings;
  }
};

// Update app settings
export const updateAppSettings = async (settings: Partial<AppSettings>): Promise<void> => {
  try {
    const docRef = doc(db, 'settings', SETTINGS_DOC_ID);
    await setDoc(docRef, {
      ...settings,
      id: SETTINGS_DOC_ID,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.error('Error updating app settings:', error);
    throw error;
  }
};

// Subscribe to app settings changes
export const subscribeToAppSettings = (
  callback: (settings: AppSettings) => void
): Unsubscribe => {
  const docRef = doc(db, 'settings', SETTINGS_DOC_ID);
  
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data() as AppSettings);
    } else {
      callback(defaultAppSettings);
    }
  });
};
