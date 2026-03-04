export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string; // Optional - Firebase Auth handles passwords
  isAdmin: boolean;
  isFake?: boolean;
  avatar?: string;
  city?: string;
  createdAt?: string; // Optional for Firebase serverTimestamp
}

export interface FakeUser {
  id: string;
  name: string;
  phone: string;
  city: string;
  avatar?: string;
  createdAt: string;
}

export interface LuckyDrawItem {
  id: string;
  schemeId: string; // Unique scheme ID like LB-001
  name: string;
  description: string;
  images: string[];
  originalPrice: number;
  participationFee: number;
  isActive: boolean;
  createdAt: string;
  drawDate?: string;
  fakeParticipantCount?: number; // Admin can set fake participant count
  isFakeScheme?: boolean; // If true, this is a fake scheme with auto-generated users
  autoGenerateCount?: number; // Number of fake users to auto-generate
}

export interface LiveJoinEntry {
  id: string;
  userName: string;
  userCity: string;
  userAvatar?: string;
  token: string;
  itemId: string;
  itemName: string;
  itemImage: string;
  joinedAt: string;
}

export interface PaymentMethod {
  id: string;
  name: string;
  accountTitle: string;
  accountNumber: string;
  tillId?: string;
  qrCodeImage?: string;
  instructions: string;
  isActive: boolean;
}

export interface Participation {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  itemId: string;
  itemName: string;
  paymentMethodId: string;
  paymentScreenshot: string;
  status: 'pending' | 'approved' | 'rejected';
  token?: string;
  isFake?: boolean;
  isFakeParticipant?: boolean; // For bulk generated fake users
  createdAt: string;
  reviewedAt?: string;
}

export interface DrawResult {
  id: string;
  itemId: string;
  itemName: string;
  winnerToken: string;
  winnerName: string;
  winnerCity?: string;
  winnerAvatar?: string;
  prizeName?: string;
  prizeImage?: string;
  isFake?: boolean;
  drawnAt: string;
}

export interface FakeReview {
  id: string;
  userName: string;
  userAvatar?: string;
  city: string;
  rating: number;
  comment: string;
  prizeName?: string;
  createdAt: string;
}

export interface FakeWinner {
  id: string;
  name: string;
  city: string;
  avatar?: string;
  prizeName: string;
  prizeImage?: string;
  token: string;
  wonAt: string;
}

export interface LiveDrawConfig {
  itemId: string;
  preSelectedWinnerId?: string; // Admin can pre-select winner
  preSelectedWinnerToken?: string;
  includeFakeParticipants: boolean;
  fakeParticipants: FakeParticipant[];
  participants: FakeParticipant[]; // Combined real + fake participants for user sync
  isLive: boolean;
  startedAt?: string;
  // Synchronized state - these are synced via localStorage to user screen
  animationSpeed: number; // 0.1 to 2.0 (0.1 = slowest, 2.0 = fastest)
  isSpinning: boolean;
  currentIndex: number; // Current highlighted participant index - synced to users
  winner: FakeParticipant | null;
  showWinner: boolean;
  isFullscreen: boolean;
  viewerCount: number;
  autoScrolling: boolean; // Animation starts when live begins
  countdown: number; // Countdown seconds remaining
  isCountingDown: boolean; // Whether countdown is active
}

export interface FakeParticipant {
  id: string;
  name: string;
  token: string;
  city?: string;
}

export interface SliderImage {
  id: string;
  imageUrl: string;
  title: string;
  subtitle: string;
  bgGradient: string;
  icon?: string;
  order: number;
  isActive: boolean;
  createdAt: string;
}

export interface AppSettings {
  id: string;
  appName: string;
  appLogo: string; // Base64 encoded logo
  splashLogo: string; // Splash screen logo
  sliderImages: SliderImage[];
  primaryColor: string;
  secondaryColor: string;
  updatedAt: string;
}
