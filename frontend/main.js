import { initServicesEvents, bindQuoteFormEvents } from "./events.js";
import { kuldArajanlatot } from "./kliens.js";

// ============================================================================
// DOM elemek (szolgáltatások oldal & modal)
// ============================================================================
// const modalEl = document.getElementById("serviceModal");          // Felugró ablak konténer
// const formEl = document.getElementById("emptyServiceForm");        // Üres / dinamikus modal űrlap
// const openBtn = document.getElementById("openQuoteModalBtn");      // Központi ajánlatkérő gomb
// const subtitleButtons = document.querySelectorAll(".subtitle-toggle"); // 5 lenyitható alcím gomb
// [quote.js] Referencia-elemek (a tényleges lekérdezés az initQuoteForm-ban történik, hogy dinamikus formnál is működjön):
// const quoteForm = document.getElementById("quoteForm");
// const services = quoteForm?.querySelectorAll('input[name="services[]"]');
// const languages = quoteForm?.querySelectorAll('input[name="languages[]"]');
// const payroll = document.getElementById("payroll");
// const payslipCount = document.getElementById("payslipCount");

const modalEl = document.getElementById("serviceModal");
const bsModal = modalEl
  ? window.bootstrap?.Modal?.getOrCreateInstance(modalEl)
  : null;

// ============================================================================
// UI segédfüggvények (szolgáltatások oldal)
// ============================================================================

// Szolgáltatás leírásának nyitása/zárása (visszaadja az új nyitott állapotot)
export function toggleDescription(button, descEl) {
  const isHidden = descEl.classList.toggle("d-none");
  const isOpen = !isHidden;
  button.setAttribute("aria-expanded", String(isOpen));
  return isOpen;
}

// Modal űrlap előkészítése megnyitás előtt
export function prepareModalForm(form, serviceKey) {
  if (!form) return;
  form.dataset.service = serviceKey;
  form.innerHTML = "";
}

// ============================================================================
// [quote.js] Validációs logika és inicializálás
// ============================================================================

// [quote.js] Checkboxcsoportok (services[] / languages[]) érvényességének beállítása
function validateCheckboxGroup(checkboxes, message) {
  if (!checkboxes?.length) return;
  const selected = checkboxes.some((checkbox) => checkbox.checked);
  checkboxes[0].setCustomValidity(selected ? "" : message);
}

// [quote.js] Bérjegyzékszám feltételes kötelezősége a #payroll állapota alapján
function validatePayslipCount(form) {
  const payroll = form.querySelector("#payroll");
  const payslipCount = form.querySelector("#payslipCount");
  if (!payroll || !payslipCount) return;
  payslipCount.required = payroll.checked;
}

// [quote.js] Űrlap-validáció és beküldés bekötése (a listenerek az events.js-ben vannak)
export function initQuoteForm(form = document.getElementById("quoteForm")) {
  if (!form) return () => {};

  const services = [...form.querySelectorAll('input[name="services[]"]')]; // [quote.js]
  const languages = [...form.querySelectorAll('input[name="languages[]"]')]; // [quote.js]

  const runServicesValidation = () =>
    validateCheckboxGroup(services, "Kérjük, válasszon legalább egy szolgáltatást!"); // [quote.js]
  const runLanguagesValidation = () =>
    validateCheckboxGroup(languages, "Kérjük, válasszon legalább egy ügyintézési nyelvet!"); // [quote.js]
  const runPayslipValidation = () => validatePayslipCount(form); // [quote.js]

  // [quote.js] Kezdeti ellenőrzés betöltéskor / beszúráskor
  runServicesValidation();
  runLanguagesValidation();
  runPayslipValidation();

  return bindQuoteFormEvents(form, {
    onServicesChange: runServicesValidation, // [quote.js] change -> validateServices
    onLanguagesChange: runLanguagesValidation, // [quote.js] change -> validateLanguages
    onPayrollChange: runPayslipValidation, // [quote.js] change -> validatePayslipCount
    async onSubmit(_event, currentForm) { // [quote.js] submit -> preventDefault + ellenőrzés + teszt/kliens hívás
      if (!currentForm.checkValidity()) {
        currentForm.reportValidity();
        return;
      }
      const result = await kuldArajanlatot(currentForm);
      alert(result.message);
    },
  });
}

// ============================================================================
// Összekötés (események + kezdeti futtatás)
// ============================================================================

const servicesEvents = initServicesEvents({
  onToggleSubtitle({ button, descEl }) {
    return toggleDescription(button, descEl); // return kell, hogy a toggle listener a friss állapotot kapja
  },
  onOpenQuoteModal({ serviceKey }) {
    const formEl = document.getElementById("emptyServiceForm");
    prepareModalForm(formEl, serviceKey);
    bsModal?.show();
    console.log("Modal megnyitva:", serviceKey);
  },
});

servicesEvents.on("toggle", ({ targetId, isOpen }) => {
  console.log(targetId, isOpen ? "nyitva" : "zárva");
});

// [quote.js] Statikus űrlap bekötése, ha már a DOM-ban van (modal-sablon esetén ezt a nyitás után hívd)
const staticForm = document.getElementById("quoteForm");
if (staticForm) {
  initQuoteForm(staticForm);
}