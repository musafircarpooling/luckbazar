import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCahl7ODBFqk0fnnZ-JApZ-SjfM3yVifR4",
  authDomain: "tnetwork-70fd2.firebaseapp.com",
  projectId: "tnetwork-70fd2",
  storageBucket: "tnetwork-70fd2.firebasestorage.app",
  messagingSenderId: "1029932054135",
  appId: "1:1029932054135:web:c457ba625256ccf281f872",
  measurementId: "G-SXGBY0SHJP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export default app;
