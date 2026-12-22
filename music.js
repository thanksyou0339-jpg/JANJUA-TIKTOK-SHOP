/* =========================================
   JANJUA TIKTOK SHOP
   Admin Music Management
========================================= */

document.addEventListener("DOMContentLoaded", async function () {

  const form = document.getElementById("musicUploadForm");
  const nameInput = document.getElementById("musicName");
  const fileInput = document.getElementById("musicFile");
  const uploadButton = document.getElementById("uploadMusicBtn");
  const message = document.getElementById("musicUploadMessage");
  const musicList = document.getElementById("musicList");
  const preview = document.getElementById("musicPreview");

  let auth = null;
  let db = null;
  let storage = null;

  function showMessage(text, error = false) {
    if (message) {
      message.textContent = text;
      message.style.color = error ? "#ff7777" : "#20c997";
    }
  }

  // میوزک کارڈ بنائیں
  function createMusicCard(music) {

    const card = document.createElement("div");
    card.className = "music-card";

    const title = document.createElement("h3");
    title.textContent = music.name || "بغیر نام کا میوزک";

    const audio = document.createElement("audio");
    audio.controls = true;
    audio.src = music.fileUrl || "";
    audio.preload = "none";

    const status = document.createElement("p");
    status.textContent = music.active ? "فعال" : "غیر فعال";

    const toggleButton = document.createElement("button");
    toggleButton.type = "button";

    function updateButton() {
      toggleButton.textContent = music.active
        ? "غیر فعال کریں"
        : "فعال کریں";

      status.textContent = music.active ? "فعال" : "غیر فعال";
    }

    updateButton();

    toggleButton.addEventListener("click", async function () {

      try {
        toggleButton.disabled = true;

        const newStatus = !music.active;

        await db.collection("tiktokMusic")
          .doc(music.id)
          .update({
            active: newStatus
          });

        music.active = newStatus;
        updateButton();

        showMessage("میوزک کا اسٹیٹس تبدیل ہوگیا۔");

      } catch (error) {
        console.error("Music status error:", error);
        showMessage("میوزک کا اسٹیٹس تبدیل نہیں ہوسکا۔", true);

      } finally {
        toggleButton.disabled = false;
      }
    });

    card.appendChild(title);
    card.appendChild(audio);
    card.appendChild(status);
    card.appendChild(toggleButton);

    return card;
  }

  // تمام TikTok میوزک لوڈ کریں
  async function loadMusic() {

    if (!musicList) return;

    musicList.textContent = "میوزک لوڈ ہو رہا ہے...";

    try {

      const snapshot = await db
        .collection("tiktokMusic")
        .get();

      musicList.innerHTML = "";

      if (snapshot.empty) {
        musicList.textContent = "ابھی کوئی میوزک اپلوڈ نہیں ہوا۔";
        return;
      }

      const tracks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      tracks.sort((a, b) => {

        const dateA = a.createdAt?.toDate
          ? a.createdAt.toDate().getTime()
          : 0;

        const dateB = b.createdAt?.toDate
          ? b.createdAt.toDate().getTime()
          : 0;

        return dateB - dateA;
      });

      tracks.forEach(music => {
        musicList.appendChild(createMusicCard(music));
      });

    } catch (error) {

      console.error("Music loading error:", error);

      musicList.textContent =
        "میوزک لوڈ نہیں ہوسکا۔ Firebase Rules چیک کریں۔";
    }
  }

  // MP3 اپلوڈ کریں
  async function uploadMusic(event) {

    event.preventDefault();

    const musicName = nameInput.value.trim();
    const file = fileInput.files[0];

    if (!musicName || !file) {
      showMessage("میوزک کا نام اور MP3 فائل منتخب کریں۔", true);
      return;
    }

    const isMP3 =
      file.type === "audio/mpeg" ||
      /\.mp3$/i.test(file.name);

    if (!isMP3) {
      showMessage("صرف MP3 فائل اپلوڈ کریں۔", true);
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      showMessage("فائل 15 MB سے چھوٹی ہونی چاہیے۔", true);
      return;
    }

    try {

      uploadButton.disabled = true;
      uploadButton.textContent = "اپلوڈ ہو رہا ہے...";

      showMessage("میوزک اپلوڈ ہو رہا ہے...");

      const safeName = file.name.replace(
        /[^a-zA-Z0-9._-]/g,
        "_"
      );

      // الگ TikTok Shop Storage فولڈر
      const filePath =
        "tiktok-shop-music/" + Date.now() + "_" + safeName;

      const fileRef = storage.ref().child(filePath);

      await fileRef.put(file, {
        contentType: "audio/mpeg"
      });

      const fileUrl = await fileRef.getDownloadURL();

      // الگ TikTok Shop Firestore collection
      await db.collection("tiktokMusic").add({

        name: musicName,
        fileUrl: fileUrl,
        filePath: filePath,
        active: true,

        createdAt:
          window.firebaseApp.firestore.FieldValue.serverTimestamp()

      });

      form.reset();

      if (preview) {
        preview.pause();
        preview.removeAttribute("src");
        preview.load();

        if (preview.dataset.objectUrl) {
          URL.revokeObjectURL(preview.dataset.objectUrl);
          delete preview.dataset.objectUrl;
        }
      }

      showMessage("میوزک کامیابی سے اپلوڈ ہوگیا۔");

      await loadMusic();

    } catch (error) {

      console.error("Music upload error:", error);

      showMessage(
        "اپلوڈ ناکام ہوگیا۔ Firebase Storage Rules چیک کریں۔",
        true
      );

    } finally {

      uploadButton.disabled = false;
      uploadButton.textContent = "میوزک اپلوڈ کریں";

    }
  }

  // Firebase کنکشن
  try {

    if (window.ShopApp?.initFirebase) {
      await window.ShopApp.initFirebase();
    } else {
      await window.firebaseReady;
    }

    auth = window.ShopApp?.auth || window.firebaseAuth;
    db = window.ShopApp?.db || window.firebaseDB;
    storage = window.ShopApp?.storage || window.firebaseStorage;

    if (!auth || !db || !storage) {
      showMessage("Firebase کنکشن دستیاب نہیں۔", true);
      return;
    }

    // ایڈمن کی تصدیق
    auth.onAuthStateChanged(async function (user) {

      if (!user) {
        window.location.replace("admin-login.html");
        return;
      }

      try {

        // نئی TikTok Admin collection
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

        await loadMusic();

      } catch (error) {

        console.error("Admin verification error:", error);

        showMessage("ایڈمن کی تصدیق نہیں ہوسکی۔", true);
      }
    });

    form?.addEventListener("submit", uploadMusic);

    // اپلوڈ سے پہلے میوزک سنیں
    fileInput?.addEventListener("change", function () {

      const file = fileInput.files[0];

      if (!file || !preview) return;

      if (
        file.type !== "audio/mpeg" &&
        !/\.mp3$/i.test(file.name)
      ) {

        showMessage("صرف MP3 فائل منتخب کریں۔", true);

        fileInput.value = "";
        preview.pause();
        preview.removeAttribute("src");
        preview.load();

        return;
      }

      preview.pause();

      if (preview.dataset.objectUrl) {
        URL.revokeObjectURL(preview.dataset.objectUrl);
      }

      const objectUrl = URL.createObjectURL(file);

      preview.dataset.objectUrl = objectUrl;
      preview.src = objectUrl;
      preview.load();

      showMessage("میوزک پری ویو کے لیے تیار ہے۔");

    });

  } catch (error) {

    console.error("Firebase initialization error:", error);

    showMessage("Firebase کنکشن قائم نہیں ہوسکا۔", true);
  }

});

console.log("TikTok Shop Admin Music Management Ready");
