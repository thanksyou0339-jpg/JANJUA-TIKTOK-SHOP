
const firebaseSDKs = [
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage-compat.js"
];

window.firebaseReady = new Promise((resolve, reject) => {
  function loadSDK(index) {
    if (index >= firebaseSDKs.length) {
      try {
        const firebaseConfig = {
          apiKey: "AIzaSyA8_4ArKXAdfKWZ5mi5DaT9qiayL3h_Yzw",
          authDomain: "janjua-traders.firebaseapp.com",
          projectId: "janjua-traders",
          storageBucket: "janjua-traders.firebasestorage.app",
          messagingSenderId: "154904774188",
          appId: "1:154904774188:web:1830f9d533e77dae6a7389"
        };

        if (!firebase.apps.length) {
          firebase.initializeApp(firebaseConfig);
        }

        window.firebaseApp = firebase.app();
        window.firebaseAuth = firebase.auth();
        window.firebaseDB = firebase.firestore();
        window.firebaseStorage = firebase.storage();

        resolve(window.firebaseApp);
      } catch (error) {
        reject(error);
      }
      return;
    }

    const script = document.createElement("script");
    script.src = firebaseSDKs[index];
    script.onload = () => loadSDK(index + 1);
    script.onerror = () => reject(
      new Error("Firebase SDK load failed")
    );

    document.head.appendChild(script);
  }

  loadSDK(0);
});
