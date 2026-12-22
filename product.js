/* =========================================
   JANJUA TIKTOK SHOP
   Single Product Details
   No Firebase Storage Required
========================================= */

let currentProduct = null;

document.addEventListener("DOMContentLoaded", async function () {
  await loadSingleProduct();
});

async function loadSingleProduct() {

  const loading = document.getElementById("mediaLoading");

  try {

    const connected = await window.ShopApp.initFirebase();

    if (!connected) {
      throw new Error("Firebase connection failed");
    }

    const productId = window.ShopApp.getProductId();

    if (!productId) {
      showProductError("پروڈکٹ منتخب نہیں کی گئی۔");
      return;
    }

    const product = await window.ShopApp.getProduct(productId);

    if (!product || product.active !== true) {
      showProductError("یہ پروڈکٹ دستیاب نہیں ہے۔");
      return;
    }

    currentProduct = product;

    // بنیادی معلومات
    setProductText("productTitle", product.name || "پروڈکٹ");

    setProductText(
      "productPrice",
      window.ShopApp.formatPrice(product.price)
    );

    setProductText(
      "productDescription",
      product.description || "مزید تفصیل دستیاب نہیں۔"
    );

    const hasStock =
      product.stock === undefined ||
      product.stock === null ||
      Number(product.stock) > 0;

    setProductText(
      "productAvailability",
      hasStock ? "دستیاب ہے" : "اسٹاک ختم ہے"
    );

    // پرانی قیمت
    const oldPrice = document.getElementById("productOldPrice");

    if (oldPrice) {
      if (Number(product.oldPrice) > 0) {
        oldPrice.textContent =
          window.ShopApp.formatPrice(product.oldPrice);

        oldPrice.style.display = "inline";
      } else {
        oldPrice.style.display = "none";
      }
    }

    // میڈیا
    const video = document.getElementById("productVideo");
    const image = document.getElementById("productImage");

    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.style.display = "none";
    }

    if (image) {
      image.removeAttribute("src");
      image.style.display = "none";
    }

    if (product.videoUrl && video) {

      video.src = product.videoUrl;
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.style.display = "block";
      video.load();

    } else if (product.imageUrl && image) {

      image.src = product.imageUrl;
      image.alt = product.name || "Product";
      image.style.display = "block";
    }

    if (loading) {
      const hasMedia = Boolean(
        product.videoUrl || product.imageUrl
      );

      loading.style.display = hasMedia ? "none" : "block";

      if (!hasMedia) {
        loading.textContent = "تصویر یا ویڈیو دستیاب نہیں۔";
      }
    }

    // آرڈر بٹن
    const orderButton = document.getElementById("orderButton");

    if (orderButton) {

      orderButton.href =
        "order.html?id=" + encodeURIComponent(product.id);

      orderButton.textContent = hasStock
        ? "ابھی آرڈر کریں"
        : "اسٹاک ختم ہے";

      orderButton.style.pointerEvents =
        hasStock ? "auto" : "none";

      orderButton.style.opacity =
        hasStock ? "1" : "0.5";
    }

    // موسیقی
    await loadProductMusic();

    // شیئر بٹن
    setupProductShare(product);

  } catch (error) {

    console.error("Product page error:", error);

    showProductError(
      "پروڈکٹ لوڈ نہیں ہوسکی۔ دوبارہ کوشش کریں۔"
    );
  }
}

// محفوظ ٹیکسٹ
function setProductText(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;
  }
}

// خرابی دکھائیں
function showProductError(message) {

  const loading = document.getElementById("mediaLoading");

  if (loading) {
    loading.textContent = message;
    loading.style.display = "block";
  }

  setProductText("productTitle", "پروڈکٹ دستیاب نہیں");
}

// پروڈکٹ شیئر
function setupProductShare(product) {

  const shareButton =
    document.getElementById("shareProductBtn");

  if (!shareButton) return;

  shareButton.addEventListener("click", async function () {

    const shareData = {
      title: product.name || "Product",
      text: product.description || "یہ پروڈکٹ دیکھیں",
      url: window.location.href
    };

    try {

      if (navigator.share) {

        await navigator.share(shareData);

      } else if (navigator.clipboard) {

        await navigator.clipboard.writeText(window.location.href);

        alert("پروڈکٹ کا لنک کاپی ہوگیا۔");

      } else {

        alert("اس براؤزر میں شیئرنگ دستیاب نہیں۔");
      }

    } catch (error) {

      console.log("Share cancelled:", error);
    }
  });
}

// موسیقی لوڈ
async function loadProductMusic() {

  const select = document.getElementById("musicSelect");

  if (!select) return;

  try {

    const snapshot = await window.ShopApp.db
      .collection("tiktokMusic")
      .where("active", "==", true)
      .get();

    select.innerHTML = "";

    const defaultOption = document.createElement("option");

    defaultOption.value = "";
    defaultOption.textContent = "موسیقی منتخب کریں";

    select.appendChild(defaultOption);

    snapshot.forEach(doc => {

      const music = doc.data();

      if (!music.fileUrl) return;

      const option = document.createElement("option");

      option.value = music.fileUrl;
      option.textContent = music.name || "موسیقی";

      select.appendChild(option);
    });

    setupMusicControls();

  } catch (error) {

    console.error("Music load error:", error);
  }
}

// موسیقی کنٹرول
function setupMusicControls() {

  const select = document.getElementById("musicSelect");
  const audio = document.getElementById("backgroundMusic");

  const playButton = document.getElementById("playMusicBtn");
  const pauseButton = document.getElementById("pauseMusicBtn");
  const volume = document.getElementById("musicVolume");

  if (!select || !audio) return;

  select.addEventListener("change", function () {

    audio.pause();
    audio.src = this.value;
    audio.load();
  });

  if (playButton) {

    playButton.addEventListener("click", async function () {

      if (!audio.src) {
        alert("پہلے موسیقی منتخب کریں۔");
        return;
      }

      try {
        await audio.play();

      } catch (error) {
        console.error("Audio playback error:", error);
      }
    });
  }

  if (pauseButton) {

    pauseButton.addEventListener("click", function () {
      audio.pause();
    });
  }

  if (volume) {

    volume.addEventListener("input", function () {
      audio.volume = Number(this.value);
    });

    audio.volume = Number(volume.value);
  }
}

console.log("JANJUA TIKTOK SHOP Product Details Ready");
