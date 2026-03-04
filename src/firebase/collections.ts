// Firebase Collection Names and Schema Documentation
// This file documents all collections and their structure

/*
===========================================
FIREBASE DATABASE SCHEMA - LUCK BAZAR PAKISTAN
===========================================

Collection: users
-----------------
{
  id: string (auto-generated),
  name: string,
  email: string,
  phone: string,
  city: string,
  password: string (hashed in production),
  role: 'user' | 'admin',
  createdAt: timestamp,
  updatedAt: timestamp
}

Collection: items (Lucky Draw Schemes)
--------------------------------------
{
  id: string (auto-generated),
  schemeId: string (e.g., "LB-0001"),
  name: string,
  description: string,
  images: string[],
  originalPrice: number,
  participationFee: number,
  totalSlots: number,
  drawDate: string,
  isActive: boolean,
  fakeParticipantCount: number,
  createdAt: timestamp,
  updatedAt: timestamp
}

Collection: participations
--------------------------
{
  id: string (auto-generated),
  itemId: string (reference to items),
  userId: string (reference to users),
  userName: string,
  userPhone: string,
  userCity: string,
  paymentMethodId: string,
  paymentProof: string (image URL),
  status: 'pending' | 'approved' | 'rejected',
  token: string | null (6-digit, generated on approval),
  amount: number,
  createdAt: timestamp,
  updatedAt: timestamp,
  approvedAt: timestamp | null,
  rejectedAt: timestamp | null,
  rejectionReason: string | null
}

Collection: paymentMethods
--------------------------
{
  id: string (auto-generated),
  name: string (e.g., "JazzCash", "EasyPaisa"),
  accountNumber: string,
  accountTitle: string,
  instructions: string,
  tillId: string | null,
  qrCode: string | null (image URL),
  isActive: boolean,
  createdAt: timestamp,
  updatedAt: timestamp
}

Collection: fakeUsers
---------------------
{
  id: string (auto-generated),
  name: string,
  phone: string,
  city: string,
  createdAt: timestamp
}

Collection: fakeReviews
-----------------------
{
  id: string (auto-generated),
  userName: string,
  city: string,
  rating: number (1-5),
  comment: string,
  prizeWon: string,
  createdAt: timestamp
}

Collection: fakeWinners
-----------------------
{
  id: string (auto-generated),
  name: string,
  city: string,
  prize: string,
  prizeImage: string,
  token: string,
  date: string,
  createdAt: timestamp
}

Collection: liveDrawConfig
--------------------------
{
  id: "current" (single document),
  isLive: boolean,
  itemId: string | null,
  itemName: string | null,
  fakeParticipantCount: number,
  preSelectedToken: string | null,
  animationSpeed: number (0.1 to 2.0),
  autoScrolling: boolean,
  isSpinning: boolean,
  showWinner: boolean,
  winner: {
    name: string,
    city: string,
    token: string,
    oddsId: string
  } | null,
  isFullscreen: boolean,
  viewerCount: number,
  currentIndex: number,
  participants: Array<{name, city, token, oddsId, oddsNumber}>,
  updatedAt: timestamp
}

Collection: settings
--------------------
{
  id: "app" (single document),
  appName: string,
  appLogo: string,
  primaryColor: string,
  secondaryColor: string,
  contactPhone: string,
  contactEmail: string,
  socialLinks: {
    facebook: string,
    instagram: string,
    whatsapp: string
  },
  updatedAt: timestamp
}

Collection: schemeCounter
-------------------------
{
  id: "counter" (single document),
  lastNumber: number (auto-incremented for scheme IDs)
}

===========================================
INDEXES REQUIRED
===========================================

1. participations:
   - userId + createdAt (descending)
   - itemId + status
   - status + createdAt

2. items:
   - isActive + createdAt (descending)

3. fakeWinners:
   - createdAt (descending)

===========================================
SECURITY RULES (Firestore)
===========================================

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read their own data
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Items are public read, admin write
    match /items/{itemId} {
      allow read: if true;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Participations - users can create, admin can update
    match /participations/{participationId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Payment methods - public read, admin write
    match /paymentMethods/{methodId} {
      allow read: if true;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Fake data - public read, admin write
    match /fakeUsers/{docId} {
      allow read: if true;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    match /fakeReviews/{docId} {
      allow read: if true;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    match /fakeWinners/{docId} {
      allow read: if true;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Live draw config - public read, admin write
    match /liveDrawConfig/{docId} {
      allow read: if true;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Settings - public read, admin write
    match /settings/{docId} {
      allow read: if true;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}

*/

// Collection names as constants
export const COLLECTIONS = {
  USERS: 'users',
  ITEMS: 'items',
  PARTICIPATIONS: 'participations',
  PAYMENT_METHODS: 'paymentMethods',
  FAKE_USERS: 'fakeUsers',
  FAKE_REVIEWS: 'fakeReviews',
  FAKE_WINNERS: 'fakeWinners',
  LIVE_DRAW_CONFIG: 'liveDrawConfig',
  SETTINGS: 'settings',
  SCHEME_COUNTER: 'schemeCounter'
} as const;

// Document IDs for single documents
export const SINGLE_DOCS = {
  LIVE_DRAW: 'current',
  SETTINGS: 'app',
  COUNTER: 'counter'
} as const;
