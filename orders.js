/* =========================================
   JANJUA TIKTOK SHOP
   Admin Orders Management
========================================= */

document.addEventListener("DOMContentLoaded", async function () {

  const ordersList = document.getElementById("ordersList");
  const message = document.getElementById("ordersMessage");
  const searchInput = document.getElementById("orderSearch");
  const statusFilter = document.getElementById("orderStatusFilter");

  let auth = null;
  let db = null;
  let allOrders = [];

  const statusNames = {
    new: "نیا آرڈر",
    confirmed: "کنفرم",
    shipped: "بھیج دیا گیا",
    completed: "مکمل",
    cancelled: "منسوخ"
  };

  function showMessage(text, error = false) {
    if (message) {
      message.textContent = text;
      message.style.color = error ? "#ff7777" : "#20c997";
    }
  }

  function safeText(value) {
    return String(value ?? "");
  }

  function formatDate(timestamp) {
    if (!timestamp || !timestamp.toDate) {
      return "تاریخ دستیاب نہیں";
    }

    return timestamp.toDate().toLocaleString("ur-PK", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  }

  function updateSummary() {

    const total = allOrders.length;

    const newCount = allOrders.filter(
      order => order.status === "new"
    ).length;

    const completedCount = allOrders.filter(
      order => order.status === "completed"
    ).length;

    const totalElement = document.getElementById("totalOrders");
    const newElement = document.getElementById("newOrders");
    const completedElement = document.getElementById("completedOrders");

    if (totalElement) totalElement.textContent = total;
    if (newElement) newElement.textContent = newCount;
    if (completedElement) completedElement.textContent = completedCount;
  }

  function renderOrders() {

    if (!ordersList) return;

    const search = (searchInput?.value || "").trim().toLowerCase();
    const filter = statusFilter?.value || "all";

    const filtered = allOrders.filter(order => {

      const searchable = [
        order.customerName,
        order.customerPhone,
        order.customerCity,
        order.productName
      ].map(safeText).join(" ").toLowerCase();

      const matchesSearch = searchable.includes(search);

      const matchesStatus =
        filter === "all" || order.status === filter;

      return matchesSearch && matchesStatus;
    });

    ordersList.innerHTML = "";

    if (!filtered.length) {
      ordersList.textContent = "کوئی آرڈر موجود نہیں ہے۔";
      return;
    }

    filtered.forEach(order => {

      const card = document.createElement("div");
      card.className = "order-card";

      const heading = document.createElement("h3");
      heading.textContent = safeText(order.productName || "پروڈکٹ");

      const details = document.createElement("p");
      details.textContent =
        "گاہک: " + safeText(order.customerName) +
        " | فون: " + safeText(order.customerPhone);

      const address = document.createElement("p");
      address.textContent =
        "شہر: " + safeText(order.customerCity) +
        " | پتہ: " + safeText(order.customerAddress);

      const quantity = document.createElement("p");
      quantity.textContent =
        "تعداد: " + safeText(order.quantity) +
        " | فی عدد قیمت: Rs. " + safeText(order.unitPrice) +
        " | کل رقم: Rs. " + safeText(order.totalAmount);

      const note = document.createElement("p");
      note.textContent = order.customerNote
        ? "کسٹمر نوٹ: " + safeText(order.customerNote)
        : "";

      const date = document.createElement("p");
      date.textContent =
        "آرڈر کی تاریخ: " + formatDate(order.createdAt);

      const statusLabel = document.createElement("label");
      statusLabel.textContent = "آرڈر اسٹیٹس: ";

      const select = document.createElement("select");

      Object.entries(statusNames).forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        select.appendChild(option);
      });

      select.value = statusNames[order.status]
        ? order.status
        : "new";

      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.textContent = "اسٹیٹس محفوظ کریں";

      saveButton.addEventListener("click", async function () {

        const newStatus = select.value;

        if (!statusNames[newStatus]) {
          showMessage("درست اسٹیٹس منتخب کریں۔", true);
          return;
        }

        try {

          saveButton.disabled = true;
          saveButton.textContent = "محفوظ ہو رہا ہے...";

          await db.collection("tiktokOrders")
            .doc(order.id)
            .update({
              status: newStatus,
              updatedAt:
                window.firebaseApp.firestore.FieldValue.serverTimestamp()
            });

          order.status = newStatus;

          updateSummary();
          renderOrders();

          showMessage("آرڈر کا اسٹیٹس محفوظ ہوگیا۔");

        } catch (error) {

          console.error("Order status update error:", error);

          showMessage(
            "اسٹیٹس محفوظ نہیں ہوسکا۔ Firebase Rules چیک کریں۔",
            true
          );

          saveButton.disabled = false;
          saveButton.textContent = "اسٹیٹس محفوظ کریں";
        }

      });

      statusLabel.appendChild(select);

      card.appendChild(heading);
      card.appendChild(details);
      card.appendChild(address);
      card.appendChild(quantity);
      card.appendChild(note);
      card.appendChild(date);
      card.appendChild(statusLabel);
      card.appendChild(saveButton);

      ordersList.appendChild(card);
    });
  }

  async function loadOrders() {

    try {

      showMessage("آرڈرز لوڈ ہو رہے ہیں...");

      const snapshot = await db
        .collection("tiktokOrders")
        .get();

      allOrders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      allOrders.sort((a, b) => {

        const dateA = a.createdAt?.toDate
          ? a.createdAt.toDate().getTime()
          : 0;

        const dateB = b.createdAt?.toDate
          ? b.createdAt.toDate().getTime()
          : 0;

        return dateB - dateA;
      });

      updateSummary();
      renderOrders();

      showMessage("آرڈرز کامیابی سے لوڈ ہوگئے۔");

    } catch (error) {

      console.error("Orders loading error:", error);

      showMessage(
        "آرڈرز لوڈ نہیں ہوسکے۔ Firebase Rules چیک کریں۔",
        true
      );
    }
  }

  try {

    // Firebase مکمل لوڈ ہونے کا انتظار
    const connected = await window.ShopApp.initFirebase();

    if (!connected) {
      throw new Error("Firebase connection failed");
    }

    auth = window.ShopApp.auth;
    db = window.ShopApp.db;

    if (!auth || !db) {
      showMessage("Firebase کنکشن دستیاب نہیں۔", true);
      return;
    }

    // صرف منظور شدہ ایڈمن کو اجازت
    auth.onAuthStateChanged(async function (user) {

      if (!user) {
        window.location.replace("admin-login.html");
        return;
      }

      try {

        const adminDoc = await db
          .collection("tiktokAdmins")
          .doc(user.uid)
          .get();

        if (
          !adminDoc.exists ||
          adminDoc.data().active !== true
        ) {

          await auth.signOut();

          window.location.replace("admin-login.html");
          return;
        }

        await loadOrders();

      } catch (error) {

        console.error("Admin verification error:", error);

        showMessage(
          "ایڈمن کی تصدیق نہیں ہوسکی۔",
          true
        );
      }
    });

    searchInput?.addEventListener("input", renderOrders);
    statusFilter?.addEventListener("change", renderOrders);

  } catch (error) {

    console.error("Firebase initialization error:", error);

    showMessage(
      "Firebase کنکشن قائم نہیں ہوسکا۔",
      true
    );
  }

});

console.log("JANJUA TIKTOK SHOP Admin Orders Management Ready");
