// Live Draw Service - Firebase Operations for Live Draw Configuration
import { 
  doc, 
  getDoc, 
  setDoc,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../config';
import { COLLECTIONS, SINGLE_DOCS } from '../collections';
import { LiveDrawConfig, FakeParticipant } from '../../types/index';

const liveDrawRef = doc(db, COLLECTIONS.LIVE_DRAW_CONFIG, SINGLE_DOCS.LIVE_DRAW);

// Default live draw config
export const defaultLiveDrawConfig: LiveDrawConfig = {
  itemId: '',
  preSelectedWinnerId: undefined,
  preSelectedWinnerToken: undefined,
  includeFakeParticipants: true,
  fakeParticipants: [],
  participants: [],
  isLive: false,
  startedAt: undefined,
  animationSpeed: 1.0,
  isSpinning: false,
  currentIndex: 0,
  winner: null,
  showWinner: false,
  isFullscreen: false,
  viewerCount: 0,
  autoScrolling: false,
  countdown: 0,
  isCountingDown: false
};

// Get current live draw config
export const getLiveDrawConfig = async (): Promise<LiveDrawConfig> => {
  const docSnap = await getDoc(liveDrawRef);
  
  if (docSnap.exists()) {
    return docSnap.data() as LiveDrawConfig;
  }
  
  // Return default if not exists
  return defaultLiveDrawConfig;
};

// Update live draw config
export const updateLiveDrawConfig = async (updates: Partial<LiveDrawConfig>): Promise<void> => {
  await setDoc(liveDrawRef, {
    ...updates,
    updatedAt: serverTimestamp()
  }, { merge: true });
};

// Set complete live draw config
export const setLiveDrawConfig = async (config: LiveDrawConfig): Promise<void> => {
  await setDoc(liveDrawRef, {
    ...config,
    updatedAt: serverTimestamp()
  });
};

// Start live draw
export const startLiveDraw = async (
  itemId: string, 
  participants: FakeParticipant[],
  animationSpeed: number = 1.0
): Promise<void> => {
  await setDoc(liveDrawRef, {
    itemId,
    participants,
    isLive: true,
    startedAt: new Date().toISOString(),
    animationSpeed,
    isSpinning: false,
    currentIndex: 0,
    winner: null,
    showWinner: false,
    isFullscreen: false,
    viewerCount: 0,
    autoScrolling: true,
    updatedAt: serverTimestamp()
  });
};

// Stop live draw
export const stopLiveDraw = async (): Promise<void> => {
  await setDoc(liveDrawRef, {
    ...defaultLiveDrawConfig,
    updatedAt: serverTimestamp()
  });
};

// Update animation speed
export const updateAnimationSpeed = async (speed: number): Promise<void> => {
  await updateLiveDrawConfig({ animationSpeed: speed });
};

// Update current index (for syncing animation)
export const updateCurrentIndex = async (index: number): Promise<void> => {
  await updateLiveDrawConfig({ currentIndex: index });
};

// Set spinning state
export const setSpinning = async (isSpinning: boolean): Promise<void> => {
  await updateLiveDrawConfig({ isSpinning });
};

// Set winner
export const setWinner = async (winner: FakeParticipant): Promise<void> => {
  await updateLiveDrawConfig({ 
    winner, 
    showWinner: true, 
    isSpinning: false,
    autoScrolling: false 
  });
};

// Toggle fullscreen
export const toggleFullscreen = async (isFullscreen: boolean): Promise<void> => {
  await updateLiveDrawConfig({ isFullscreen });
};

// Update viewer count
export const updateViewerCount = async (delta: number): Promise<void> => {
  const config = await getLiveDrawConfig();
  const newCount = Math.max(0, (config.viewerCount || 0) + delta);
  await updateLiveDrawConfig({ viewerCount: newCount });
};

// Pre-select winner
export const preSelectWinner = async (token: string, oddsId?: string): Promise<void> => {
  await updateLiveDrawConfig({ 
    preSelectedWinnerToken: token,
    preSelectedWinnerId: oddsId 
  });
};

// Subscribe to live draw config changes (real-time listener)
export const subscribeLiveDrawConfig = (
  callback: (config: LiveDrawConfig) => void
): (() => void) => {
  const unsubscribe = onSnapshot(liveDrawRef, (doc) => {
    if (doc.exists()) {
      callback(doc.data() as LiveDrawConfig);
    } else {
      callback(defaultLiveDrawConfig);
    }
  });
  
  return unsubscribe;
};
