
document.addEventListener("DOMContentLoaded", function () {
  const auth = window.firebaseAuth;
  const db = window.firebaseDB;
  const storage = window.firebaseStorage;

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

  let currentLogoUrl = "";

  function showMessage(text, error = false) {
    if (message) {
      message.textContent = text;
      message.style.color = error ? "#ff7777" : "#20c997";
    }
  }

  async function loadShopSettings() {
    try {
      const doc = await db.collection("shopSettings")
        .doc("main").get();

      if (!doc.exists) return;

      const data = doc.data();

      nameInput.value = data.shopName || "";
      taglineInput.value = data.tagline || "";
      brandInput.value = data.videoBrandName || "";
      productTitleInput.value = data.videoProductTitle || "";

      primaryColorInput.value = data.primaryColor || "#071629";
      accentColorInput.value = data.accentColor || "#d6a63c";

      showShopName.checked = data.showShopName !== false;
      showProductName.checked = data.showProductName !== false;
      showProductPrice.checked = data.showProductPrice !== false;

      currentLogoUrl = data.logoUrl || "";

      if (currentLogoUrl && logoPreview) {
        logoPreview.src = currentLogoUrl;
        logoPreview.style.display = "block";
      }

    } catch (error) {
      console.error(error);
      showMessage("سیٹنگز لوڈ نہیں ہوسکیں۔", true);
    }
  }

  async function saveShopSettings(event) {
    event.preventDefault();

    try {
      saveButton.disabled = true;
      showMessage("سیٹنگز محفوظ ہو رہی ہیں...");

      let logoUrl = currentLogoUrl;

      const logoFile = logoInput.files[0];

      if (logoFile) {
        if (!logoFile.type.startsWith("image/")) {
          showMessage("براہ کرم درست تصویر منتخب کریں۔", true);
          return;
        }

        if (logoFile.size > 3 * 1024 * 1024) {
          showMessage("لوگو کی تصویر 3 MB سے چھوٹی ہونی چاہیے۔", true);
          return;
        }

        const fileName = "shop-logo/" + Date.now() + "_" +
          logoFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");

        const fileRef = storage.ref().child(fileName);

        await fileRef.put(logoFile);
        logoUrl = await fileRef.getDownloadURL();
      }

      const settings = {
        shopName: nameInput.value.trim(),
        tagline: taglineInput.value.trim(),
        logoUrl: logoUrl,

        videoBrandName: brandInput.value.trim(),
        videoProductTitle: productTitleInput.value.trim(),

        primaryColor: primaryColorInput.value,
        accentColor: accentColorInput.value,

        showShopName: showShopName.checked,
        showProductName: showProductName.checked,
        showProductPrice: showProductPrice.checked,

        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      await db.collection("shopSettings")
        .doc("main").set(settings, { merge: true });

      currentLogoUrl = logoUrl;

      showMessage("شاپ کی سیٹنگز کامیابی سے محفوظ ہوگئیں۔");

    } catch (error) {
      console.error(error);
      showMessage("سیٹنگز محفوظ نہیں ہوسکیں۔ Firebase Rules چیک کریں۔", true);
    } finally {
      saveButton.disabled = false;
    }
  }

  if (!auth || !db || !storage) {
    showMessage("Firebase کنکشن دستیاب نہیں۔", true);
    return;
  }

  auth.onAuthStateChanged(async function (user) {
    if (!user) {
      window.location.href = "admin-login.html";
      return;
    }

    try {
      const adminDoc = await db.collection("admins")
        .doc(user.uid).get();

      if (!adminDoc.exists || adminDoc.data().active !== true) {
        await auth.signOut();
        window.location.href = "admin-login.html";
        return;
      }

      await loadShopSettings();

    } catch (error) {
      console.error(error);
      showMessage("ایڈمن کی تصدیق نہیں ہوسکی۔", true);
    }
  });

  form?.addEventListener("submit", saveShopSettings);

  logoInput?.addEventListener("change", function () {
    const file = logoInput.files[0];

    if (file && logoPreview) {
      logoPreview.src = URL.createObjectURL(file);
      logoPreview.style.display = "block";
    }
  });
});

