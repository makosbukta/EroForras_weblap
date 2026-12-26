import { toggleSubtitle, loadFormTemplate, getFormPayload } from "../logic/quoteLogic.js";

export function initQuoteEvents({ onSubmit } = {}) {
  const modalEl = document.getElementById("quoteModal");
  const modalBody = document.getElementById("quoteModalBody");
  const template = document.getElementById("quoteFormTemplate");
  const bsModal = window.bootstrap?.Modal?.getOrCreateInstance(modalEl);

  let activeContext = null;
  let activeForm = null;

  document.querySelectorAll(".subtitle-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.getAttribute("aria-controls"));
      if (target) toggleSubtitle(btn, target);
    });
  });

  document.querySelectorAll("[data-quote-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeContext = btn.dataset.context || "altalanos";
      activeForm = loadFormTemplate(template, modalBody, activeContext);

      const submitBtn = activeForm?.querySelector('button[type="submit"]');
      submitBtn?.addEventListener("click", (e) => {
        e.preventDefault();
        const payload = getFormPayload(activeForm, activeContext);
        onSubmit?.(payload, activeForm);
      });

      bsModal?.show();
    });
  });

  return {
    closeModal: () => bsModal?.hide(),
  };
}