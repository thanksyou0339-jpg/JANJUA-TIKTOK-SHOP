
/* =====================================
   JANJUA TIKTOK SHOP
   Firebase Configuration
   Existing Project: janjua-traders
===================================== */

// Firebase SDK
document.write(
  '<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"><\/script>' +
  '<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js"><\/script>' +
  '<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"><\/script>' +
  '<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-storage-compat.js"><\/script>'
);

// اپنے موجودہ Firebase پروجیکٹ کی اصل معلومات یہاں درج کریں
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "janjua-traders.firebaseapp.com",
  projectId: "janjua-traders",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Firebase شروع کریں
if (typeof firebase !== "undefined") {

  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }

  // Firebase Services
  window.firebaseApp = firebase.app();

  window.firebaseAuth = firebase.auth();

  window.firebaseDB = firebase.firestore();

  window.firebaseStorage = firebase.storage();

  console.log("JANJUA TIKTOK SHOP: Firebase Connected");

} else {

  console.error("Firebase SDK load نہیں ہو سکا۔");

}

