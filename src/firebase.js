
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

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

// During emulator testing, allow an isolated demo project without changing production configuration.
const useEmulators = import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true";
const emulatorProjectId = import.meta.env.VITE_FIREBASE_EMULATOR_PROJECT_ID || firebaseConfig.projectId;
// Keep emulator login sessions separate from production and from other emulator projects.
const app = useEmulators
    ? initializeApp({ ...firebaseConfig, projectId: emulatorProjectId }, `frizer-emulator-${emulatorProjectId}`)
    : initializeApp(firebaseConfig);

// Firebase Authentication
export const auth = getAuth(app);

// Firebase Analytics
export let analytics = null;

// Firestore access is handled by Cloud Functions. Analytics is optional and
// loaded separately in production; local testing never sends analytics events.
if (import.meta.env.PROD) {
    import("firebase/analytics")
        .then(async ({ getAnalytics, isSupported }) => {
            if (await isSupported()) analytics = getAnalytics(app);
        })
        .catch((error) => {
            console.warn("Firebase Analytics is unavailable:", error);
        });
}

export default app;
