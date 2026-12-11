import { initializeApp } from
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getAuth } from
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import { getFirestore } from
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// RTU PASIG CAMPUS CONCERT FIREBASE CONFIGURATION
const firebaseConfig = {
    apiKey: "AIzaSyDCLqNvW2lw9g9aBBFCCuV0Zfeex5mu3iQ",
    authDomain: "rtu-pasig-campus-concert.firebaseapp.com",
    projectId: "rtu-pasig-campus-concert",
    storageBucket: "rtu-pasig-campus-concert.firebasestorage.app",
    messagingSenderId: "414030928190",
    appId: "1:414030928190:web:06ec32c0cec0dd6460f46f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);

// Authorized administrator UID
export const ADMIN_UID = "5loBuo1XPMgudhREOYqKyEc5Wqk1";

// Export Firebase services
export { app, auth, db };