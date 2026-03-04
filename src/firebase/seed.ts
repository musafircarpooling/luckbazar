import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from './config';
import { createUserInDb, getUserByEmail } from './services';

// Default admin user
const defaultAdmin = {
  name: 'Admin',
  email: 'admin@luckbazar.pk',
  phone: '0300-0000000',
  password: 'admin123',
  isAdmin: true
};

// Payment methods should be added via admin panel

// Seed the database with initial data
export async function seedDatabase() {
  try {
    // Check if admin exists
    const existingAdmin = await getUserByEmail(defaultAdmin.email);
    if (!existingAdmin) {
      console.log('Creating admin user...');
      await createUserInDb(defaultAdmin);
      console.log('Admin user created!');
    } else {
      console.log('Admin user already exists');
    }

    // Check if settings exist
    const settingsRef = doc(db, 'settings', 'appSettings');
    const settingsDoc = await getDoc(settingsRef);
    if (!settingsDoc.exists()) {
      console.log('Creating app settings...');
      await setDoc(settingsRef, { schemeCounter: 1 });
      console.log('App settings created!');
    }

    // Note: Payment methods should be added via admin panel
    console.log('Database seed complete!');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}
