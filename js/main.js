const langs = ["nl", "en", "ua", "ru"];
let currentLang = localStorage.getItem("lang") || "nl";
window.translations = {};
window.currentLang = currentLang;

async function loadTranslations(lang) {
  try {
    const res = await fetch(`data/${lang}.json`);
    window.translations = await res.json();

    document.querySelectorAll("[data-key]").forEach((el) => {
      const key = el.dataset.key;
      if (window.translations[key]) {
        if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
          el.placeholder = window.translations[key];
        } else {
          el.textContent = window.translations[key];
        }
      }
    });

    document.querySelector("html").lang = lang;
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });

    if (typeof renderProjects === "function") {
      renderProjects();
    }
    if (typeof updateCalculatorTranslations === "function") {
      updateCalculatorTranslations();
    }
  } catch (error) {
    console.error("Error loading translations:", error);
  }
}

document.querySelectorAll(".lang-btn, .mobile-lang button").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentLang = btn.dataset.lang;
    window.currentLang = currentLang;
    localStorage.setItem("lang", currentLang);
    loadTranslations(currentLang);
  });
});

loadTranslations(currentLang);

const contactModal = document.getElementById("contactModal");
const projectModal = document.getElementById("projectModal");
const mobileMenu = document.getElementById("mobileMenu");

window.contactModal = contactModal;
window.projectModal = projectModal;

document.querySelectorAll(".cta-btn, .mobile-cta").forEach((btn) => {
  btn.addEventListener("click", () => {
    openModal(contactModal);
    closeMenu();
  });
});

document.querySelectorAll(".close-modal").forEach((btn) => {
  btn.addEventListener("click", () => {
    closeModal(contactModal);
    closeModal(projectModal);
  });
});

document.querySelectorAll(".modal-overlay").forEach((overlay) => {
  overlay.addEventListener("click", () => {
    closeModal(contactModal);
    closeModal(projectModal);
  });
});

function openModal(modal) {
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeModal(modal) {
  modal.classList.add("hidden");
  document.body.style.overflow = "";
}

window.closeModal = closeModal;

document.querySelector(".hamburger").addEventListener("click", () => {
  mobileMenu.classList.remove("hidden");
});

document.querySelector(".close-menu").addEventListener("click", closeMenu);

document.querySelectorAll(".mobile-nav a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

function closeMenu() {
  mobileMenu.classList.add("hidden");
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});
