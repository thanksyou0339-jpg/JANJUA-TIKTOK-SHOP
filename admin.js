
/* =========================================
   JANJUA TIKTOK SHOP
   Admin Dashboard
   No Firebase Storage Required
========================================= */

document.addEventListener("DOMContentLoaded", function () {
  initializeAdminDashboard();
});

async function initializeAdminDashboard() {
  try {
    const connected = await window.ShopApp.initFirebase();

    if (!connected) {
      throw new Error("Firebase connection failed");
    }

    const auth = window.ShopApp.auth;
    const db = window.ShopApp.db;

    if (!auth || !db) {
      throw new Error("Firebase Auth or Firestore unavailable");
    }

    auth.onAuthStateChanged(async function (user) {
      if (!user) {
        window.location.replace("admin-login.html");
        return;
      }

      try {
        const adminDoc = await db
          .collection("tiktokAdmins")
          .doc(user.uid)
          .get();

        if (!adminDoc.exists || adminDoc.data().active !== true) {
          alert("آپ کو ایڈمن کی اجازت حاصل نہیں۔");
          await auth.signOut();
          window.location.replace("admin-login.html");
          return;
        }

        showAdminDashboard(user);

      } catch (error) {
        console.error("Admin verification error:", error);
        showAdminMessage("ایڈمن کی تصدیق نہیں ہوسکی۔");
      }
    });

  } catch (error) {
    console.error("Admin initialization error:", error);
    showAdminMessage("ایڈمن پینل لوڈ نہیں ہوسکا۔");
  }
}

// ایڈمن ڈیش بورڈ دکھائیں
function showAdminDashboard(user) {
  const message = document.getElementById("adminMessage");

  if (message) {
    message.textContent = "خوش آمدید! ایڈمن پینل فعال ہے۔";
  }

  const logoutButton = document.getElementById("adminLogoutBtn");

  if (logoutButton) {
    logoutButton.addEventListener("click", logoutAdmin);
  }

  console.log("Admin logged in:", user.email);
}

// ایڈمن لاگ آؤٹ
async function logoutAdmin() {
  try {
    const auth = window.ShopApp.auth;

    if (!auth) {
      throw new Error("Firebase Auth unavailable");
    }

    await auth.signOut();
    window.location.replace("admin-login.html");

  } catch (error) {
    console.error("Admin logout error:", error);
    showAdminMessage("لاگ آؤٹ نہیں ہوسکا۔ دوبارہ کوشش کریں۔");
  }
}

// ایڈمن پیغام
function showAdminMessage(message) {
  const element = document.getElementById("adminMessage");

  if (element) {
    element.textContent = message;
  }
}

console.log("JANJUA TIKTOK SHOP Admin Dashboard Ready");
