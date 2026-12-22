
/* =========================================
   JANJUA TIKTOK SHOP
   Admin Dashboard Security
========================================= */

document.addEventListener("DOMContentLoaded", function () {

  const auth = window.firebaseAuth;
  const db = window.firebaseDB;

  if (!auth || !db) {
    showAdminMessage("Firebase کنکشن دستیاب نہیں۔");
    return;
  }

  // ایڈمن لاگ اِن اور اجازت چیک کریں
  auth.onAuthStateChanged(async function (user) {

    if (!user) {
      window.location.replace("admin-login.html");
      return;
    }

    try {

      // صرف منظور شدہ ایڈمن کو اجازت
      const adminDoc = await db
        .collection("admins")
        .doc(user.uid)
        .get();

      if (!adminDoc.exists || adminDoc.data().active !== true) {

        await auth.signOut();

        window.location.replace("admin-login.html");
        return;

      }

      // مجاز ایڈمن کا پینل دکھائیں
      document.body.style.display = "block";

      showAdminMessage("ایڈمن لاگ اِن کامیاب ہے۔");

    } catch (error) {

      console.error("Admin verification error:", error);

      showAdminMessage(
        "ایڈمن کی اجازت چیک نہیں ہو سکی۔"
      );

      document.body.style.display = "none";

    }

  });

  // لاگ آؤٹ
  const logoutButton =
    document.getElementById("adminLogoutBtn");

  if (logoutButton) {

    logoutButton.addEventListener("click", async function () {

      try {

        await auth.signOut();

        window.location.replace("admin-login.html");

      } catch (error) {

        console.error("Logout error:", error);

        showAdminMessage("لاگ آؤٹ نہیں ہو سکا۔");

      }

    });

  }

});

function showAdminMessage(message) {

  const element =
    document.getElementById("adminMessage");

  if (element) {
    element.textContent = message;
  }

}

