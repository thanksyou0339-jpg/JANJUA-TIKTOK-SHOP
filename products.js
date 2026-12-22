
/* =========================================
   JANJUA TIKTOK SHOP
   Products Listing
========================================= */

document.addEventListener("DOMContentLoaded", function () {
  loadAllProducts();
});

async function loadAllProducts() {

  const container =
    document.getElementById("allProducts") ||
    document.getElementById("homeProducts");

  if (!container) return;

  container.textContent = "مصنوعات لوڈ ہو رہی ہیں...";

  try {
    // Firebase Ready کا انتظار
    if (window.ShopApp && window.ShopApp.initFirebase) {
      const connected = await window.ShopApp.initFirebase();

      if (!connected) {
        throw new Error("Firebase connection failed");
      }
    } else {
      await window.firebaseReady;
    }

    const db = window.firebaseDB;

    if (!db) {
      throw new Error("Firebase database unavailable");
    }

    const snapshot = await db
      .collection("products")
      .where("active", "==", true)
      .get();

    const products = [];

    snapshot.forEach(doc => {
      products.push({
        id: doc.id,
        ...doc.data()
      });
    });

    renderProducts(products, container);

    const count = document.getElementById("productCount");

    if (count) {
      count.textContent = products.length;
    }

    const noProducts = document.getElementById("noProducts");

    if (noProducts) {
      noProducts.style.display =
        products.length ? "none" : "block";
    }

  } catch (error) {
    console.error("Products Error:", error);

    container.textContent =
      "مصنوعات حاصل نہیں ہو سکیں۔ انٹرنیٹ اور Firebase کنکشن چیک کریں۔";
  }
}

// مصنوعات کے کارڈز تیار کریں
function renderProducts(products, container) {

  container.innerHTML = "";

  if (!products.length) {
    container.textContent =
      "ابھی کوئی پروڈکٹ دستیاب نہیں ہے۔";
    return;
  }

  products.forEach(product => {

    const card = document.createElement("article");
    card.className = "product-card";

    card.dataset.category = product.category || "other";

    const media = document.createElement("div");
    media.className = "product-media";

    if (product.videoUrl) {

      const video = document.createElement("video");

      video.src = product.videoUrl;
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";

      media.appendChild(video);

    } else if (product.imageUrl) {

      const image = document.createElement("img");

      image.src = product.imageUrl;
      image.alt = product.name || "Product";
      image.loading = "lazy";

      media.appendChild(image);

    } else {
      media.textContent = "تصویر دستیاب نہیں";
    }

    const title = document.createElement("h3");
    title.textContent = product.name || "بغیر نام کی پروڈکٹ";

    const price = document.createElement("strong");

    price.textContent =
      window.ShopApp
        ? window.ShopApp.formatPrice(product.price)
        : "Rs. " + Number(product.price || 0).toLocaleString("en-PK");

    const description = document.createElement("p");
    description.textContent = product.description || "";

    const link = document.createElement("a");

    link.href =
      "product.html?id=" + encodeURIComponent(product.id);

    link.className = "order-button";
    link.textContent = "تفصیل اور آرڈر";

    card.appendChild(media);
    card.appendChild(title);
    card.appendChild(price);
    card.appendChild(description);
    card.appendChild(link);

    container.appendChild(card);
  });
}

console.log("Products Listing Ready");
