import { getFirestore } from "firebase/firestore";
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth"

const firebaseConfig = {
  //   // COPY this from your Firebase Console
  //   apiKey: "your-api-key-goes-here",
  //   authDomain: "your-project-name-here.firebaseapp.com",
  //   databaseURL: "https://your-project-name-here.firebaseio.com",
  //   projectId: "your-project-name-here",
  //   storageBucket: "your-project-name.appspot.com",
  //   messagingSenderId: "xxxxxxxx",
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
  apiKey: "AIzaSyDAcDkaEYttW0nNAALCguWLLqJXeWd3gis",
  authDomain: "cis371-brewandsave.firebaseapp.com",
  projectId: "cis371-brewandsave",
  storageBucket: "cis371-brewandsave.firebasestorage.app",
  messagingSenderId: "13397784713",
  appId: "1:13397784713:web:95dc5ab963a9dec0e5ee58",
  measurementId: "G-3W0WDQQ343"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default db;
export const auth = getAuth();
export const provider = new GoogleAuthProvider();