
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

  container.innerHTML = "<p>مصنوعات لوڈ ہو رہی ہیں...</p>";

  if (!window.firebaseDB) {
    container.innerHTML =
      "<p>Firebase کنکشن دستیاب نہیں۔</p>";
    return;
  }

  try {

    const snapshot = await window.firebaseDB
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

    // صرف فعال مصنوعات دکھائیں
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

    container.innerHTML =
      "<p>مصنوعات حاصل نہیں ہو سکیں۔ دوبارہ کوشش کریں۔</p>";

  }

}

// مصنوعات کے کارڈز تیار کریں
function renderProducts(products, container) {

  container.innerHTML = "";

  if (!products.length) {
    container.innerHTML =
      "<p>ابھی کوئی پروڈکٹ دستیاب نہیں ہے۔</p>";
    return;
  }

  products.forEach(product => {

    const card = document.createElement("article");

    card.className = "product-card";

    card.dataset.category =
      product.category || "other";

    const title = document.createElement("h3");
    title.textContent = product.name || "بغیر نام کی پروڈکٹ";

    const price = document.createElement("strong");
    price.textContent =
      window.ShopApp.formatPrice(product.price);

    const media = document.createElement("div");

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

    }

    const description = document.createElement("p");

    description.textContent =
      product.description || "";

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

