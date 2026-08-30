// js/firebase-config.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { 
    getAuth, 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

// ✅ اپنا Firebase Config یہاں ڈالیں (Firebase Console سے)
const firebaseConfig = {
  apiKey: "AIzaSyDZMS5WxGbQKtvfZZw0mV_uL2u2AkMG_3Q",
  authDomain: "myschool-edba6.firebaseapp.com",
  projectId: "myschool-edba6",
  storageBucket: "myschool-edba6.firebasestorage.app",
  messagingSenderId: "184564756178",
  appId: "1:184564756178:web:b7b748a5a8ef3fee66c70b",
  measurementId: "G-18C4CRJZJG"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Export کریں تاکہ دوسری فائلیں استعمال کر سکیں
export { auth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut };


console.log("✅ Firebase Config Loaded Successfully!");