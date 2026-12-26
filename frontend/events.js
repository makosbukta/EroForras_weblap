import { toggleDescription, prepareModalForm } from "./logika.js";

export function initServicesEvents({ onOpenModal } = {}) {
  const modalEl = document.getElementById("serviceModal");
  const formEl = document.getElementById("emptyServiceForm");
  const openBtn = document.getElementById("openQuoteModalBtn");
  const bsModal = window.bootstrap?.Modal?.getOrCreateInstance(modalEl);

  const listeners = {
    toggle: [],
    open: [],
  };

  // 5 alcím lenyitása / becsukása
  document.querySelectorAll(".subtitle-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("aria-controls");
      const descEl = targetId ? document.getElementById(targetId) : null;
      if (!descEl) return;

      const isOpen = toggleDescription(btn, descEl);
      listeners.toggle.forEach((fn) => fn({ targetId, isOpen }));
    });
  });

  // 1 központi ajánlatkérő gomb
  if (openBtn) {
    openBtn.addEventListener("click", () => {
      prepareModalForm(formEl, "arajanlatkeres");
      bsModal?.show();

      listeners.open.forEach((fn) => fn({ form: formEl }));
      onOpenModal?.({ form: formEl });
    });
  }

  return {
    on(eventName, cb) {
      if (listeners[eventName]) listeners[eventName].push(cb);
    },
  };
}