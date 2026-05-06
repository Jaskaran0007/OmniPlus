import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  browserLocalPersistence,
  setPersistence,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBhhYWJXbn5OgbXRz0IsKVK-RO9ty--SCY",
  authDomain: "omniplus-e7246.firebaseapp.com",
  projectId: "omniplus-e7246",
  storageBucket: "omniplus-e7246.firebasestorage.app",
  messagingSenderId: "208193662154",
  appId: "1:208193662154:web:c764b3d608ca1044ccd833",
  measurementId: "G-MKW9KGSTB0",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

// Keep user logged in across hard refreshes
if (typeof window !== "undefined") {
  setPersistence(auth, browserLocalPersistence).catch(console.error);
  auth.languageCode = "en";
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// ReCaptcha is handled directly inside the LoginModal component now.
