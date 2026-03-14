// Firebase Configuration
// Replace these values with your actual Firebase project credentials
// Get them from: Firebase Console > Project Settings > General > Your apps > Web app

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
let db, auth, storage;

try {
  firebase.initializeApp(firebaseConfig);
  db = firebase.firestore();
  auth = firebase.auth();
  storage = firebase.storage();
  console.log('Firebase initialized successfully');
} catch (error) {
  console.error('Firebase initialization error:', error);
}

// Firestore collections
const COLLECTIONS = {
  MEMBERS: 'members',
  ADMINS: 'admins',
  PAYMENTS: 'payments',
  EVENTS: 'events',
  GALLERY: 'gallery',
  NOTICES: 'notices',
  SETTINGS: 'settings'
};

// Helper function to check if Firebase is available
function isFirebaseAvailable() {
  return typeof firebase !== 'undefined' && db && auth;
}

// Fallback to localStorage if Firebase is not available
function useFallback() {
  console.warn('Firebase not available, using localStorage fallback');
  return !isFirebaseAvailable();
}
