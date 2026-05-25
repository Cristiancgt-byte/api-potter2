import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyCMxwHbnsor3HHSlJunVaVLt6ZwExSaxzQ",
  authDomain: "api-potter-d5bbc.firebaseapp.com",
  projectId: "api-potter-d5bbc",
  storageBucket: "api-potter-d5bbc.firebasestorage.app",
  messagingSenderId: "884330675898",
  appId: "1:884330675898:web:032e88caaf9d361a3a4c83"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

export const db = getFirestore(app);