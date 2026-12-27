
import { toggleDescription } from "./main.js";
import { prepareModalForm } from "./main.js";

//felugró ablak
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


//Űrlap elemek a szolgáltatások oldalon
export function bindQuoteFormEvents(
  form,
  { onServicesChange, onLanguagesChange, onPayrollChange, onSubmit } = {}
) {
  if (!form) return () => {};

  const services = [...form.querySelectorAll('input[name="services[]"]')];
  const languages = [...form.querySelectorAll('input[name="languages[]"]')];
  const payroll = form.querySelector("#payroll");

  const handleServices = () => onServicesChange?.(services);
  const handleLanguages = () => onLanguagesChange?.(languages);
  const handlePayroll = () => onPayrollChange?.(payroll);
  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit?.(event, form);
  };

  services.forEach((cb) => cb.addEventListener("change", handleServices));
  languages.forEach((cb) => cb.addEventListener("change", handleLanguages));
  payroll?.addEventListener("change", handlePayroll);
  form.addEventListener("submit", handleSubmit);

  return () => {
    services.forEach((cb) => cb.removeEventListener("change", handleServices));
    languages.forEach((cb) => cb.removeEventListener("change", handleLanguages));
    payroll?.removeEventListener("change", handlePayroll);
    form.removeEventListener("submit", handleSubmit);
  };
}