
/* =========================================
   JANJUA TIKTOK SHOP
   Admin Authentication
========================================= */

document.addEventListener("DOMContentLoaded", async function () {

  const loginForm =
    document.getElementById("adminLoginForm");

  const loginButton =
    document.getElementById("adminLoginBtn");

  if (!loginForm) return;

  try {

    // Firebase مکمل لوڈ ہونے کا انتظار
    if (window.ShopApp?.initFirebase) {
      await window.ShopApp.initFirebase();
    } else {
      await window.firebaseReady;
    }

    const auth = window.firebaseAuth;
    const db = window.firebaseDB;

    if (!auth || !db) {
      showLoginMessage("Firebase کنکشن دستیاب نہیں۔");
      return;
    }

    // پہلے سے لاگ اِن ایڈمن کی تصدیق
    auth.onAuthStateChanged(async function (user) {

      if (!user) return;

      try {

        const adminDoc = await db
          .collection("admins")
          .doc(user.uid)
          .get();

        if (
          adminDoc.exists &&
          adminDoc.data().active === true
        ) {

          window.location.replace("admin.html");

        } else {

          await auth.signOut();

          showLoginMessage(
            "اس اکاؤنٹ کو ایڈمن کی اجازت حاصل نہیں۔"
          );

        }

      } catch (error) {

        console.error("Admin check error:", error);

        showLoginMessage(
          "ایڈمن کی اجازت چیک نہیں ہوسکی۔"
        );

      }

    });

    // Login Form
    loginForm.addEventListener("submit", async function (event) {

      event.preventDefault();

      const email =
        document.getElementById("adminEmail").value.trim();

      const password =
        document.getElementById("adminPassword").value;

      if (!email || !password) {
        showLoginMessage("ای میل اور پاس ورڈ درج کریں۔");
        return;
      }

      try {

        if (loginButton) {
          loginButton.disabled = true;
          loginButton.textContent = "لاگ اِن ہو رہا ہے...";
        }

        const credential =
          await auth.signInWithEmailAndPassword(
            email,
            password
          );

        const user = credential.user;

        // Firestore میں ایڈمن کی اجازت چیک کریں
        const adminDoc = await db
          .collection("admins")
          .doc(user.uid)
          .get();

        if (
          !adminDoc.exists ||
          adminDoc.data().active !== true
        ) {

          await auth.signOut();

          showLoginMessage(
            "آپ کے اکاؤنٹ کو ایڈمن کی اجازت حاصل نہیں۔"
          );

          return;
        }

        showLoginMessage("لاگ اِن کامیاب ہوگیا۔");

        window.location.replace("admin.html");

      } catch (error) {

        console.error("Login error:", error);

        if (
          error.code === "auth/invalid-credential" ||
          error.code === "auth/wrong-password" ||
          error.code === "auth/user-not-found" ||
          error.code === "auth/invalid-email"
        ) {

          showLoginMessage(
            "ای میل یا پاس ورڈ درست نہیں۔"
          );

        } else {

          showLoginMessage(
            "لاگ اِن نہیں ہوسکا۔ دوبارہ کوشش کریں۔"
          );

        }

      } finally {

        if (loginButton) {
          loginButton.disabled = false;
          loginButton.textContent = "لاگ اِن کریں";
        }

      }

    });

  } catch (error) {

    console.error("Firebase initialization error:", error);

    showLoginMessage(
      "Firebase کنکشن قائم نہیں ہوسکا۔"
    );

  }

});

// Login Message
function showLoginMessage(message) {

  const element =
    document.getElementById("loginMessage");

  if (element) {
    element.textContent = message;
  }

}

console.log("Admin Authentication Ready");
