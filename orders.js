
/* =========================================
   JANJUA TIKTOK SHOP
   Customer Order System
========================================= */

let selectedOrderProduct = null;

document.addEventListener("DOMContentLoaded", function () {
  initializeOrderPage();
});

async function initializeOrderPage() {

  const productId = window.ShopApp.getProductId();

  if (!productId) {
    showOrderMessage("پروڈکٹ منتخب نہیں کی گئی۔");
    return;
  }

  selectedOrderProduct =
    await window.ShopApp.getProduct(productId);

  if (!selectedOrderProduct) {
    showOrderMessage("پروڈکٹ دستیاب نہیں ہے۔");
    return;
  }

  // پروڈکٹ کی معلومات دکھائیں
  updateOrderProductInfo();

  // مقدار تبدیل ہونے پر رقم کا حساب
  const quantityInput =
    document.getElementById("orderQuantity");

  if (quantityInput) {
    quantityInput.addEventListener("input", calculateOrderTotal);
  }

  calculateOrderTotal();

  // آرڈر فارم
  const form = document.getElementById("customerOrderForm");

  if (form) {
    form.addEventListener("submit", submitCustomerOrder);
  }

}

function updateOrderProductInfo() {

  const product = selectedOrderProduct;

  const name = document.getElementById("orderProductName");
  const price = document.getElementById("orderProductPrice");

  if (name) {
    name.textContent = product.name || "پروڈکٹ";
  }

  if (price) {
    price.textContent =
      window.ShopApp.formatPrice(product.price);
  }

}

function calculateOrderTotal() {

  if (!selectedOrderProduct) return;

  const quantityInput =
    document.getElementById("orderQuantity");

  const totalElement =
    document.getElementById("orderTotal");

  if (!quantityInput || !totalElement) return;

  let quantity = Number(quantityInput.value);

  if (!Number.isInteger(quantity) || quantity < 1) {
    quantity = 1;
  }

  const price = Number(selectedOrderProduct.price || 0);

  const total = price * quantity;

  totalElement.textContent =
    window.ShopApp.formatPrice(total);

  return {
    quantity,
    total
  };

}

async function submitCustomerOrder(event) {

  event.preventDefault();

  const submitButton =
    document.getElementById("submitOrderBtn");

  if (!selectedOrderProduct) {
    showOrderMessage("پروڈکٹ کی معلومات دستیاب نہیں۔");
    return;
  }

  if (!window.firebaseDB) {
    showOrderMessage("Firebase کنکشن دستیاب نہیں۔");
    return;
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

  const price = Number(selectedOrderProduct.price || 0);

  const total = price * quantity;

  if (Number(selectedOrderProduct.stock) < quantity) {
    showOrderMessage("مطلوبہ مقدار اسٹاک میں دستیاب نہیں۔");
    return;
  }

  const orderData = {

    productId: selectedOrderProduct.id,

    productName: selectedOrderProduct.name || "",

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

  try {

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "آرڈر محفوظ ہو رہا ہے...";
    }

    await window.firebaseDB
      .collection("orders")
      .add(orderData);

    showOrderMessage(
      "آپ کا آرڈر کامیابی سے جمع ہوگیا۔ شکریہ!"
    );

    document.getElementById("customerOrderForm").reset();

    document.getElementById("orderQuantity").value = 1;

    calculateOrderTotal();

  } catch (error) {

    console.error("Order submission error:", error);

    showOrderMessage(
      "آرڈر جمع نہیں ہو سکا۔ براہ کرم دوبارہ کوشش کریں۔"
    );

  } finally {

    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "آرڈر جمع کروائیں";
    }

  }

}

function showOrderMessage(message) {

  const element = document.getElementById("orderMessage");

  if (element) {
    element.textContent = message;
  }

}

