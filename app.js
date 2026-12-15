const PRESET_AVATARS = [
  "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#00897b"/><circle cx="40" cy="30" r="14" fill="#ffffff"/><path d="M16 70c2-14 14-20 24-20s22 6 24 20" fill="#ffffff"/></svg>`
    ),
  "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#1e88e5"/><circle cx="40" cy="30" r="14" fill="#ffe082"/><path d="M16 70c2-14 14-20 24-20s22 6 24 20" fill="#ffe082"/></svg>`
    ),
  "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#43a047"/><polygon points="40,14 64,62 16,62" fill="#ffffff"/></svg>`
    ),
  "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#6d4c41"/><circle cx="40" cy="40" r="22" fill="#ffcc80"/><circle cx="33" cy="36" r="3" fill="#3e2723"/><circle cx="47" cy="36" r="3" fill="#3e2723"/><path d="M32 47q8 7 16 0" stroke="#3e2723" stroke-width="3" fill="none"/></svg>`
    )
];

document.addEventListener("DOMContentLoaded", () => {
  initProfile();
  initCountdown();
  initCalorieCalculator();
  initFoodFilter();
  initContactForm();
});

// 1. Registrace profilu a avatar v localStorage
function initProfile() {
  const userArea = document.querySelector("#user-area");
  const panel = document.querySelector("#profile-panel");
  const closeBtn = document.querySelector("#close-profile");
  const form = document.querySelector("#profile-form");
  const nameInput = document.querySelector("#profile-name");
  const emailInput = document.querySelector("#profile-email");
  const uploadInput = document.querySelector("#avatar-upload");
  const previewImg = document.querySelector("#avatar-preview");
  const previewName = document.querySelector("#preview-name");
  const errorEl = document.querySelector("#profile-error");
  const logoutBtn = document.querySelector("#logout-btn");
  const welcomeBanner = document.querySelector("#welcome-banner");
  const presetButtons = document.querySelectorAll(".avatar-choice");

  if (!userArea || !panel || !form) return;

  let selectedAvatar = PRESET_AVATARS[0];

  presetButtons.forEach((btn, index) => {
    const img = document.createElement("img");
    img.src = PRESET_AVATARS[index];
    img.alt = `Avatar ${index + 1}`;
    btn.appendChild(img);

    btn.addEventListener("click", () => {
      presetButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedAvatar = PRESET_AVATARS[index];
      previewImg.src = selectedAvatar;
      uploadInput.value = "";
    });
  });

  function loadSavedProfile() {
    try {
      const raw = localStorage.getItem("fitmakro_user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function renderUserUI() {
    const user = loadSavedProfile();
    userArea.innerHTML = "";

    if (user) {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "user-pill";

      const avatar = document.createElement("img");
      avatar.src = user.avatar;
      avatar.alt = user.name;

      const label = document.createElement("span");
      label.textContent = user.name;

      pill.append(avatar, label);
      pill.addEventListener("click", () => openPanel());

      const quickLogout = document.createElement("button");
      quickLogout.type = "button";
      quickLogout.className = "btn btn-secondary";
      quickLogout.textContent = "Odhlásit";
      quickLogout.addEventListener("click", logoutUser);

      userArea.append(pill, quickLogout);

      if (welcomeBanner) {
        welcomeBanner.textContent = `Vítejte zpět, ${user.name}!`;
        welcomeBanner.hidden = false;
      }

      const contactName = document.querySelector("#name");
      const contactEmail = document.querySelector("#email");
      if (contactName && !contactName.value) contactName.value = user.name;
      if (contactEmail && !contactEmail.value && user.email) contactEmail.value = user.email;
    } else {
      const regBtn = document.createElement("button");
      regBtn.type = "button";
      regBtn.className = "btn";
      regBtn.textContent = "Registrace / Profil";
      regBtn.addEventListener("click", () => openPanel());
      userArea.appendChild(regBtn);

      if (welcomeBanner) {
        welcomeBanner.hidden = true;
      }
    }
  }

  function openPanel() {
    const user = loadSavedProfile();
    errorEl.textContent = "";

    if (user) {
      nameInput.value = user.name;
      emailInput.value = user.email || "";
      selectedAvatar = user.avatar || PRESET_AVATARS[0];
      previewImg.src = selectedAvatar;
      previewName.textContent = user.name;
      logoutBtn.hidden = false;
    } else {
      nameInput.value = "";
      emailInput.value = "";
      selectedAvatar = PRESET_AVATARS[0];
      previewImg.src = selectedAvatar;
      previewName.textContent = "Náhled profilu";
      logoutBtn.hidden = true;
    }

    panel.hidden = false;
    nameInput.focus();
  }

  function logoutUser() {
    localStorage.removeItem("fitmakro_user");
    panel.hidden = true;
    renderUserUI();
  }

  closeBtn.addEventListener("click", () => {
    panel.hidden = true;
  });

  logoutBtn.addEventListener("click", logoutUser);

  nameInput.addEventListener("input", () => {
    const val = nameInput.value.trim();
    previewName.textContent = val || "Náhled profilu";
  });

  uploadInput.addEventListener("change", () => {
    errorEl.textContent = "";
    const file = uploadInput.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      errorEl.textContent = "Vyberte prosím platný obrázek (PNG, JPG nebo WebP).";
      uploadInput.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const size = 128;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;

        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        selectedAvatar = canvas.toDataURL("image/jpeg", 0.85);
        previewImg.src = selectedAvatar;
        presetButtons.forEach((b) => b.classList.remove("active"));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    errorEl.textContent = "";

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();

    if (name.length < 2) {
      errorEl.textContent = "Přezdívka musí mít alespoň 2 znaky.";
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errorEl.textContent = "Zadejte platný e-mail nebo pole ponechte prázdné.";
      return;
    }

    const userData = {
      name,
      email,
      avatar: selectedAvatar
    };

    localStorage.setItem("fitmakro_user", JSON.stringify(userData));
    panel.hidden = true;
    renderUserUI();
  });

  previewImg.src = selectedAvatar;
  renderUserUI();
}

// 2. Odpočet času do Nového roku
function initCountdown() {
  const el = document.querySelector("#countdown");
  if (!el) return;

  function update() {
    const now = new Date();
    const nextYear = now.getFullYear() + 1;
    const target = new Date(nextYear, 0, 1, 0, 0, 0);
    const diff = target - now;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    el.textContent = `Do roku ${nextYear} zbývá: ${days} d ${hours} h ${minutes} m ${seconds} s`;
  }

  update();
  setInterval(update, 1000);
}

// 3. Kalkulačka kalorií a makroživin + uložení do localStorage
function initCalorieCalculator() {
  const form = document.querySelector("#calorie-form");
  if (!form) return;

  const resultBox = document.querySelector("#calc-result");
  const errorEl = document.querySelector("#calc-error");
  const resetBtn = document.querySelector("#reset-calc");

  const saved = localStorage.getItem("fitmakro_result");
  if (saved) {
    try {
      renderResult(JSON.parse(saved));
    } catch {
      localStorage.removeItem("fitmakro_result");
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    errorEl.textContent = "";

    const gender = document.querySelector("#gender").value;
    const age = Number(document.querySelector("#age").value);
    const weight = Number(document.querySelector("#weight").value);
    const height = Number(document.querySelector("#height").value);
    const activity = Number(document.querySelector("#activity").value);
    const goal = Number(document.querySelector("#goal").value);

    if (age < 14 || age > 100 || weight < 35 || weight > 250 || height < 120 || height > 230) {
      errorEl.textContent = "Zadejte prosím reálné hodnoty věku, hmotnosti a výšky.";
      resultBox.hidden = true;
      return;
    }

    const bmr =
      gender === "male"
        ? 10 * weight + 6.25 * height - 5 * age + 5
        : 10 * weight + 6.25 * height - 5 * age - 161;

    const totalKcal = Math.round(bmr * activity + goal);
    const protein = Math.round(weight * 1.8);
    const fat = Math.round((totalKcal * 0.25) / 9);
    const carbs = Math.max(0, Math.round((totalKcal - protein * 4 - fat * 9) / 4));

    const data = { totalKcal, protein, carbs, fat };
    localStorage.setItem("fitmakro_result", JSON.stringify(data));
    renderResult(data);
  });

  resetBtn.addEventListener("click", () => {
    localStorage.removeItem("fitmakro_result");
    resultBox.hidden = true;
    errorEl.textContent = "";
  });

  function renderResult(data) {
    document.querySelector("#res-kcal").textContent = `${data.totalKcal}`;
    document.querySelector("#res-protein").textContent = `${data.protein} g`;
    document.querySelector("#res-carbs").textContent = `${data.carbs} g`;
    document.querySelector("#res-fat").textContent = `${data.fat} g`;
    resultBox.hidden = false;
  }
}

// 4. Živé filtrování tabulky potravin
function initFoodFilter() {
  const searchInput = document.querySelector("#food-search");
  const table = document.querySelector("#food-table");
  if (!searchInput || !table) return;

  const rows = table.querySelectorAll("tbody tr");

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    rows.forEach((row) => {
      const text = row.textContent.toLowerCase();
      row.hidden = !text.includes(query);
    });
  });
}

