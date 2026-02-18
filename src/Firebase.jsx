

import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCYc_nNiyF0T2jXxVlKDKAdK9tNJ8DkQfo",
  authDomain: "booknglow-b993d.firebaseapp.com",
  projectId: "booknglow-b993d",
  storageBucket: "booknglow-b993d.firebasestorage.app",
  messagingSenderId: "19753373877",
  appId: "1:19753373877:web:4edecabb63cbe9b1b0aefc",
  measurementId: "G-SMHD5TR67D"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);