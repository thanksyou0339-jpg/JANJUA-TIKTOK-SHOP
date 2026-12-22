
document.addEventListener("DOMContentLoaded", function () {
  const auth = window.firebaseAuth;
  const db = window.firebaseDB;

  const ordersList = document.getElementById("ordersList");
  const message = document.getElementById("ordersMessage");
  const searchInput = document.getElementById("orderSearch");
  const statusFilter = document.getElementById("orderStatusFilter");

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

  function updateSummary() {
    const total = allOrders.length;
    const newCount = allOrders.filter(o => o.status === "new").length;
    const completedCount = allOrders.filter(
      o => o.status === "completed"
    ).length;

    document.getElementById("totalOrders").textContent = total;
    document.getElementById("newOrders").textContent = newCount;
    document.getElementById("completedOrders").textContent = completedCount;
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
      ].join(" ").toLowerCase();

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
        " | کل رقم: Rs. " + safeText(order.totalAmount);

      const note = document.createElement("p");
      note.textContent = order.customerNote
        ? "نوٹ: " + safeText(order.customerNote)
        : "";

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
        try {
          saveButton.disabled = true;

          await db.collection("orders")
            .doc(order.id)
            .update({
              status: select.value,
              updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

          order.status = select.value;
          updateSummary();
          renderOrders();
          showMessage("آرڈر کا اسٹیٹس محفوظ ہوگیا۔");
        } catch (error) {
          console.error(error);
          showMessage("اسٹیٹس محفوظ نہیں ہوسکا۔", true);
          saveButton.disabled = false;
        }
      });

      statusLabel.appendChild(select);

      card.appendChild(heading);
      card.appendChild(details);
      card.appendChild(address);
      card.appendChild(quantity);
      card.appendChild(note);
      card.appendChild(statusLabel);
      card.appendChild(saveButton);

      ordersList.appendChild(card);
    });
  }

  async function loadOrders() {
    try {
      showMessage("آرڈرز لوڈ ہو رہے ہیں...");

      const snapshot = await db.collection("orders").get();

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
      console.error(error);
      showMessage("آرڈرز لوڈ نہیں ہوسکے۔ Firebase Rules چیک کریں۔", true);
    }
  }

  if (!auth || !db) {
    showMessage("Firebase کنکشن دستیاب نہیں۔", true);
    return;
  }

  auth.onAuthStateChanged(async function (user) {
    if (!user) {
      window.location.href = "admin-login.html";
      return;
    }

    try {
      const adminDoc = await db.collection("admins")
        .doc(user.uid).get();

      if (!adminDoc.exists || adminDoc.data().active !== true) {
        await auth.signOut();
        window.location.href = "admin-login.html";
        return;
      }

      await loadOrders();

    } catch (error) {
      console.error(error);
      showMessage("ایڈمن کی تصدیق نہیں ہوسکی۔", true);
    }
  });

  searchInput?.addEventListener("input", renderOrders);
  statusFilter?.addEventListener("change", renderOrders);
});