// 5. Validace kontaktního formuláře
function initContactForm() {
  const form = document.querySelector("#contact-form");
  if (!form) return;

  const statusBox = document.querySelector("#form-status");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    statusBox.hidden = true;

    const name = document.querySelector("#name").value.trim();
    const email = document.querySelector("#email").value.trim();
    const message = document.querySelector("#message").value.trim();
    const consent = document.querySelector("#consent").checked;

    let valid = true;

    setFieldError("#err-name", "");
    setFieldError("#err-email", "");
    setFieldError("#err-message", "");
    setFieldError("#err-consent", "");

    if (name.length < 2) {
      setFieldError("#err-name", "Zadejte prosím své jméno (alespoň 2 znaky).");
      valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setFieldError("#err-email", "Zadejte platnou e-mailovou adresu.");
      valid = false;
    }

    if (message.length < 15) {
      setFieldError("#err-message", "Zpráva musí obsahovat alespoň 15 znaků.");
      valid = false;
    }

    if (!consent) {
      setFieldError("#err-consent", "Pro odeslání je nutný souhlas.");
      valid = false;
    }

    if (!valid) return;

    statusBox.textContent = `Děkujeme, ${name}! Váš dotaz byl úspěšně zkontrolován a odeslán.`;
    statusBox.hidden = false;
    form.reset();
  });

  function setFieldError(selector, text) {
    const el = document.querySelector(selector);
    if (el) el.textContent = text;
  }
}