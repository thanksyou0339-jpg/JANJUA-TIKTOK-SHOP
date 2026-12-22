
/* =========================================
   JANJUA TIKTOK SHOP
   Admin Product Management
   No Firebase Storage Required
========================================= */

let editingProductId = null;
let adminProducts = [];

document.addEventListener("DOMContentLoaded", async function () {
  await initializeProductAdmin();
});

async function initializeProductAdmin() {
  try {
    const connected = await window.ShopApp.initFirebase();

    if (!connected) {
      throw new Error("Firebase connection failed");
    }

    const auth = window.ShopApp.auth;
    const db = window.ShopApp.db;

    if (!auth || !db) {
      throw new Error("Firebase Auth or Firestore unavailable");
    }

    auth.onAuthStateChanged(async function (user) {
      if (!user) {
        location.href = "admin-login.html";
        return;
      }

      const adminDoc = await db
        .collection("tiktokAdmins")
        .doc(user.uid)
        .get();

      if (!adminDoc.exists || adminDoc.data().active !== true) {
        alert("آپ کو ایڈمن کی اجازت حاصل نہیں۔");
        await auth.signOut();
        location.href = "admin-login.html";
        return;
      }

      setupProductForm();
      loadAdminProducts();
    });

  } catch (error) {
    console.error(error);
    showProductMessage("ایڈمن پینل لوڈ نہیں ہوسکا۔");
  }
}

function setupProductForm() {
  const form = document.getElementById("productForm");

  if (form) {
    form.addEventListener("submit", saveAdminProduct);
  }

  const cancelButton = document.getElementById("cancelEditBtn");

  if (cancelButton) {
    cancelButton.addEventListener("click", resetProductForm);
  }

  const search = document.getElementById("adminProductSearch");

  if (search) {
    search.addEventListener("input", renderAdminProducts);
  }
}

async function saveAdminProduct(event) {
  event.preventDefault();

  const db = window.ShopApp.db;
  const button = document.getElementById("saveProductBtn");

  const name = document.getElementById("productName").value.trim();
  const price = Number(document.getElementById("productPrice").value);
  const oldPrice = Number(document.getElementById("productOldPrice").value || 0);
  const category = document.getElementById("productCategory").value;
  const description = document.getElementById("productDescription").value.trim();
  const imageUrl = document.getElementById("productImageUrl").value.trim();
  const videoUrl = document.getElementById("productVideoUrl").value.trim();
  const stock = Number(document.getElementById("productStock").value);
  const active = document.getElementById("productActive").checked;

  if (!name || !category || !Number.isFinite(price) || price < 0) {
    showProductMessage("براہ کرم نام، درست قیمت اور کیٹیگری درج کریں۔");
    return;
  }

  if (!Number.isFinite(stock) || stock < 0) {
    showProductMessage("اسٹاک کی درست مقدار درج کریں۔");
    return;
  }

  const productData = {
    name,
    price,
    oldPrice,
    category,
    description,
    imageUrl,
    videoUrl,
    stock,
    active,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  };

  try {
    button.disabled = true;
    button.textContent = "محفوظ ہو رہا ہے...";

    if (editingProductId) {
      await db.collection("tiktokProducts")
        .doc(editingProductId)
        .update(productData);

      showProductMessage("پروڈکٹ کامیابی سے تبدیل ہوگئی۔");

    } else {
      productData.createdAt =
        firebase.firestore.FieldValue.serverTimestamp();

      await db.collection("tiktokProducts").add(productData);

      showProductMessage("نئی پروڈکٹ محفوظ ہوگئی۔");
    }

    resetProductForm();
    await loadAdminProducts();

  } catch (error) {
    console.error("Save product error:", error);
    showProductMessage("پروڈکٹ محفوظ نہیں ہوسکی۔ دوبارہ کوشش کریں۔");

  } finally {
    button.disabled = false;
    button.textContent = "پروڈکٹ محفوظ کریں";
  }
}

