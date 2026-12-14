
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyDyDux1rDrntSymHiGV8DLIysIVpVtZPFs",
    authDomain: "frizer-71224.firebaseapp.com",
    projectId: "frizer-71224",
    storageBucket: "frizer-71224.firebasestorage.app",
    messagingSenderId: "26873317528",
    appId: "1:26873317528:web:0c624a6dcd433c610828ed",
    measurementId: "G-5XR7MWE935"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firebase Authentication
export const auth = getAuth(app);

// Cloud Firestore
export const db = getFirestore(app);

// Firebase Analytics
export let analytics = null;

isSupported()
    .then((supported) => {
        if (supported) {
            analytics = getAnalytics(app);
        }
    })
    .catch((error) => {
        console.warn("Firebase Analytics is unavailable:", error);
    });

export default app;
