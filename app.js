
/* =========================================
   JANJUA TIKTOK SHOP
   Main Application
========================================= */

window.ShopApp = window.ShopApp || {};

// بنیادی Firebase چیک
ShopApp.db = window.firebaseDB || null;
ShopApp.auth = window.firebaseAuth || null;
ShopApp.storage = window.firebaseStorage || null;

// HTML میں محفوظ طریقے سے ٹیکسٹ لگائیں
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

// URL سے پروڈکٹ ID حاصل کریں
ShopApp.getProductId = function () {
  return new URLSearchParams(window.location.search).get("id");
};

// Firebase سے شاپ سیٹنگز حاصل کریں
ShopApp.getSettings = async function () {
  if (!ShopApp.db) return {};

  try {
    const doc = await ShopApp.db
      .collection("shopSettings")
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

  // براؤزر ٹائٹل
  document.title = shopName;

  // شاپ لوگو
  if (settings.logoUrl) {
    document.querySelectorAll(".shop-logo").forEach(img => {
      img.src = settings.logoUrl;
      img.style.display = "block";
    });
  }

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

// تمام صفحات پر شاپ سیٹنگز لوڈ کریں
ShopApp.loadSettings = async function () {
  const settings = await ShopApp.getSettings();
  ShopApp.applySettings(settings);
  return settings;
};

// پروڈکٹ سرچ
window.searchProducts = function (searchText, containerId) {

  const container = document.getElementById(containerId);
  if (!container) return;

  const query = String(searchText || "").trim().toLowerCase();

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

// پروڈکٹ کی معلومات حاصل کریں
ShopApp.getProduct = async function (productId) {

  if (!ShopApp.db || !productId) return null;

  try {
    const doc = await ShopApp.db
      .collection("products")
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

// صفحہ شروع ہونے پر سیٹنگز لوڈ کریں
document.addEventListener("DOMContentLoaded", function () {

  ShopApp.loadSettings();

  // ہوم اور پروڈکٹ پیج سرچ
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

