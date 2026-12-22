/* =========================================
   JANJUA TIKTOK SHOP
   Main Application
========================================= */

window.ShopApp = window.ShopApp || {};
const ShopApp = window.ShopApp;

// Firebase Ready
ShopApp.ready = window.firebaseReady || Promise.resolve();

ShopApp.db = null;
ShopApp.auth = null;
ShopApp.storage = null;

// Firebase initialization
ShopApp.initFirebase = async function () {
  try {
    await ShopApp.ready;

    ShopApp.db = window.firebaseDB;
    ShopApp.auth = window.firebaseAuth;
    ShopApp.storage = window.firebaseStorage;

    if (!ShopApp.db || !ShopApp.auth || !ShopApp.storage) {
      throw new Error("Firebase services unavailable");
    }

    console.log("Firebase Connected Successfully");
    return true;

  } catch (error) {
    console.error("Firebase initialization error:", error);
    return false;
  }
};

// محفوظ ٹیکسٹ
ShopApp.setText = function (id, value) {
  const element = document.getElementById(id);

  if (element && value !== undefined && value !== null) {
    element.textContent = value;
  }
};

// رقم کا فارمیٹ
ShopApp.formatPrice = function (price) {
  const amount = Number(price || 0);
  return "Rs. " + amount.toLocaleString("en-PK");
};

// URL سے پروڈکٹ ID
ShopApp.getProductId = function () {
  return new URLSearchParams(window.location.search).get("id");
};

// Firebase سے شاپ سیٹنگز
ShopApp.getSettings = async function () {
  if (!ShopApp.db) return {};

  try {
    const doc = await ShopApp.db
      .collection("tiktokShopSettings")
      .doc("main")
      .get();

    return doc.exists ? doc.data() : {};

  } catch (error) {
    console.error("Settings load error:", error);
    return {};
  }
};

// شاپ سیٹنگز ویب سائٹ پر لگائیں
ShopApp.applySettings = function (settings) {
  const shopName = settings.shopName || "Online Shopping";
  const tagline = settings.tagline || "";

  ShopApp.setText("shopTitle", shopName);
  ShopApp.setText("footerShopTitle", shopName);
  ShopApp.setText("shopTagline", tagline);

  document.title = shopName;

  // شاپ لوگو
  document.querySelectorAll(".shop-logo").forEach(img => {
    if (settings.logoUrl) {
      img.src = settings.logoUrl;
      img.style.display = "block";
    }
  });

  // ویب سائٹ کے رنگ
  if (settings.primaryColor) {
    document.documentElement.style.setProperty(
      "--bg",
      settings.primaryColor
    );
  }

  if (settings.accentColor) {
    document.documentElement.style.setProperty(
      "--primary",
      settings.accentColor
    );
  }
};

// شاپ سیٹنگز لوڈ
ShopApp.loadSettings = async function () {
  const connected = await ShopApp.initFirebase();

  if (!connected) return {};

  const settings = await ShopApp.getSettings();
  ShopApp.applySettings(settings);

  return settings;
};

// پروڈکٹ سرچ
window.searchProducts = function (searchText, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const query = String(searchText || "")
    .trim()
    .toLowerCase();

  const cards = container.querySelectorAll(".product-card");

  cards.forEach(card => {
    const text = card.textContent.toLowerCase();

    card.style.display =
      text.includes(query) ? "" : "none";
  });
};

// کیٹیگری فلٹر
window.showCategory = function (category) {
  document.querySelectorAll(".product-card").forEach(card => {
    const cardCategory = card.dataset.category || "other";

    card.style.display =
      category === "all" || cardCategory === category
        ? ""
        : "none";
  });
};

// پروڈکٹ کی معلومات
ShopApp.getProduct = async function (productId) {
  const connected = await ShopApp.initFirebase();

  if (!connected || !ShopApp.db || !productId) return null;

  try {
    const doc = await ShopApp.db
      .collection("tiktokProducts")
      .doc(productId)
      .get();

    if (!doc.exists) return null;

    return {
      id: doc.id,
      ...doc.data()
    };

  } catch (error) {
    console.error("Product load error:", error);
    return null;
  }
};

// صفحہ شروع ہونے پر
document.addEventListener("DOMContentLoaded", async function () {
  await ShopApp.loadSettings();

  const searchInput = document.getElementById("productSearch");

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      const containerId =
        document.getElementById("homeProducts")
          ? "homeProducts"
          : "allProducts";

      window.searchProducts(this.value, containerId);
    });
  }
});

console.log("JANJUA TIKTOK SHOP App Started");
