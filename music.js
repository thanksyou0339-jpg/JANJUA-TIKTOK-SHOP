
/* =========================================
   JANJUA TIKTOK SHOP
   Admin Music Management
   External MP3 URL - No Firebase Storage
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

  function showMessage(text, error = false) {
    if (message) {
      message.textContent = text;
      message.style.color = error ? "#ff7777" : "#20c997";
    }
  }

  // پرانے File Input کو URL Input میں تبدیل کریں
  if (fileInput) {
    fileInput.type = "url";
    fileInput.accept = "";
    fileInput.placeholder = "MP3 کا مکمل لنک یہاں پیسٹ کریں";
  }

  // MP3 لنک چیک کریں
  function isValidAudioUrl(value) {
    try {
      const url = new URL(value);

      return (
        (url.protocol === "https:" || url.protocol === "http:") &&
        /\.(mp3)(\?.*)?$/i.test(url.pathname + url.search)
      );
    } catch {
      return false;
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
    audio.preload = "none";
    audio.src = music.fileUrl || "";

    const status = document.createElement("p");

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
            active: newStatus,
            updatedAt:
              firebase.firestore.FieldValue.serverTimestamp()
          });

        music.active = newStatus;
        updateButton();

        showMessage("میوزک کا اسٹیٹس تبدیل ہوگیا۔");

      } catch (error) {
        console.error("Music status error:", error);

        showMessage(
          "میوزک کا اسٹیٹس تبدیل نہیں ہوسکا۔",
          true
        );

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

  // تمام میوزک لوڈ کریں
  async function loadMusic() {

    if (!musicList) return;

    musicList.textContent = "میوزک لوڈ ہو رہا ہے...";

    try {
      const snapshot = await db
        .collection("tiktokMusic")
        .get();

      musicList.innerHTML = "";

      if (snapshot.empty) {
        musicList.textContent = "ابھی کوئی میوزک شامل نہیں کیا گیا۔";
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

  // بیرونی MP3 لنک محفوظ کریں
  async function uploadMusic(event) {

    event.preventDefault();

    const musicName = nameInput.value.trim();
    const fileUrl = fileInput.value.trim();

    if (!musicName || !fileUrl) {
      showMessage("میوزک کا نام اور MP3 لنک درج کریں۔", true);
      return;
    }

    if (!isValidAudioUrl(fileUrl)) {
      showMessage(
        "درست MP3 لنک درج کریں جو .mp3 پر ختم ہوتا ہو۔",
        true
      );
      return;
    }

    try {
      uploadButton.disabled = true;
      uploadButton.textContent = "محفوظ ہو رہا ہے...";

      showMessage("میوزک محفوظ ہو رہا ہے...");

      await db.collection("tiktokMusic").add({
        name: musicName,
        fileUrl: fileUrl,
        active: true,
        createdAt:
          firebase.firestore.FieldValue.serverTimestamp()
      });

      form.reset();

      if (preview) {
        preview.pause();
        preview.removeAttribute("src");
        preview.load();
      }

      showMessage("میوزک کا لنک کامیابی سے محفوظ ہوگیا۔");

      await loadMusic();

    } catch (error) {
      console.error("Music save error:", error);

      showMessage(
        "میوزک محفوظ نہیں ہوسکا۔ Firebase Rules چیک کریں۔",
        true
      );

    } finally {
      uploadButton.disabled = false;
      uploadButton.textContent = "میوزک محفوظ کریں";
    }
  }

  // MP3 لنک کا پری ویو
  fileInput?.addEventListener("input", function () {

    const url = fileInput.value.trim();

    if (!preview) return;

    preview.pause();
    preview.removeAttribute("src");

    if (!url) {
      preview.load();
      return;
    }

    if (!isValidAudioUrl(url)) {
      showMessage("درست MP3 لنک درج کریں۔", true);
      preview.load();
      return;
    }

    preview.src = url;
    preview.load();

    showMessage("میوزک پری ویو کے لیے تیار ہے۔");
  });

  // Firebase اور Admin تصدیق
  try {
    await window.ShopApp.initFirebase();

    auth = window.ShopApp.auth;
    db = window.ShopApp.db;

    if (!auth || !db) {
      showMessage("Firebase کنکشن دستیاب نہیں۔", true);
      return;
    }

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

        await loadMusic();

      } catch (error) {
        console.error("Admin verification error:", error);

        showMessage("ایڈمن کی تصدیق نہیں ہوسکی۔", true);
      }
    });

    form?.addEventListener("submit", uploadMusic);

  } catch (error) {
    console.error("Firebase initialization error:", error);

    showMessage("Firebase کنکشن قائم نہیں ہوسکا۔", true);
  }

});

console.log("TikTok Shop Music Management Ready");
