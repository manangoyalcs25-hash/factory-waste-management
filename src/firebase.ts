import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCrgGvxrefPfHV9OjsuAsJMAg_-noiEQMg",
  authDomain: "factory-waste-management.firebaseapp.com",
  projectId: "factory-waste-management",
  storageBucket: "factory-waste-management.firebasestorage.app",
  messagingSenderId: "902983280317",
  appId: "1:902983280317:web:59c3c55d5f0a70b50479d4",
  measurementId: "G-8VJY8C78DP"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
