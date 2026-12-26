import { toggleDescription, prepareModalForm } from "../logic/servicesLogic.js";

export function initServicesEvents({ onOpenModal } = {}) {
  const modalEl = document.getElementById("serviceModal");
  const formEl = document.getElementById("emptyServiceForm");
  const bsModal = window.bootstrap?.Modal?.getOrCreateInstance(modalEl);

  const listeners = {
    toggle: [],
    open: [],
  };

  document.querySelectorAll(".subtitle-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("aria-controls");
      const descEl = targetId ? document.getElementById(targetId) : null;
      if (!descEl) return;

      const isOpen = toggleDescription(btn, descEl);
      listeners.toggle.forEach((fn) => fn({ targetId, isOpen }));
    });
  });

  document.querySelectorAll("[data-modal-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const serviceKey = btn.dataset.modalOpen || "";
      prepareModalForm(formEl, serviceKey);
      bsModal?.show();

      listeners.open.forEach((fn) => fn({ serviceKey, form: formEl }));
      onOpenModal?.({ serviceKey, form: formEl });
    });
  });

  return {
    on(eventName, cb) {
      if (listeners[eventName]) listeners[eventName].push(cb);
    },
  };
}