/**
 * Szolgáltatási oldal fő eseményei (alcím lenyitás + modal megnyitás).
 */
export function initServicesEvents({
  onToggleSubtitle,
  onOpenQuoteModal,
} = {}) {
  const openBtn = document.getElementById("openQuoteModalBtn");
  const subtitleButtons = [...document.querySelectorAll(".subtitle-toggle")];

  const listeners = {
    toggle: [],
    open: [],
  };

  // 5 alcím lenyitása / becsukása
  subtitleButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("aria-controls");
    const descEl = targetId ? document.getElementById(targetId) : null;
    if (!descEl) return;

    const isOpen = onToggleSubtitle
      ? onToggleSubtitle({ button: btn, descEl, targetId })
      : !descEl.classList.contains("d-none");

    const detail = { button: btn, descEl, targetId, isOpen };
    listeners.toggle.forEach((fn) => fn(detail));
  });
});

  // 1 központi ajánlatkérő gomb
  if (openBtn) {
    openBtn.addEventListener("click", () => {
      const detail = { button: openBtn, serviceKey: "arajanlatkeres" };
      onOpenQuoteModal?.(detail);
      listeners.open.forEach((fn) => fn(detail));
    });
  }

  return {
    on(eventName, cb) {
      if (listeners[eventName]) listeners[eventName].push(cb);
    },
  };
}

/**
 * Ajánlatkérő űrlap mező- és beküldés-eseményei.
 */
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