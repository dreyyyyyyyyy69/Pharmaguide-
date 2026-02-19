
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAll6EVrtwBtHa-rYuzoGhS5D56nmoZqKo",
  authDomain: "pharma-guid.firebaseapp.com",
  projectId: "pharma-guid",
  storageBucket: "pharma-guid.firebasestorage.app",
  messagingSenderId: "41102691828",
  appId: "1:41102691828:web:cc43f135cb0ac8ec48bda1",
  measurementId: "G-E4PHG2QW3V"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
