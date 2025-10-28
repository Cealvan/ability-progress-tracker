import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCv9UKBfSQWa1fYS0uD8tji2KgeQaRduc0",
  authDomain: "ability-progress-tracking.firebaseapp.com",
  projectId: "ability-progress-tracking",
  storageBucket: "ability-progress-tracking.firebasestorage.app",
  messagingSenderId: "288299908711",
  appId: "1:288299908711:web:f29fae5f149e1bd07adec2",
  measurementId: "G-03BYT06M41"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
