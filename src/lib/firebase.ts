// src/lib/firebase.ts
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBWYW0_o0iL9KcUEbaMq5KvGxHBL8KSJFs",
  authDomain: "avospace-66be4.firebaseapp.com",
  projectId: "avospace-66be4",
  storageBucket: "avospace-66be4.firebasestorage.app",
  messagingSenderId: "413322371821",
  appId: "1:413322371821:web:a91d5dce0486ce2089e2e4"
};


const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
