let selectedServices = [];

function initCalculator() {
  console.log("🔧 Calculator initialized");

  const checkboxes = document.querySelectorAll(".service-checkbox");
  const ctaButton = document.querySelector(".calculator-cta");

  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", updateCalculator);
  });

  if (ctaButton) {
    ctaButton.addEventListener("click", openContactWithServices);
  }

  renderSelectedServices();
}

function updateCalculator() {
  const checkboxes = document.querySelectorAll(".service-checkbox");
  selectedServices = [];

  checkboxes.forEach((checkbox) => {
    const card = checkbox.closest(".service-card");

    if (checkbox.checked) {
      card.classList.add("selected");

      const service = card.dataset.service;
      const priceMin = parseInt(card.dataset.priceMin);
      const priceMax = parseInt(card.dataset.priceMax);
      const unit = card.dataset.unit;

      selectedServices.push({
        name: service,
        priceMin,
        priceMax,
        unit,
        area: unit === "m²" ? 20 : 1,
      });
    } else {
      card.classList.remove("selected");
    }
  });

  renderSelectedServices();
  calculateTotal();
}

function renderSelectedServices() {
  const container = document.getElementById("selected-services");

  if (!container) {
    console.warn("⚠️ Element #selected-services not found");
    return;
  }

  if (selectedServices.length === 0) {
    const emptyText =
      window.translations["calculator.empty"] || "Geen diensten geselecteerd";
    container.innerHTML = `<p class="empty-message">${emptyText}</p>`;
    return;
  }

  container.innerHTML = selectedServices
    .map((service, index) => {
      const name =
        window.translations[`services.${service.name}`] || service.name;
      const priceMin = service.priceMin * (service.area || 1);
      const priceMax = service.priceMax * (service.area || 1);
      const price =
        service.unit === "project"
          ? `€${service.priceMin}-${service.priceMax}`
          : `€${priceMin}-${priceMax}`;

      const areaInput =
        service.unit === "m²"
          ? `
        <div class="area-input-container">
          <span class="area-input-label">${
            window.translations["calculator.areaLabel"] || "Oppervlakte:"
          }</span>
          <input 
            type="number" 
            class="area-input" 
            value="${service.area}" 
            min="1" 
            max="500"
            data-index="${index}"
            onchange="updateServiceArea(${index}, this.value)"
          />
          <span class="area-unit">m²</span>
        </div>
      `
          : "";

      return `
      <div class="selected-item">
        <div style="flex: 1;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span class="selected-item-name">${name}</span>
            <span class="selected-item-price">${price}</span>
          </div>
          ${areaInput}
        </div>
      </div>
    `;
    })
    .join("");
}

function updateServiceArea(index, value) {
  const area = parseInt(value) || 1;
  if (selectedServices[index]) {
    selectedServices[index].area = Math.max(1, Math.min(500, area));
    renderSelectedServices();
    calculateTotal();
  }
}

window.updateServiceArea = updateServiceArea;

function calculateTotal() {
  let totalMin = 0;
  let totalMax = 0;

  selectedServices.forEach((service) => {
    const area = service.area || 1;
    totalMin += service.priceMin * area;
    totalMax += service.priceMax * area;
  });

  const totalElement = document.querySelector(".total-price");
  if (totalElement) {
    totalElement.textContent =
      selectedServices.length > 0 ? `€${totalMin}-${totalMax}` : "€0";
  }
}

function updateCalculatorTranslations() {
  console.log("🔄 Updating calculator translations");
  renderSelectedServices();
}

function showPriceDisclaimerModal(onConfirm) {
  const msg = {
    title:
      window.translations["modals.priceDisclaimer.title"] ||
      "💰 Prijsinformatie",
    text:
      window.translations["modals.priceDisclaimer.text"] ||
      "Let op: Alle getoonde prijzen zijn voorlopig en kunnen variëren afhankelijk van de specifieke vereisten van uw project.",
    confirm:
      window.translations["modals.priceDisclaimer.confirm"] ||
      "Begrepen, doorgaan",
    cancel: window.translations["modals.priceDisclaimer.cancel"] || "Annuleren",
  };

  const modal = document.createElement("div");
  modal.className = "warning-modal price-disclaimer-modal";
  modal.innerHTML = `
    <div class="warning-modal-content">
      <div class="warning-icon">💡</div>
      <h2>${msg.title}</h2>
      <p>${msg.text}</p>
      <div class="modal-buttons">
        <button class="modal-btn modal-btn-cancel">${msg.cancel}</button>
        <button class="modal-btn modal-btn-confirm">${msg.confirm}</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  setTimeout(() => modal.classList.add("show"), 10);

  modal.querySelector(".modal-btn-confirm").addEventListener("click", () => {
    modal.classList.remove("show");
    setTimeout(() => {
      modal.remove();
      if (onConfirm) onConfirm();
    }, 300);
  });

  modal.querySelector(".modal-btn-cancel").addEventListener("click", () => {
    modal.classList.remove("show");
    setTimeout(() => modal.remove(), 300);
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.classList.remove("show");
      setTimeout(() => modal.remove(), 300);
    }
  });
}

function openContactWithServices() {
  if (selectedServices.length === 0) {
    showWarningModal();
    return;
  }

  showPriceDisclaimerModal(() => {
    const modal = document.getElementById("contactModal");
    if (modal && typeof openModal === "function") {
      openModal(modal);

      const messageField = modal.querySelector('textarea[name="message"]');
      if (messageField) {
        const serviceDetails = selectedServices
          .map((s) => {
            const name = window.translations[`services.${s.name}`] || s.name;
            const area = s.unit === "m²" ? ` (${s.area}m²)` : "";
            return `${name}${area}`;
          })
          .join(", ");

        const template =
          window.translations["contact.messageTemplate"] ||
          "Ik ben geïnteresseerd in: {services}";
        messageField.value = template.replace("{services}", serviceDetails);
      }
    }
  });
}

function showWarningModal() {
  const msg = {
    title:
      window.translations["modals.noServices.title"] ||
      "Geen diensten geselecteerd",
    text:
      window.translations["modals.noServices.text"] ||
      "Selecteer eerst de diensten waarin u geïnteresseerd bent voordat u een offerte aanvraagt.",
    button: window.translations["modals.noServices.button"] || "Begrepen",
  };

  const modal = document.createElement("div");
  modal.className = "warning-modal";
  modal.innerHTML = `
    <div class="warning-modal-content">
      <div class="warning-icon">⚠️</div>
      <h2>${msg.title}</h2>
      <p>${msg.text}</p>
      <button class="warning-modal-close">${msg.button}</button>
    </div>
  `;

  document.body.appendChild(modal);
  setTimeout(() => modal.classList.add("show"), 10);

  modal.querySelector(".warning-modal-close").addEventListener("click", () => {
    modal.classList.remove("show");
    setTimeout(() => modal.remove(), 300);
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.classList.remove("show");
      setTimeout(() => modal.remove(), 300);
    }
  });
}

window.updateCalculatorTranslations = updateCalculatorTranslations;

document.addEventListener("DOMContentLoaded", initCalculator);
