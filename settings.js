
/* =========================================
   JANJUA TIKTOK SHOP
   Shop Settings Management
   External Logo URL - No Firebase Storage
========================================= */

document.addEventListener("DOMContentLoaded", async function () {

  const form = document.getElementById("shopSettingsForm");

  const nameInput = document.getElementById("shopNameInput");
  const taglineInput = document.getElementById("shopTaglineInput");
  const logoInput = document.getElementById("shopLogoInput");
  const logoPreview = document.getElementById("shopLogoPreview");

  const brandInput = document.getElementById("videoBrandNameInput");
  const productTitleInput = document.getElementById("videoProductTitleInput");

  const primaryColorInput = document.getElementById("primaryColorInput");
  const accentColorInput = document.getElementById("accentColorInput");

  const showShopName = document.getElementById("showShopName");
  const showProductName = document.getElementById("showProductName");
  const showProductPrice = document.getElementById("showProductPrice");

  const saveButton = document.getElementById("saveSettingsBtn");
  const message = document.getElementById("settingsMessage");

  let auth = null;
  let db = null;
  let currentLogoUrl = "";

  function showMessage(text, error = false) {
    if (message) {
      message.textContent = text;
      message.style.color = error ? "#ff7777" : "#20c997";
    }
  }

  function isValidColor(value) {
    return /^#[0-9A-Fa-f]{6}$/.test(value);
  }

  // تصویر کے لنک کی تصدیق
  function isValidImageUrl(value) {
    try {
      const url = new URL(value);

      return (
        url.protocol === "https:" ||
        url.protocol === "http:"
      );
    } catch {
      return false;
    }
  }

  // پرانے File Input کو URL Input بنائیں
  if (logoInput) {
    logoInput.type = "url";
    logoInput.accept = "";
    logoInput.placeholder = "لوگو کی تصویر کا مکمل لنک درج کریں";
  }

  // موجودہ سیٹنگز لوڈ کریں
  async function loadShopSettings() {
    try {
      showMessage("سیٹنگز لوڈ ہو رہی ہیں...");

      const doc = await db
        .collection("tiktokShopSettings")
        .doc("main")
        .get();

      if (!doc.exists) {
        showMessage("نئی شاپ سیٹنگز درج کریں۔");
        return;
      }

      const data = doc.data();

      nameInput.value = data.shopName || "";
      taglineInput.value = data.tagline || "";

      brandInput.value = data.videoBrandName || "";
      productTitleInput.value = data.videoProductTitle || "";

      primaryColorInput.value =
        isValidColor(data.primaryColor)
          ? data.primaryColor
          : "#071629";

      accentColorInput.value =
        isValidColor(data.accentColor)
          ? data.accentColor
          : "#d6a63c";

      showShopName.checked = data.showShopName !== false;
      showProductName.checked = data.showProductName !== false;
      showProductPrice.checked = data.showProductPrice !== false;

      currentLogoUrl = data.logoUrl || "";

      if (currentLogoUrl && logoPreview) {
        logoPreview.src = currentLogoUrl;
        logoPreview.style.display = "block";
      }

      showMessage("شاپ کی سیٹنگز لوڈ ہوگئیں۔");

    } catch (error) {
      console.error("Settings loading error:", error);

      showMessage(
        "سیٹنگز لوڈ نہیں ہوسکیں۔ Firebase Rules چیک کریں۔",
        true
      );
    }
  }

  // سیٹنگز محفوظ کریں
  async function saveShopSettings(event) {
    event.preventDefault();

    try {
      const shopName = nameInput.value.trim();

      if (!shopName) {
        showMessage("شاپ یا کمپنی کا نام درج کریں۔", true);
        return;
      }

      const primaryColor = primaryColorInput.value;
      const accentColor = accentColorInput.value;

      if (
        !isValidColor(primaryColor) ||
        !isValidColor(accentColor)
      ) {
        showMessage("درست رنگ منتخب کریں۔", true);
        return;
      }

      const enteredLogoUrl = logoInput.value.trim();

      if (
        enteredLogoUrl &&
        !isValidImageUrl(enteredLogoUrl)
      ) {
        showMessage("لوگو کا درست تصویر لنک درج کریں۔", true);
        return;
      }

      if (saveButton) {
        saveButton.disabled = true;
        saveButton.textContent = "محفوظ ہو رہا ہے...";
      }

      showMessage("سیٹنگز محفوظ ہو رہی ہیں...");

      const logoUrl = enteredLogoUrl || currentLogoUrl;

      const settings = {
        shopName: shopName,
        tagline: taglineInput.value.trim(),
        logoUrl: logoUrl,

        videoBrandName: brandInput.value.trim(),
        videoProductTitle: productTitleInput.value.trim(),

        primaryColor: primaryColor,
        accentColor: accentColor,

        showShopName: showShopName.checked,
        showProductName: showProductName.checked,
        showProductPrice: showProductPrice.checked,

        updatedAt:
          firebase.firestore.FieldValue.serverTimestamp()
      };

      await db.collection("tiktokShopSettings")
        .doc("main")
        .set(settings, { merge: true });

      currentLogoUrl = logoUrl;

      if (logoUrl && logoPreview) {
        logoPreview.src = logoUrl;
        logoPreview.style.display = "block";
      }

      showMessage(
        "شاپ کی سیٹنگز کامیابی سے محفوظ ہوگئیں۔"
      );

    } catch (error) {
      console.error("Settings save error:", error);

      showMessage(
        "سیٹنگز محفوظ نہیں ہوسکیں۔ Firebase Rules چیک کریں۔",
        true
      );

    } finally {
      if (saveButton) {
        saveButton.disabled = false;
        saveButton.textContent = "سیٹنگز محفوظ کریں";
      }
    }
  }

  // لوگو کا پری ویو
  logoInput?.addEventListener("input", function () {
    const url = logoInput.value.trim();

    if (!url || !logoPreview) return;

    if (!isValidImageUrl(url)) {
      showMessage("درست تصویر کا لنک درج کریں۔", true);
      return;
    }

    logoPreview.src = url;
    logoPreview.style.display = "block";

    showMessage("لوگو کا پری ویو تیار ہے۔");
  });

  // Firebase اور ایڈمن کی تصدیق
  try {
    await window.ShopApp.initFirebase();

    auth = window.ShopApp.auth;
    db = window.ShopApp.db;

    if (!auth || !db) {
      showMessage("Firebase کنکشن دستیاب نہیں۔", true);
      return;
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

        if (
          !adminDoc.exists ||
          adminDoc.data().active !== true
        ) {
          await auth.signOut();
          window.location.replace("admin-login.html");
          return;
        }

        await loadShopSettings();

      } catch (error) {
        console.error("Admin verification error:", error);

        showMessage(
          "ایڈمن کی تصدیق نہیں ہوسکی۔",
          true
        );
      }
    });

    form?.addEventListener("submit", saveShopSettings);

  } catch (error) {
    console.error("Firebase initialization error:", error);

    showMessage(
      "Firebase کنکشن قائم نہیں ہوسکا۔",
      true
    );
  }

});

console.log("TikTok Shop Settings Management Ready");
