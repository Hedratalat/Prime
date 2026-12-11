// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyA9bHeewMQfGjrLZNyCrbAhJRvvY4VlEFE",
  authDomain: "prime-4118a.firebaseapp.com",
  projectId: "prime-4118a",
  storageBucket: "prime-4118a.firebasestorage.app",
  messagingSenderId: "637894258059",
  appId: "1:637894258059:web:e6c3a18331824010fd138e",
  measurementId: "G-79XM357XSS",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);
