import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyB1XpBjVzXWMpSBY-NGTxl1uhKjZBtOkPw",
  authDomain: "jelajah-bahasa-srbm.firebaseapp.com",
  databaseURL: "https://jelajah-bahasa-srbm-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "jelajah-bahasa-srbm",
  storageBucket: "jelajah-bahasa-srbm.firebasestorage.app",
  messagingSenderId: "541389408822",
  appId: "1:541389408822:web:b02248f08b8ab692afe697"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

export { database };