document.querySelectorAll(".contact-form").forEach((form) => {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = form.querySelector('input[name="name"]').value;
    const email = form.querySelector('input[name="email"]').value;
    const phone = form.querySelector('input[name="phone"]').value;
    const message = form.querySelector('textarea[name="message"]').value;

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;

    const sendingText = window.translations?.["form.sending"] || "Verzenden...";
    submitBtn.textContent = sendingText;

    try {
      await emailjs.send("", "", {
        from_name: name,
        from_email: email,
        phone: phone,
        message: message,
      });

      form.reset();
      if (typeof closeModal === "function" && window.contactModal) {
        closeModal(window.contactModal);
      }

      showSuccessModal();
    } catch (error) {
      console.error("Error sending email:", error);
      const errorMsg =
        window.translations?.["form.error"] ||
        "Er is iets misgegaan. Probeer het later opnieuw. ❌";
      alert(errorMsg);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });
});

function showSuccessModal() {
  const msg = {
    title: window.translations?.["form.success.title"] || "Bedankt!",
    text:
      window.translations?.["form.success.text"] ||
      "Uw bericht is succesvol verzonden. We nemen zo snel mogelijk contact met u op.",
    button: window.translations?.["form.success.button"] || "Sluiten",
  };

  const modal = document.createElement("div");
  modal.className = "success-modal";
  modal.innerHTML = `
    <div class="success-modal-content">
      <div class="success-icon">✅</div>
      <h2>${msg.title}</h2>
      <p>${msg.text}</p>
      <button class="success-modal-close">${msg.button}</button>
    </div>
  `;

  document.body.appendChild(modal);

  setTimeout(() => modal.classList.add("show"), 10);

  modal.querySelector(".success-modal-close").addEventListener("click", () => {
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
