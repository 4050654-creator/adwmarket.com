'use strict';
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, initializeAuth, browserLocalPersistence } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCRxIsyLjNBreafjz81Cj5kzbHHLHTzoR8",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "ecommers-website-developer.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "ecommers-website-developer",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "ecommers-website-developer.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "106482938385",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:106482938385:web:34c42369437a6b191b37b0"
};

// 1. Safe Initialization for Next.js SSR Compatibility (Prevent duplicate app initialization)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// 2. Explicit Firestore & Auth Engine Initialization
const db = getFirestore(app);

let auth;
try {
  auth = getAuth(app);
} catch (error) {
  auth = initializeAuth(app, {
    persistence: browserLocalPersistence
  });
}

// 3. Export Modules
export { app, db, auth };