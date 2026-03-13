// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBXigxD3SmqhBDGC1v1z1ytPAFB3Fno48A",
  authDomain: "karavan-10677.firebaseapp.com",
  projectId: "karavan-10677",
  storageBucket: "karavan-10677.firebasestorage.app",
  messagingSenderId: "1043718542061",
  appId: "1:1043718542061:web:62a6abebe04000d5ecf2e4",
  measurementId: "G-N7ELL389KZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);