// Seed Data Script - Initialize Firebase with default data
import { 
  collection, 
  doc, 
  setDoc, 
  getDocs,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from './config';
import { COLLECTIONS, SINGLE_DOCS } from './collections';

// Check if collection is empty
const isCollectionEmpty = async (collectionName: string): Promise<boolean> => {
  const querySnapshot = await getDocs(collection(db, collectionName));
  return querySnapshot.empty;
};

// Seed admin user
const seedAdminUser = async (): Promise<void> => {
  const adminRef = doc(db, COLLECTIONS.USERS, 'admin');
  await setDoc(adminRef, {
    name: 'Admin',
    email: 'admin@luckbazar.pk',
    phone: '03001234567',
    password: 'admin123', // In production, hash this!
    isAdmin: true,
    city: 'Lahore',
    createdAt: serverTimestamp()
  });
  console.log('✅ Admin user seeded');
};

// Seed payment methods
const seedPaymentMethods = async (): Promise<void> => {
  const methods = [
    {
      name: 'JazzCash',
      accountTitle: 'Luck Bazar Pakistan',
      accountNumber: '03001234567',
      tillId: '12345678',
      qrCodeImage: '',
      instructions: '1. Open JazzCash App\n2. Select "Send Money"\n3. Enter number or scan QR\n4. Enter amount\n5. Complete payment\n6. Take screenshot',
      isActive: true
    },
    {
      name: 'EasyPaisa',
      accountTitle: 'Luck Bazar Pakistan',
      accountNumber: '03111234567',
      tillId: '87654321',
      qrCodeImage: '',
      instructions: '1. Open EasyPaisa App\n2. Select "Send Money"\n3. Enter number or scan QR\n4. Enter amount\n5. Complete payment\n6. Take screenshot',
      isActive: true
    },
    {
      name: 'Bank Transfer',
      accountTitle: 'Luck Bazar Pakistan',
      accountNumber: 'PK36MEZN0099123456789012',
      tillId: '',
      qrCodeImage: '',
      instructions: '1. Open your bank app\n2. Add beneficiary\n3. Enter account details\n4. Transfer amount\n5. Take screenshot',
      isActive: true
    }
  ];

  for (let i = 0; i < methods.length; i++) {
    const methodRef = doc(db, COLLECTIONS.PAYMENT_METHODS, `method_${i + 1}`);
    await setDoc(methodRef, {
      ...methods[i],
      createdAt: serverTimestamp()
    });
  }
  console.log('✅ Payment methods seeded');
};

// Seed initial items
const seedItems = async (): Promise<void> => {
  const items = [
    {
      schemeId: 'LB-0001',
      name: 'iPhone 15 Pro Max',
      description: 'Brand new Apple iPhone 15 Pro Max 256GB with warranty. Winner gets direct delivery to their doorstep!',
      images: [
        'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800',
        'https://images.unsplash.com/photo-1696446701796-da61225697cc?w=800'
      ],
      originalPrice: 550000,
      participationFee: 500,
      isActive: true,
      drawDate: '2025-02-15',
      fakeParticipantCount: 1250
    },
    {
      schemeId: 'LB-0002',
      name: 'Honda CD 70',
      description: 'Brand new Honda CD 70 2024 model. Complete documents and registration included!',
      images: [
        'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800',
        'https://images.unsplash.com/photo-1558981359-219d6364c9c8?w=800'
      ],
      originalPrice: 150000,
      participationFee: 200,
      isActive: true,
      drawDate: '2025-02-20',
      fakeParticipantCount: 2500
    },
    {
      schemeId: 'LB-0003',
      name: 'Samsung Smart TV 55"',
      description: '55 inch Samsung Crystal 4K Smart TV with HDR. Free installation included!',
      images: [
        'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800'
      ],
      originalPrice: 180000,
      participationFee: 300,
      isActive: true,
      drawDate: '2025-02-25',
      fakeParticipantCount: 850
    }
  ];

  for (let i = 0; i < items.length; i++) {
    const itemRef = doc(db, COLLECTIONS.ITEMS, `item_${i + 1}`);
    await setDoc(itemRef, {
      ...items[i],
      createdAt: serverTimestamp()
    });
  }
  
  // Set scheme counter
  const counterRef = doc(db, COLLECTIONS.SCHEME_COUNTER, SINGLE_DOCS.COUNTER);
  await setDoc(counterRef, { lastNumber: 3 });
  
  console.log('✅ Items seeded');
};

// Seed fake users
const seedFakeUsers = async (): Promise<void> => {
  const fakeUsers = [
    { name: 'Ahmed Khan', phone: '03001111111', city: 'Lahore' },
    { name: 'Muhammad Ali', phone: '03002222222', city: 'Karachi' },
    { name: 'Fatima Bibi', phone: '03003333333', city: 'Islamabad' },
    { name: 'Hassan Raza', phone: '03004444444', city: 'Faisalabad' },
    { name: 'Ayesha Noor', phone: '03005555555', city: 'Rawalpindi' },
    { name: 'Usman Ghani', phone: '03006666666', city: 'Multan' },
    { name: 'Zainab Fatima', phone: '03007777777', city: 'Peshawar' },
    { name: 'Bilal Ahmed', phone: '03008888888', city: 'Quetta' },
    { name: 'Sara Khan', phone: '03009999999', city: 'Sialkot' },
    { name: 'Imran Malik', phone: '03010000000', city: 'Gujranwala' }
  ];

  for (let i = 0; i < fakeUsers.length; i++) {
    const userRef = doc(db, COLLECTIONS.FAKE_USERS, `fake_user_${i + 1}`);
    await setDoc(userRef, {
      ...fakeUsers[i],
      createdAt: serverTimestamp()
    });
  }
  console.log('✅ Fake users seeded');
};

// Seed fake reviews
const seedFakeReviews = async (): Promise<void> => {
  const reviews = [
    {
      userName: 'Ahmed Khan',
      city: 'Lahore',
      rating: 5,
      comment: 'Alhamdulillah! I won iPhone 15 Pro Max. Delivery was super fast. Thank you Luck Bazar! 🎉',
      prizeName: 'iPhone 15 Pro Max'
    },
    {
      userName: 'Fatima Bibi',
      city: 'Karachi',
      rating: 5,
      comment: 'Best lucky draw platform! Won Honda CD 70. Very trustworthy. ⭐⭐⭐⭐⭐',
      prizeName: 'Honda CD 70'
    },
    {
      userName: 'Muhammad Usman',
      city: 'Islamabad',
      rating: 4,
      comment: 'Won Samsung TV last month. Process was smooth. Recommended! 📺',
      prizeName: 'Samsung Smart TV'
    }
  ];

  for (let i = 0; i < reviews.length; i++) {
    const reviewRef = doc(db, COLLECTIONS.FAKE_REVIEWS, `review_${i + 1}`);
    await setDoc(reviewRef, {
      ...reviews[i],
      createdAt: serverTimestamp()
    });
  }
  console.log('✅ Fake reviews seeded');
};

// Seed fake winners
const seedFakeWinners = async (): Promise<void> => {
  const winners = [
    {
      name: 'Rashid Mehmood',
      city: 'Lahore',
      prizeName: 'iPhone 14 Pro',
      prizeImage: 'https://images.unsplash.com/photo-1678652197831-2d180705cd2c?w=400',
      token: '847291',
      wonAt: '2025-01-10'
    },
    {
      name: 'Sadia Parveen',
      city: 'Faisalabad',
      prizeName: 'Gold Ring 5 Tola',
      prizeImage: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400',
      token: '392847',
      wonAt: '2025-01-05'
    }
  ];

  for (let i = 0; i < winners.length; i++) {
    const winnerRef = doc(db, COLLECTIONS.FAKE_WINNERS, `winner_${i + 1}`);
    await setDoc(winnerRef, {
      ...winners[i],
      createdAt: serverTimestamp()
    });
  }
  console.log('✅ Fake winners seeded');
};

// Seed live draw config (default)
const seedLiveDrawConfig = async (): Promise<void> => {
  const liveDrawRef = doc(db, COLLECTIONS.LIVE_DRAW_CONFIG, SINGLE_DOCS.LIVE_DRAW);
  await setDoc(liveDrawRef, {
    itemId: '',
    isLive: false,
    participants: [],
    animationSpeed: 1.0,
    isSpinning: false,
    currentIndex: 0,
    winner: null,
    showWinner: false,
    isFullscreen: false,
    viewerCount: 0,
    autoScrolling: false,
    updatedAt: serverTimestamp()
  });
  console.log('✅ Live draw config seeded');
};

// Seed app settings
const seedSettings = async (): Promise<void> => {
  const settingsRef = doc(db, COLLECTIONS.SETTINGS, SINGLE_DOCS.SETTINGS);
  await setDoc(settingsRef, {
    appName: 'Luck Bazar Pakistan',
    primaryColor: '#059669',
    secondaryColor: '#eab308',
    contactPhone: '03001234567',
    contactEmail: 'support@luckbazar.pk',
    socialLinks: {
      facebook: 'https://facebook.com/luckbazarpk',
      instagram: 'https://instagram.com/luckbazarpk',
      whatsapp: 'https://wa.me/923001234567'
    },
    updatedAt: serverTimestamp()
  });
  console.log('✅ Settings seeded');
};

// Main seed function
export const seedDatabase = async (): Promise<void> => {
  console.log('🌱 Starting database seed...');
  
  try {
    // Check if data already exists
    const usersEmpty = await isCollectionEmpty(COLLECTIONS.USERS);
    
    if (!usersEmpty) {
      console.log('⚠️ Database already has data. Skipping seed.');
      return;
    }
    
    // Seed all collections
    await seedAdminUser();
    await seedPaymentMethods();
    await seedItems();
    await seedFakeUsers();
    await seedFakeReviews();
    await seedFakeWinners();
    await seedLiveDrawConfig();
    await seedSettings();
    
    console.log('✅ Database seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
};

// Force seed (overwrites existing data)
export const forceSeedDatabase = async (): Promise<void> => {
  console.log('🌱 Force seeding database...');
  
  try {
    await seedAdminUser();
    await seedPaymentMethods();
    await seedItems();
    await seedFakeUsers();
    await seedFakeReviews();
    await seedFakeWinners();
    await seedLiveDrawConfig();
    await seedSettings();
    
    console.log('✅ Database force seeded successfully!');
  } catch (error) {
    console.error('❌ Error force seeding database:', error);
    throw error;
  }
};