async function loadAdminProducts() {
  try {
    const snapshot = await window.ShopApp.db
      .collection("tiktokProducts")
      .orderBy("createdAt", "desc")
      .get();

    adminProducts = [];

    snapshot.forEach(doc => {
      adminProducts.push({
        id: doc.id,
        ...doc.data()
      });
    });

    renderAdminProducts();

  } catch (error) {
    console.error("Load products error:", error);
    showProductMessage("مصنوعات لوڈ نہیں ہوسکیں۔");
  }
}

function renderAdminProducts() {
  const container = document.getElementById("adminProductsList");
  if (!container) return;

  const search = (
    document.getElementById("adminProductSearch")?.value || ""
  ).trim().toLowerCase();

  const filtered = adminProducts.filter(product =>
    (product.name || "").toLowerCase().includes(search)
  );

  container.innerHTML = "";

  if (!filtered.length) {
    container.textContent = "کوئی پروڈکٹ موجود نہیں۔";
    return;
  }

  filtered.forEach(product => {
    const card = document.createElement("div");
    card.className = "admin-product-card";

    const title = document.createElement("h3");
    title.textContent = product.name || "بغیر نام پروڈکٹ";

    const price = document.createElement("p");
    price.textContent = "قیمت: " + window.ShopApp.formatPrice(product.price);

    const stock = document.createElement("p");
    stock.textContent = "اسٹاک: " + (product.stock ?? "درج نہیں");

    const status = document.createElement("p");
    status.textContent = product.active ? "فعال" : "غیر فعال";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "تبدیل کریں";
    editButton.addEventListener("click", () => editAdminProduct(product.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "حذف کریں";
    deleteButton.addEventListener("click", () => deleteAdminProduct(product.id));

    card.append(title, price, stock, status, editButton, deleteButton);
    container.appendChild(card);
  });
}

function editAdminProduct(productId) {
  const product = adminProducts.find(item => item.id === productId);
  if (!product) return;

  editingProductId = productId;

  document.getElementById("productName").value = product.name || "";
  document.getElementById("productPrice").value = product.price ?? "";
  document.getElementById("productOldPrice").value = product.oldPrice ?? "";
  document.getElementById("productCategory").value = product.category || "";
  document.getElementById("productDescription").value = product.description || "";
  document.getElementById("productImageUrl").value = product.imageUrl || "";
  document.getElementById("productVideoUrl").value = product.videoUrl || "";
  document.getElementById("productStock").value = product.stock ?? 0;
  document.getElementById("productActive").checked = product.active === true;

  document.getElementById("saveProductBtn").textContent = "تبدیلی محفوظ کریں";
  document.getElementById("cancelEditBtn").style.display = "inline-block";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteAdminProduct(productId) {
  if (!confirm("کیا آپ واقعی یہ پروڈکٹ حذف کرنا چاہتے ہیں؟")) {
    return;
  }

  try {
    await window.ShopApp.db
      .collection("tiktokProducts")
      .doc(productId)
      .delete();

    showProductMessage("پروڈکٹ حذف ہوگئی۔");
    await loadAdminProducts();

  } catch (error) {
    console.error("Delete product error:", error);
    showProductMessage("پروڈکٹ حذف نہیں ہوسکی۔");
  }
}

function resetProductForm() {
  document.getElementById("productForm").reset();

  editingProductId = null;

  document.getElementById("productActive").checked = true;
  document.getElementById("productStock").value = 1;
  document.getElementById("saveProductBtn").textContent = "پروڈکٹ محفوظ کریں";
  document.getElementById("cancelEditBtn").style.display = "none";
}

function showProductMessage(message) {
  const element = document.getElementById("productMessage");

  if (element) {
    element.textContent = message;
  }
}

console.log("JANJUA TIKTOK SHOP Admin Product Management Ready");
