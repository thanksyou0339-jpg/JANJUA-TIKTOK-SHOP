
/* =========================================
   JANJUA TIKTOK SHOP
   Admin Dashboard Security
========================================= */

document.addEventListener("DOMContentLoaded", async function () {

  // ابتدا میں ایڈمن پینل چھپائیں
  document.body.style.display = "none";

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
      showAdminMessage("Firebase کنکشن دستیاب نہیں۔");
      return;
    }

    // لاگ اِن اور ایڈمن کی اجازت چیک کریں
    auth.onAuthStateChanged(async function (user) {

      if (!user) {
        window.location.replace("admin-login.html");
        return;
      }

      try {

        const adminDoc = await db
          .collection("admins")
          .doc(user.uid)
          .get();

        if (!adminDoc.exists ||
            adminDoc.data().active !== true) {

          await auth.signOut();

          window.location.replace("admin-login.html");
          return;
        }

        // منظور شدہ ایڈمن کو ڈیش بورڈ دکھائیں
        document.body.style.display = "block";

        showAdminMessage(
          "ایڈمن لاگ اِن کامیاب ہے۔"
        );

      } catch (error) {

        console.error("Admin verification error:", error);

        document.body.style.display = "none";

        showAdminMessage(
          "ایڈمن کی اجازت چیک نہیں ہو سکی۔"
        );

      }

    });

    // Logout Button
    const logoutButton =
      document.getElementById("adminLogoutBtn");

    if (logoutButton) {

      logoutButton.addEventListener("click", async function () {

        try {

          logoutButton.disabled = true;
          logoutButton.textContent = "لاگ آؤٹ ہو رہا ہے...";

          await auth.signOut();

          window.location.replace("admin-login.html");

        } catch (error) {

          console.error("Logout error:", error);

          showAdminMessage("لاگ آؤٹ نہیں ہو سکا۔");

          logoutButton.disabled = false;
          logoutButton.textContent = "Logout";

        }

      });

    }

  } catch (error) {

    console.error("Firebase initialization error:", error);

    document.body.style.display = "none";

    showAdminMessage(
      "Firebase کنکشن قائم نہیں ہو سکا۔"
    );

  }

});

// ایڈمن پیغام
function showAdminMessage(message) {

  const element =
    document.getElementById("adminMessage");

  if (element) {
    element.textContent = message;
  }

}

console.log("Admin Dashboard Security Ready");
