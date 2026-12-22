
/* =========================================
   JANJUA TIKTOK SHOP
   Admin Authentication
========================================= */

document.addEventListener("DOMContentLoaded", function () {

  const auth = window.firebaseAuth;
  const db = window.firebaseDB;

  const loginForm =
    document.getElementById("adminLoginForm");

  const loginButton =
    document.getElementById("adminLoginBtn");

  if (!auth || !db || !loginForm) {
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

      if (adminDoc.exists && adminDoc.data().active === true) {

        window.location.replace("admin.html");

      } else {

        await auth.signOut();

      }

    } catch (error) {

      console.error("Admin check error:", error);

    }

  });

  // لاگ اِن فارم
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

      loginButton.disabled = true;
      loginButton.textContent = "لاگ اِن ہو رہا ہے...";

      const credential =
        await auth.signInWithEmailAndPassword(email, password);

      const user = credential.user;

      // ایڈمن کی اجازت چیک کریں
      const adminDoc = await db
        .collection("admins")
        .doc(user.uid)
        .get();

      if (!adminDoc.exists || adminDoc.data().active !== true) {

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
        error.code === "auth/user-not-found"
      ) {

        showLoginMessage("ای میل یا پاس ورڈ درست نہیں۔");

      } else {

        showLoginMessage(
          "لاگ اِن نہیں ہوسکا۔ دوبارہ کوشش کریں۔"
        );

      }

    } finally {

      loginButton.disabled = false;
      loginButton.textContent = "لاگ اِن کریں";

    }

  });

});

function showLoginMessage(message) {

  const element =
    document.getElementById("loginMessage");

  if (element) {
    element.textContent = message;
  }

}

