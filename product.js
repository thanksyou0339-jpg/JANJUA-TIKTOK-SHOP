
/* =========================================
   JANJUA TIKTOK SHOP
   Single Product Details
========================================= */

document.addEventListener("DOMContentLoaded", function () {
  loadSingleProduct();
});

let currentProduct = null;

async function loadSingleProduct() {

  const productId = window.ShopApp.getProductId();

  if (!productId) {
    showProductError("پروڈکٹ منتخب نہیں کی گئی۔");
    return;
  }

  const product = await window.ShopApp.getProduct(productId);

  if (!product) {
    showProductError("یہ پروڈکٹ دستیاب نہیں ہے۔");
    return;
  }

  currentProduct = product;

  // پروڈکٹ کی بنیادی معلومات
  setProductText("productTitle", product.name || "پروڈکٹ");

  setProductText(
    "productPrice",
    window.ShopApp.formatPrice(product.price)
  );

  setProductText(
    "productDescription",
    product.description || "مزید تفصیل دستیاب نہیں۔"
  );

  setProductText(
    "productAvailability",
    product.stock > 0 ? "دستیاب ہے" : "اسٹاک ختم ہے"
  );

  // پرانی قیمت
  const oldPrice = document.getElementById("productOldPrice");

  if (oldPrice && Number(product.oldPrice) > 0) {
    oldPrice.textContent =
      window.ShopApp.formatPrice(product.oldPrice);

    oldPrice.style.display = "inline";
  }

  // تصویر یا ویڈیو
  const video = document.getElementById("productVideo");
  const image = document.getElementById("productImage");
  const loading = document.getElementById("mediaLoading");

  if (product.videoUrl && video) {

    video.src = product.videoUrl;
    video.style.display = "block";

    if (image) image.style.display = "none";

  } else if (product.imageUrl && image) {

    image.src = product.imageUrl;
    image.style.display = "block";

    if (video) video.style.display = "none";

  } else if (loading) {

    loading.textContent = "تصویر یا ویڈیو دستیاب نہیں۔";

  }

  if (loading && (product.videoUrl || product.imageUrl)) {
    loading.style.display = "none";
  }

  // آرڈر بٹن
  const orderButton = document.getElementById("orderButton");

  if (orderButton) {

    orderButton.href =
      "order.html?id=" + encodeURIComponent(product.id);

    if (Number(product.stock) === 0) {
      orderButton.textContent = "اسٹاک ختم ہے";
      orderButton.style.pointerEvents = "none";
      orderButton.style.opacity = "0.5";
    }

  }

  // موسیقی کی فہرست
  await loadProductMusic();

  // شیئر بٹن
  const shareButton =
    document.getElementById("shareProductBtn");

  if (shareButton) {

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
        }

      } catch (error) {
        console.log("Share cancelled:", error);
      }

    });

  }

}

// محفوظ ٹیکسٹ دکھانے کا فنکشن
function setProductText(id, value) {

  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;
  }

}

// پروڈکٹ کی خرابی دکھائیں
function showProductError(message) {

  const loading = document.getElementById("mediaLoading");

  if (loading) {
    loading.textContent = message;
  }

  setProductText("productTitle", "پروڈکٹ دستیاب نہیں");

}

// موسیقی لوڈ کریں
async function loadProductMusic() {

  const select = document.getElementById("musicSelect");

  if (!select || !window.firebaseDB) return;

  try {

    const snapshot = await window.firebaseDB
      .collection("music")
      .where("active", "==", true)
      .get();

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

// موسیقی کے بٹن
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

