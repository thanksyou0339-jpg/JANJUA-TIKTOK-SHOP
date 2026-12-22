
/* =========================================
   JANJUA TIKTOK SHOP
   Customer Order System
========================================= */

let selectedOrderProduct = null;

document.addEventListener("DOMContentLoaded", function () {
  initializeOrderPage();
});

// آرڈر پیج شروع کریں
async function initializeOrderPage() {
  try {
    await window.ShopApp.initFirebase();

    const productId = window.ShopApp.getProductId();

    if (!productId) {
      showOrderMessage("پروڈکٹ منتخب نہیں کی گئی۔");
      return;
    }

    selectedOrderProduct =
      await window.ShopApp.getProduct(productId);

    if (!selectedOrderProduct ||
        selectedOrderProduct.active !== true) {
      showOrderMessage("پروڈکٹ دستیاب نہیں ہے۔");
      return;
    }

    updateOrderProductInfo();

    const quantityInput =
      document.getElementById("orderQuantity");

    if (quantityInput) {
      quantityInput.min = "1";
      quantityInput.value = "1";
      quantityInput.addEventListener(
        "input",
        calculateOrderTotal
      );
    }

    calculateOrderTotal();

    const form =
      document.getElementById("customerOrderForm");

    if (form) {
      form.addEventListener(
        "submit",
        submitCustomerOrder
      );
    }

  } catch (error) {
    console.error("Order initialization error:", error);
    showOrderMessage("آرڈر پیج لوڈ نہیں ہوسکا۔");
  }
}

// پروڈکٹ کی معلومات
function updateOrderProductInfo() {
  const product = selectedOrderProduct;

  const name =
    document.getElementById("orderProductName");

  const price =
    document.getElementById("orderProductPrice");

  if (name) {
    name.textContent = product.name || "پروڈکٹ";
  }

  if (price) {
    price.textContent =
      window.ShopApp.formatPrice(product.price);
  }
}

// کل رقم کا حساب
function calculateOrderTotal() {
  if (!selectedOrderProduct) return;

  const quantityInput =
    document.getElementById("orderQuantity");

  const totalElement =
    document.getElementById("orderTotal");

  if (!quantityInput || !totalElement) return;

  const quantity = Number(quantityInput.value);
  const price = Number(selectedOrderProduct.price || 0);

  if (!Number.isInteger(quantity) || quantity < 1) {
    totalElement.textContent =
      window.ShopApp.formatPrice(0);
    return;
  }

  const total = price * quantity;

  totalElement.textContent =
    window.ShopApp.formatPrice(total);

  return { quantity, total };
}

// آرڈر جمع کروائیں
async function submitCustomerOrder(event) {
  event.preventDefault();

  const submitButton =
    document.getElementById("submitOrderBtn");

  if (!selectedOrderProduct) {
    showOrderMessage("پروڈکٹ کی معلومات دستیاب نہیں۔");
    return;
  }

  try {
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "آرڈر محفوظ ہو رہا ہے...";
    }

    await window.ShopApp.initFirebase();

    const db = window.firebaseDB;

    if (!db) {
      throw new Error("Firebase database unavailable");
    }

    const customerName =
      document.getElementById("customerName").value.trim();

    const customerPhone =
      document.getElementById("customerPhone").value.trim();

    const customerCity =
      document.getElementById("customerCity").value.trim();

    const customerAddress =
      document.getElementById("customerAddress").value.trim();

    const customerNote =
      document.getElementById("customerNote").value.trim();

    const quantity =
      Number(document.getElementById("orderQuantity").value);

    if (!customerName || !customerCity || !customerAddress) {
      showOrderMessage("تمام ضروری معلومات درج کریں۔");
      return;
    }

    const phonePattern = /^03[0-9]{9}$/;

    if (!phonePattern.test(customerPhone)) {
      showOrderMessage(
        "درست پاکستانی موبائل نمبر درج کریں، مثلاً 03001234567"
      );
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      showOrderMessage("درست مقدار درج کریں۔");
      return;
    }

    // تازہ پروڈکٹ اور اسٹاک چیک
    const latestProduct = await db
      .collection("tiktokProducts")
      .doc(selectedOrderProduct.id)
      .get();

    if (!latestProduct.exists) {
      showOrderMessage("یہ پروڈکٹ اب دستیاب نہیں ہے۔");
      return;
    }

    const latestData = latestProduct.data();

    if (latestData.active !== true) {
      showOrderMessage("یہ پروڈکٹ فی الحال دستیاب نہیں۔");
      return;
    }

    const price = Number(latestData.price);

    if (!Number.isFinite(price) || price <= 0) {
      showOrderMessage("پروڈکٹ کی قیمت درست نہیں۔");
      return;
    }

    if (
      latestData.stock !== undefined &&
      latestData.stock !== null &&
      Number(latestData.stock) < quantity
    ) {
      showOrderMessage(
        "مطلوبہ مقدار اسٹاک میں دستیاب نہیں۔"
      );
      return;
    }

    const total = price * quantity;

    const orderData = {
      productId: selectedOrderProduct.id,
      productName: latestData.name || "",
      customerName,
      customerPhone,
      customerCity,
      customerAddress,
      customerNote,
      quantity,
      unitPrice: price,
      totalAmount: total,
      status: "new",
      createdAt:
        firebase.firestore.FieldValue.serverTimestamp()
    };

    await db.collection("orders").add(orderData);

    showOrderMessage(
      "آپ کا آرڈر کامیابی سے جمع ہوگیا۔ شکریہ!"
    );

    const form =
      document.getElementById("customerOrderForm");

    if (form) {
      form.reset();
    }

    const quantityInput =
      document.getElementById("orderQuantity");

    if (quantityInput) {
      quantityInput.value = "1";
    }

    calculateOrderTotal();

  } catch (error) {
    console.error("Order submission error:", error);

    showOrderMessage(
      "آرڈر جمع نہیں ہوسکا۔ دوبارہ کوشش کریں۔"
    );

  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "آرڈر جمع کروائیں";
    }
  }
}

// پیغام دکھائیں
function showOrderMessage(message) {
  const element =
    document.getElementById("orderMessage");

  if (element) {
    element.textContent = message;
  }
}

console.log("Customer Order System Ready");
