// Firebase SDK'ları ekle
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-analytics.js";
import { 
    getAuth, 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword,
    signInWithPopup,
    GoogleAuthProvider,
    sendPasswordResetEmail,
    onAuthStateChanged,
    signOut,
    fetchSignInMethodsForEmail
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import {
    getFirestore,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    collection,
    query,
    where,
    getDocs,
    deleteDoc,
    arrayUnion,
    arrayRemove
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Firebase yapılandırması
const firebaseConfig = {
    apiKey: "AIzaSyCKFa5uaLdSAfEQn9q3RF1S90aciQuEmnA",
    authDomain: "aifitcoach-13c0e.firebaseapp.com",
    projectId: "aifitcoach-13c0e",
    storageBucket: "aifitcoach-13c0e.firebasestorage.app",
    messagingSenderId: "919692419523",
    appId: "1:919692419523:web:0e7568d68407d0c71e9d76",
    measurementId: "G-YB7MWLCCMS"
};

// Firebase'i başlat
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// Google Provider'a ek ayarlar
googleProvider.setCustomParameters({
    prompt: 'select_account'
});

// Export
export { 
    app,
    analytics,
    auth, 
    db, 
    googleProvider,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithPopup,
    sendPasswordResetEmail,
    onAuthStateChanged,
    signOut,
    fetchSignInMethodsForEmail,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    collection,
    query,
    where,
    getDocs,
    deleteDoc,
    arrayUnion,
    arrayRemove
};