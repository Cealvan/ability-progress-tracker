// Import the functions you need from the SDKs you need

import { initializeApp } from "firebase/app";

import { getAnalytics } from "firebase/analytics";

// TODO: Add SDKs for Firebase products that you want to use

// https://firebase.google.com/docs/web/setup#available-libraries


// Your web app's Firebase configuration

// For Firebase JS SDK v7.20.0 and later, measurementId is optional

const firebaseConfig = {

  apiKey: "AIzaSyBci3p_7lgyExCqLE3E7rFdMFBzfbk1LBw",

  authDomain: "progress-tracker-git.firebaseapp.com",

  projectId: "progress-tracker-git",

  storageBucket: "progress-tracker-git.firebasestorage.app",

  messagingSenderId: "594389667449",

  appId: "1:594389667449:web:ce1e7d8066c4b009754ea8",

  measurementId: "G-TP314M0RHJ"

};


// Initialize Firebase

export const app = initializeApp(firebaseConfig);

export const analytics = getAnalytics(app);