
document.addEventListener("DOMContentLoaded", function () {
  const auth = window.firebaseAuth;
  const db = window.firebaseDB;
  const storage = window.firebaseStorage;

  const form = document.getElementById("musicUploadForm");
  const nameInput = document.getElementById("musicName");
  const fileInput = document.getElementById("musicFile");
  const uploadButton = document.getElementById("uploadMusicBtn");
  const message = document.getElementById("musicUploadMessage");
  const musicList = document.getElementById("musicList");
  const preview = document.getElementById("musicPreview");

  function showMessage(text, error = false) {
    if (message) {
      message.textContent = text;
      message.style.color = error ? "#ff7777" : "#20c997";
    }
  }

  function createMusicCard(music) {
    const card = document.createElement("div");
    card.className = "music-card";

    const title = document.createElement("h3");
    title.textContent = music.name || "بغیر نام کا میوزک";

    const audio = document.createElement("audio");
    audio.controls = true;
    audio.src = music.fileUrl;
    audio.preload = "none";

    const status = document.createElement("p");
    status.textContent = music.active ? "فعال" : "غیر فعال";

    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.textContent = music.active
      ? "غیر فعال کریں"
      : "فعال کریں";

    toggleButton.addEventListener("click", async function () {
      try {
        toggleButton.disabled = true;

        await db.collection("music").doc(music.id).update({
          active: !music.active
        });

        music.active = !music.active;
        status.textContent = music.active ? "فعال" : "غیر فعال";
        toggleButton.textContent = music.active
          ? "غیر فعال کریں"
          : "فعال کریں";

        showMessage("میوزک کا اسٹیٹس تبدیل ہوگیا۔");
      } catch (error) {
        console.error(error);
        showMessage("اسٹیٹس تبدیل نہیں ہوسکا۔", true);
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

  async function loadMusic() {
    if (!musicList) return;

    musicList.textContent = "میوزک لوڈ ہو رہا ہے...";

    try {
      const snapshot = await db.collection("music").get();

      musicList.innerHTML = "";

      if (snapshot.empty) {
        musicList.textContent = "ابھی کوئی میوزک اپ لوڈ نہیں ہوا۔";
        return;
      }

      snapshot.docs.forEach(doc => {
        const music = {
          id: doc.id,
          ...doc.data()
        };

        musicList.appendChild(createMusicCard(music));
      });
    } catch (error) {
      console.error(error);
      musicList.textContent = "میوزک لوڈ نہیں ہوسکا۔";
    }
  }

  async function uploadMusic(event) {
    event.preventDefault();

    const userName = nameInput.value.trim();
    const file = fileInput.files[0];

    if (!userName || !file) {
      showMessage("میوزک کا نام اور MP3 فائل منتخب کریں۔", true);
      return;
    }

    if (!file.type.startsWith("audio/")) {
      showMessage("براہ کرم آڈیو فائل منتخب کریں۔", true);
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      showMessage("فائل 15 MB سے چھوٹی ہونی چاہیے۔", true);
      return;
    }

    try {
      uploadButton.disabled = true;
      showMessage("میوزک اپ لوڈ ہو رہا ہے...");

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath =
        "shop-music/" + Date.now() + "_" + safeName;

      const fileRef = storage.ref().child(filePath);

      await fileRef.put(file);

      const fileUrl = await fileRef.getDownloadURL();

      await db.collection("music").add({
        name: userName,
        fileUrl: fileUrl,
        filePath: filePath,
        active: true,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      form.reset();

      if (preview) {
        preview.pause();
        preview.removeAttribute("src");
        preview.load();
      }

      showMessage("میوزک کامیابی سے اپ لوڈ ہوگیا۔");
      await loadMusic();

    } catch (error) {
      console.error(error);
      showMessage("اپ لوڈ ناکام ہوگیا۔ Firebase Storage Rules چیک کریں۔", true);
    } finally {
      uploadButton.disabled = false;
    }
  }

  if (!auth || !db || !storage) {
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

      await loadMusic();

    } catch (error) {
      console.error(error);
      showMessage("ایڈمن کی تصدیق نہیں ہوسکی۔", true);
    }
  });

  form?.addEventListener("submit", uploadMusic);

  fileInput?.addEventListener("change", function () {
    const file = fileInput.files[0];

    if (file && preview) {
      preview.src = URL.createObjectURL(file);
    }
  });
});

