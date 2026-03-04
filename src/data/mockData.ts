import { LuckyDrawItem, PaymentMethod, User, FakeUser, FakeReview, FakeWinner } from '../types';

let schemeCounter = 1;

export function generateSchemeId(): string {
  const id = `LB-${String(schemeCounter).padStart(4, '0')}`;
  schemeCounter++;
  return id;
}

export const defaultItems: LuckyDrawItem[] = [
  {
    id: '1',
    schemeId: 'LB-0001',
    name: 'iPhone 15 Pro Max',
    description: 'Experience the ultimate smartphone with the all-new iPhone 15 Pro Max. Features include the powerful A17 Pro chip, a stunning 6.7-inch Super Retina XDR display, advanced camera system with 48MP main sensor, and titanium design. This flagship device offers unparalleled performance and the best iPhone camera ever.',
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800',
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800'
    ],
    originalPrice: 549999,
    participationFee: 500,
    isActive: true,
    createdAt: new Date().toISOString(),
    drawDate: '2024-02-15',
    fakeParticipantCount: 245
  },
  {
    id: '2',
    schemeId: 'LB-0002',
    name: 'Honda CD 70 Motorcycle',
    description: 'The iconic Honda CD 70 - Pakistan\'s most trusted motorcycle. Known for its exceptional fuel efficiency, reliability, and low maintenance costs. Perfect for daily commuting with a powerful 72cc engine. Comes with a 1-year warranty and free first service.',
    images: [
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
      'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?w=800'
    ],
    originalPrice: 145000,
    participationFee: 300,
    isActive: true,
    createdAt: new Date().toISOString(),
    drawDate: '2024-02-20',
    fakeParticipantCount: 532
  },
  {
    id: '3',
    schemeId: 'LB-0003',
    name: 'Samsung 55" Smart TV',
    description: 'Transform your living room with the Samsung 55-inch Crystal UHD Smart TV. Features include 4K resolution, HDR support, smart hub with all your favorite streaming apps, voice assistant compatibility, and sleek bezel-less design.',
    images: [
      'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800',
      'https://images.unsplash.com/photo-1461151304267-38535e780c79?w=800'
    ],
    originalPrice: 175000,
    participationFee: 250,
    isActive: true,
    createdAt: new Date().toISOString(),
    drawDate: '2024-02-25',
    fakeParticipantCount: 387
  },
  {
    id: '4',
    schemeId: 'LB-0004',
    name: 'Gold Chain 10 Tola',
    description: 'Exquisite 22K gold chain weighing 10 tola (approximately 116 grams). Beautifully crafted with intricate design, perfect for special occasions or as an investment. Comes with authenticity certificate and elegant gift box.',
    images: [
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800'
    ],
    originalPrice: 2500000,
    participationFee: 1000,
    isActive: true,
    createdAt: new Date().toISOString(),
    drawDate: '2024-03-01',
    fakeParticipantCount: 892
  },
  {
    id: '5',
    schemeId: 'LB-0005',
    name: 'MacBook Air M2',
    description: 'The incredibly thin MacBook Air with M2 chip. Features include stunning Liquid Retina display, up to 18 hours battery life, 8GB unified memory, 256GB SSD storage, MagSafe charging, and silent fanless design.',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800'
    ],
    originalPrice: 399000,
    participationFee: 400,
    isActive: true,
    createdAt: new Date().toISOString(),
    drawDate: '2024-03-05',
    fakeParticipantCount: 156
  },
  {
    id: '6',
    schemeId: 'LB-0006',
    name: 'PlayStation 5 Bundle',
    description: 'The ultimate gaming experience with PlayStation 5 console bundle. Includes PS5 disc edition, 2 DualSense controllers, and 3 popular games. Experience lightning-fast loading, haptic feedback, and stunning 4K graphics.',
    images: [
      'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=800',
      'https://images.unsplash.com/photo-1607853202273-797f1c22a38e?w=800'
    ],
    originalPrice: 185000,
    participationFee: 350,
    isActive: false,
    createdAt: new Date().toISOString(),
    drawDate: '2024-03-10',
    fakeParticipantCount: 0
  }
];

export const defaultPaymentMethods: PaymentMethod[] = [
  {
    id: '1',
    name: 'JazzCash',
    accountTitle: 'Luck Bazar Pakistan',
    accountNumber: '0300-1234567',
    tillId: '8847291',
    qrCodeImage: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=JazzCash-03001234567-LuckBazar',
    instructions: '1. Open JazzCash app\n2. Scan QR code OR enter Till ID: 8847291\n3. Enter the participation fee amount\n4. Take a screenshot of successful payment\n5. Upload the screenshot below',
    isActive: true
  },
  {
    id: '2',
    name: 'EasyPaisa',
    accountTitle: 'Luck Bazar Pakistan',
    accountNumber: '0301-7654321',
    tillId: '7739182',
    qrCodeImage: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=EasyPaisa-03017654321-LuckBazar',
    instructions: '1. Open EasyPaisa app\n2. Scan QR code OR enter Till ID: 7739182\n3. Enter the participation fee amount\n4. Take a screenshot of successful payment\n5. Upload the screenshot below',
    isActive: true
  },
  {
    id: '3',
    name: 'Bank Transfer (HBL)',
    accountTitle: 'Luck Bazar Pakistan Pvt Ltd',
    accountNumber: 'PK36HABB0012345678901234',
    instructions: '1. Transfer to the IBAN provided\n2. Use your phone number as reference\n3. Take a screenshot of the transfer confirmation\n4. Upload the screenshot below',
    isActive: true
  }
];

