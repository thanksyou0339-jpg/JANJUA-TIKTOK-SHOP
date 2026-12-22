
/* =========================================
   JANJUA TIKTOK SHOP
   Main Application
========================================= */

window.ShopApp = window.ShopApp || {};
const ShopApp = window.ShopApp;

ShopApp.ready = window.firebaseReady || Promise.resolve();
ShopApp.db = null;
ShopApp.auth = null;

ShopApp.products = [];
ShopApp.currentCategory = "all";
ShopApp.currentSearch = "";

// Firebase initialization
ShopApp.initFirebase = async function () {
  try {
    await ShopApp.ready;

    ShopApp.db = window.firebaseDB;
    ShopApp.auth = window.firebaseAuth;

    if (!ShopApp.db || !ShopApp.auth) {
      throw new Error("Firebase services unavailable");
    }

    return true;
  } catch (error) {
    console.error("Firebase initialization error:", error);
    return false;
  }
};

// Text update
ShopApp.setText = function (id, value) {
  const element = document.getElementById(id);
  if (element && value !== undefined && value !== null) {
    element.textContent = value;
  }
};

// Price format
ShopApp.formatPrice = function (price) {
  return "Rs. " + Number(price || 0).toLocaleString("en-PK");
};

// Product ID
ShopApp.getProductId = function () {
  return new URLSearchParams(window.location.search).get("id");
};

// Get shop settings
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

// Apply shop settings
ShopApp.applySettings = function (settings) {
  const shopName = settings.shopName || "آپ کی آن لائن شاپ";

  ShopApp.setText("shopTitle", shopName);
  ShopApp.setText("footerShopTitle", shopName);
  ShopApp.setText("shopTagline", settings.tagline || "");

  document.title = shopName;

  document.querySelectorAll(".shop-logo").forEach(img => {
    if (settings.logoUrl) {
      img.src = settings.logoUrl;
      img.style.display = "block";
    }
  });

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

// Load settings
ShopApp.loadSettings = async function () {
  const connected = await ShopApp.initFirebase();
  if (!connected) return {};

  const settings = await ShopApp.getSettings();
  ShopApp.applySettings(settings);

  return settings;
};

// Get all active products
ShopApp.getProducts = async function () {
  const connected = await ShopApp.initFirebase();
  if (!connected) return [];

  try {
    const snapshot = await ShopApp.db
      .collection("tiktokProducts")
      .where("active", "==", true)
      .get();

    ShopApp.products = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return ShopApp.products;
  } catch (error) {
    console.error("Products load error:", error);
    return [];
  }
};

// Render home products
ShopApp.loadHomeProducts = async function () {
  const container = document.getElementById("homeProducts");
  if (!container) return;

  container.innerHTML = '<div class="loading-message">پروڈکٹس لوڈ ہو رہی ہیں...</div>';

  const products = await ShopApp.getProducts();

  if (!products.length) {
    container.innerHTML = '<div class="loading-message">فی الحال کوئی پروڈکٹ دستیاب نہیں۔</div>';
    return;
  }

  container.innerHTML = "";

  products.slice(0, 8).forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.dataset.category = product.category || "other";

    const imageUrl = product.imageUrl || "";

    card.innerHTML = `
      <div class="product-image">
        ${imageUrl
          ? `<img src="${imageUrl}" alt="">`
          : `<div class="loading-message">تصویر دستیاب نہیں</div>`}
      </div>
      <div class="product-info">
        <h3></h3>
        <p class="product-price"></p>
        <a class="primary-btn" href="product.html?id=${encodeURIComponent(product.id)}">تفصیل دیکھیں</a>
      </div>
    `;

    card.querySelector("h3").textContent = product.name || "پروڈکٹ";
    card.querySelector(".product-price").textContent =
      ShopApp.formatPrice(product.price);

    container.appendChild(card);
  });

  ShopApp.filterHomeProducts();
};

// Search products
ShopApp.filterHomeProducts = function () {
  const container = document.getElementById("homeProducts");
  if (!container) return;

  container.querySelectorAll(".product-card").forEach(card => {
    const matchesSearch = card.textContent
      .toLowerCase()
      .includes(ShopApp.currentSearch);

    const matchesCategory =
      ShopApp.currentCategory === "all" ||
      card.dataset.category === ShopApp.currentCategory;

    card.style.display =
      matchesSearch && matchesCategory ? "" : "none";
  });
};

window.searchProducts = function (searchText, containerId) {
  ShopApp.currentSearch = String(searchText || "").trim().toLowerCase();

  if (containerId === "homeProducts") {
    ShopApp.filterHomeProducts();
  } else {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.querySelectorAll(".product-card").forEach(card => {
      card.style.display = card.textContent
        .toLowerCase()
        .includes(ShopApp.currentSearch) ? "" : "none";
    });
  }
};

// Category filter
window.showCategory = function (category) {
  ShopApp.currentCategory = category || "all";
  ShopApp.filterHomeProducts();
};

// Get one product
ShopApp.getProduct = async function (productId) {
  const connected = await ShopApp.initFirebase();
  if (!connected || !productId) return null;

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

// Page initialization
document.addEventListener("DOMContentLoaded", async function () {
  await ShopApp.loadSettings();

  const searchInput = document.getElementById("productSearch");

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      window.searchProducts(this.value, "homeProducts");
    });
  }

  if (document.getElementById("homeProducts")) {
    await ShopApp.loadHomeProducts();
  }
});

console.log("JANJUA TIKTOK SHOP App Started");
