import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from 'firebase/firestore'


const firebaseConfig = {
    apiKey: "AIzaSyBV0KM_Yfyxn2aDzdnbs0ivatIJ2W5d1aA",
    authDomain: "proyecto-importante-c5e99.firebaseapp.com",
    projectId: "proyecto-importante-c5e99",
    storageBucket: "proyecto-importante-c5e99.firebasestorage.app",
    messagingSenderId: "183179517363",
    appId: "1:183179517363:web:c07efbcd45b0f2644abfc6"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app)
const db = getFirestore(app)

export { auth, db }