export const defaultAdmin: User = {
  id: 'admin-1',
  name: 'Admin',
  email: 'admin@luckbazar.pk',
  phone: '0300-0000000',
  password: 'admin123',
  isAdmin: true,
  createdAt: new Date().toISOString()
};

export const defaultFakeUsers: FakeUser[] = [
  { id: 'f1', name: 'Ahmed Khan', phone: '0300-1111111', city: 'Karachi', createdAt: new Date().toISOString() },
  { id: 'f2', name: 'Muhammad Ali', phone: '0301-2222222', city: 'Lahore', createdAt: new Date().toISOString() },
  { id: 'f3', name: 'Fatima Bibi', phone: '0302-3333333', city: 'Islamabad', createdAt: new Date().toISOString() },
  { id: 'f4', name: 'Hassan Raza', phone: '0303-4444444', city: 'Faisalabad', createdAt: new Date().toISOString() },
  { id: 'f5', name: 'Ayesha Malik', phone: '0304-5555555', city: 'Rawalpindi', createdAt: new Date().toISOString() },
  { id: 'f6', name: 'Usman Sheikh', phone: '0305-6666666', city: 'Multan', createdAt: new Date().toISOString() },
  { id: 'f7', name: 'Zainab Hussain', phone: '0306-7777777', city: 'Peshawar', createdAt: new Date().toISOString() },
  { id: 'f8', name: 'Bilal Ahmed', phone: '0307-8888888', city: 'Quetta', createdAt: new Date().toISOString() },
];

export const defaultFakeReviews: FakeReview[] = [
  {
    id: 'r1',
    userName: 'Ahmed Khan',
    city: 'Karachi',
    rating: 5,
    comment: 'Alhamdulillah! I won iPhone 15 Pro Max. This is 100% real and trustworthy platform. Thank you Luck Bazar! 🎉',
    prizeName: 'iPhone 15 Pro Max',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'r2',
    userName: 'Fatima Bibi',
    city: 'Lahore',
    rating: 5,
    comment: 'Maine pehli baar participate kiya aur Honda CD 70 jeet gayi! Bhot khushi hui. Sabko recommend karti hun! ⭐',
    prizeName: 'Honda CD 70',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'r3',
    userName: 'Usman Sheikh',
    city: 'Islamabad',
    rating: 5,
    comment: 'Best lucky draw platform in Pakistan. Won Samsung TV last month. Payment process is very easy and transparent.',
    prizeName: 'Samsung 55" TV',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
];

export const defaultFakeWinners: FakeWinner[] = [
  {
    id: 'w1',
    name: 'Ahmed Khan',
    city: 'Karachi',
    prizeName: 'iPhone 15 Pro Max',
    prizeImage: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400',
    token: '847291',
    wonAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'w2',
    name: 'Fatima Bibi',
    city: 'Lahore',
    prizeName: 'Honda CD 70 Motorcycle',
    prizeImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
    token: '563829',
    wonAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'w3',
    name: 'Usman Sheikh',
    city: 'Islamabad',
    prizeName: 'Samsung 55" Smart TV',
    prizeImage: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400',
    token: '291847',
    wonAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'w4',
    name: 'Hassan Raza',
    city: 'Faisalabad',
    prizeName: 'Gold Chain 5 Tola',
    prizeImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400',
    token: '738291',
    wonAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'w5',
    name: 'Ayesha Malik',
    city: 'Rawalpindi',
    prizeName: 'MacBook Air M2',
    prizeImage: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
    token: '492817',
    wonAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
];

export const pakistaniCities = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad',
  'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala',
  'Hyderabad', 'Bahawalpur', 'Sargodha', 'Sukkur', 'Larkana',
  'Sheikhupura', 'Jhang', 'Rahim Yar Khan', 'Mardan', 'Gujrat'
];

export const pakistaniNames = [
  'Ahmed Khan', 'Muhammad Ali', 'Hassan Raza', 'Bilal Ahmed', 'Usman Sheikh',
  'Imran Malik', 'Faisal Nawaz', 'Tariq Mehmood', 'Asad Ullah', 'Kamran Akmal',
  'Fatima Bibi', 'Ayesha Malik', 'Zainab Hussain', 'Sana Khan', 'Maryam Nawaz',
  'Hira Fatima', 'Noor Jahan', 'Rabia Aslam', 'Saima Noor', 'Bushra Begum',
  'Abdullah Farooq', 'Zubair Khan', 'Waqar Younis', 'Shoaib Akhtar', 'Wasim Akram'
];

export function generateToken(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
}

export function getRandomName(): string {
  return pakistaniNames[Math.floor(Math.random() * pakistaniNames.length)];
}

export function getRandomCity(): string {
  return pakistaniCities[Math.floor(Math.random() * pakistaniCities.length)];
}
