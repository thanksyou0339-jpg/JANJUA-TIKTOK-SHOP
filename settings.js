/* =========================================
   JANJUA TIKTOK SHOP
   Shop Settings Management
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
  let storage = null;

  let currentLogoUrl = "";
  let previewObjectUrl = "";

  function showMessage(text, error = false) {
    if (message) {
      message.textContent = text;
      message.style.color = error ? "#ff7777" : "#20c997";
    }
  }

  // رنگ کی تصدیق
  function isValidColor(value) {
    return /^#[0-9A-Fa-f]{6}$/.test(value);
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

      saveButton.disabled = true;
      saveButton.textContent = "محفوظ ہو رہا ہے...";

      showMessage("سیٹنگز محفوظ ہو رہی ہیں...");

      let logoUrl = currentLogoUrl;

      const logoFile = logoInput.files[0];

      if (logoFile) {

        if (!logoFile.type.startsWith("image/")) {
          showMessage("براہ کرم درست تصویر منتخب کریں۔", true);
          return;
        }

        if (logoFile.size > 3 * 1024 * 1024) {
          showMessage(
            "لوگو کی تصویر 3 MB سے چھوٹی ہونی چاہیے۔",
            true
          );
          return;
        }

        const safeName = logoFile.name.replace(
          /[^a-zA-Z0-9._-]/g,
          "_"
        );

        // الگ TikTok Shop Storage فولڈر
        const filePath =
          "tiktok-shop-logo/" + Date.now() + "_" + safeName;

        const fileRef = storage
          .ref()
          .child(filePath);

        await fileRef.put(logoFile, {
          contentType: logoFile.type
        });

        logoUrl = await fileRef.getDownloadURL();
      }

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
          window.firebaseApp.firestore.FieldValue.serverTimestamp()
      };

      // نئی TikTok Shop Settings collection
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

      saveButton.disabled = false;
      saveButton.textContent = "سیٹنگز محفوظ کریں";

    }
  }

  // Firebase کنکشن
  try {

    if (window.ShopApp?.initFirebase) {
      await window.ShopApp.initFirebase();
    } else {
      await window.firebaseReady;
    }

    auth = window.ShopApp?.auth || window.firebaseAuth;
    db = window.ShopApp?.db || window.firebaseDB;
    storage = window.ShopApp?.storage || window.firebaseStorage;

    if (!auth || !db || !storage) {
      showMessage("Firebase کنکشن دستیاب نہیں۔", true);
      return;
    }

    // ایڈمن کی تصدیق
    auth.onAuthStateChanged(async function (user) {

      if (!user) {
        window.location.replace("admin-login.html");
        return;
      }

      try {

        // نئی TikTok Admin collection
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

    // لوگو کا پری ویو
    logoInput?.addEventListener("change", function () {

      const file = logoInput.files[0];

      if (!file || !logoPreview) return;

      if (!file.type.startsWith("image/")) {
        showMessage("درست تصویر منتخب کریں۔", true);
        logoInput.value = "";
        return;
      }

      if (file.size > 3 * 1024 * 1024) {
        showMessage("تصویر 3 MB سے چھوٹی ہونی چاہیے۔", true);
        logoInput.value = "";
        return;
      }

      if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl);
      }

      previewObjectUrl = URL.createObjectURL(file);

      logoPreview.src = previewObjectUrl;
      logoPreview.style.display = "block";

      showMessage("لوگو کا پری ویو تیار ہے۔");

    });

  } catch (error) {

    console.error("Firebase initialization error:", error);

    showMessage(
      "Firebase کنکشن قائم نہیں ہوسکا۔",
      true
    );
  }

});

console.log("TikTok Shop Settings Management Ready");l
