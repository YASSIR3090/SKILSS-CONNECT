import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, updateDoc, deleteDoc, query, where } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDc2arLsT8mUqOOGHxPrCCbfBobqQKWzH8",
  authDomain: "skills-connect-3df53.firebaseapp.com",
  projectId: "skills-connect-3df53",
  storageBucket: "skills-connect-3df53.firebasestorage.app",
  messagingSenderId: "42596595279",
  appId: "1:42596595279:web:9f124723603db3547d5c3a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export services
export const auth = getAuth(app);
export const db = getFirestore(app);